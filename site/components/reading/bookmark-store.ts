import type { Bookmark } from './passage-model.ts';
import { readBookmarks } from './passage-model.ts';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH || '';
const storageKey = 'vctw.reader-bookmarks.v1' + prefix;
const changed = 'vctw:bookmarks';

export function loadBookmarks(): Bookmark[] | null {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw !== null && !Array.isArray(JSON.parse(raw))) return null;
    return readBookmarks(raw, window.location.origin, prefix);
  } catch { return null; }
}

export function sameBookmark(left: Pick<Bookmark, 'href'>, right: Pick<Bookmark, 'href'>) {
  return new URL(left.href, window.location.origin).href === new URL(right.href, window.location.origin).href;
}

export function changeBookmark(mark: Bookmark, add: boolean): Bookmark[] | null {
  try {
    const current = loadBookmarks();
    if (!current) return null;
    const items = current.filter(item => !sameBookmark(item, mark));
    if (add) items.unshift(mark);
    const raw = JSON.stringify(items);
    window.localStorage.setItem(storageKey, raw);
    if (window.localStorage.getItem(storageKey) !== raw) return null;
    window.dispatchEvent(new Event(changed));
    return items;
  } catch { return null; }
}

export function subscribeBookmarks(update: () => void) {
  function external(event: StorageEvent) {
    if (event.key === null || event.key === storageKey) update();
  }
  window.addEventListener(changed, update);
  window.addEventListener('storage', external);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener('storage', external);
  };
}
