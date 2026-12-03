// This model is served only by the opt-in loopback preview.
const entries = ['home', 'contents', 'body', 'other'] as const;
const entrySurfaces = new Set<ReadingSurface>(['home', 'contents']);
const sources = ['unknown', 'same-origin', 'other-origin'] as const;
const storageKey = 'vctw.local-verification.v2';
const flags = ['bodyOpened', 'contentsEndReached', 'contentsEndInitiallyVisible'] as const;

type ReadingSurface = typeof entries[number];
type Source = typeof sources[number];
export type ChapterVisit = { chapterId: string; locale: string };
export type ReadingChapter = ChapterVisit & { surface: 'body' | 'other' };
export type ReadingObservation = {
  surface: string;
  source?: string;
  initiallyVisible?: boolean;
  reachedByScroll?: boolean;
  chapterVisit?: ChapterVisit;
  pdfClick?: boolean;
};
type StorageAccess = () => Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'setItem'>>;
export type ReadingSession = Record<typeof flags[number], boolean> & {
  entry: ReadingSurface;
  source: Source;
  chapterPageViews: Record<string, number>;
  overviewPageViews: Record<string, number>;
  pdfLinkClicks: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isSurface(value: unknown): value is ReadingSurface {
  return entries.some(surface => surface === value);
}

function isSource(value: unknown): value is Source {
  return sources.some(source => source === value);
}

function validViews(value: unknown, allowedKeys: ReadonlySet<string>): value is Record<string, number> {
  return isRecord(value) && Object.entries(value).every(([key, count]) =>
    allowedKeys.has(key) && typeof count === 'number' && Number.isSafeInteger(count) && count >= 1);
}

function parseSession(raw: string | null, allowedKeys: ReadonlySet<string>): ReadingSession | undefined {
  if (raw === null) return undefined;
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || !isSurface(value.entry) || !isSource(value.source) || Object.keys(value).length !== flags.length + 5 ||
      flags.some(flag => typeof value[flag] !== 'boolean') || typeof value.pdfLinkClicks !== 'number' ||
      !Number.isSafeInteger(value.pdfLinkClicks) || value.pdfLinkClicks < 0 ||
      !validViews(value.chapterPageViews, allowedKeys) || !validViews(value.overviewPageViews, allowedKeys)) {
    throw new Error('Invalid synthetic session');
  }
  return value as ReadingSession;
}

const chapterKey = ({ chapterId, locale }: ChapterVisit) => `${chapterId}:${locale}`;

export function classifySource(referrer: string, origin: string): Source {
  if (!referrer) return 'unknown';
  try {
    const source = new URL(referrer);
    if (!['http:', 'https:'].includes(source.protocol)) return 'unknown';
    return source.origin === origin ? 'same-origin' : 'other-origin';
  } catch { return 'unknown'; }
}

export function readReadingSession(getStorage: StorageAccess, allowlistedChapters: readonly ReadingChapter[]) {
  try {
    return parseSession(getStorage().getItem(storageKey), new Set(allowlistedChapters.map(chapterKey))) ?? null;
  } catch { return null; }
}

export function observeReading(getStorage: StorageAccess, observation: ReadingObservation, allowlistedChapters: readonly ReadingChapter[] = []) {
  if (!isSurface(observation.surface)) return null;
  try {
    const storage = getStorage();
    const active = allowlistedChapters.find(chapter => chapter.chapterId === observation.chapterVisit?.chapterId &&
      chapter.locale === observation.chapterVisit?.locale && chapter.surface === observation.surface);
    const state: ReadingSession = parseSession(storage.getItem(storageKey), new Set(allowlistedChapters.map(chapterKey))) ?? {
      entry: observation.surface,
      source: isSource(observation.source) ? observation.source : 'unknown',
      bodyOpened: false,
      contentsEndReached: false,
      contentsEndInitiallyVisible: false,
      chapterPageViews: {}, overviewPageViews: {}, pdfLinkClicks: 0,
    };
    state.bodyOpened ||= observation.surface === 'body';
    if (observation.surface === 'contents') {
      state.contentsEndInitiallyVisible ||= observation.initiallyVisible === true;
      state.contentsEndReached ||= observation.reachedByScroll === true && observation.initiallyVisible !== true;
    }
    if (active) {
      const key = chapterKey(active);
      const views = active.surface === 'body' ? state.chapterPageViews : state.overviewPageViews;
      const count = (views[key] ?? 0) + 1;
      if (!Number.isSafeInteger(count)) return null;
      views[key] = count;
    }
    if (observation.pdfClick && Number.isSafeInteger(state.pdfLinkClicks + 1)) state.pdfLinkClicks++;
    const raw = JSON.stringify(state);
    if (!storage.setItem) return null;
    storage.setItem(storageKey, raw);
    return storage.getItem(storageKey) === raw ? state : null;
  } catch {
    return null;
  }
}

export function summarizeReading(sessions: readonly (ReadingSession | null | undefined)[]) {
  const observed = sessions.filter((session): session is ReadingSession => !!session);
  const cohort = observed.filter(session => entrySurfaces.has(session.entry));
  const opened = cohort.filter(session => session.bodyOpened).length;
  const chapterBodyPageViews: Record<string, number> = {};
  const chapterOverviewPageViews: Record<string, number> = {};
  const entrySources = { unknown: 0, 'same-origin': 0, 'other-origin': 0 };
  for (const session of observed) {
    for (const [key, count] of Object.entries(session.chapterPageViews)) chapterBodyPageViews[key] = (chapterBodyPageViews[key] ?? 0) + count;
    for (const [key, count] of Object.entries(session.overviewPageViews)) chapterOverviewPageViews[key] = (chapterOverviewPageViews[key] ?? 0) + count;
  }
  for (const session of observed) entrySources[session.source]++;
  return {
    measurableSessions: observed.length,
    bodyOpenSessions: observed.filter(session => session.bodyOpened).length,
    entrySessions: cohort.length,
    entrySessionsOpeningBody: opened,
    entryToBodyRate: cohort.length ? opened / cohort.length : null,
    contentsEndReachedSessions: observed.filter(session => session.contentsEndReached).length,
    contentsEndInitiallyVisibleSessions: observed.filter(session => session.contentsEndInitiallyVisible).length,
    pdfLinkClicks: observed.reduce((sum, session) => sum + session.pdfLinkClicks, 0),
    chapterBodyPageViews,
    chapterOverviewPageViews,
    entrySources,
  };
}
