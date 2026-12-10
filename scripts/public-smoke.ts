import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pagesBasePath, createReleaseMetadata, verifyReleaseMetadata } from './release-metadata.ts';
import { readSearchIndex } from '../site/content/search.ts';
import { bookSelectionPath, getMessages, localePath, type Locale } from '../site/config/i18n.ts';
import { bookCatalog } from '../site/config/books.ts';
import { site } from '../site/config/site.ts';

const companions = (['en', 'zh'] as const).map(locale => {
  const book = bookCatalog.life.editions[locale];
  return { locale, title: book.title, route: book.home };
});

function attributes(tag: string): Record<string, string> {
  return Object.fromEntries([...tag.matchAll(/\s([\w-]+)(?:="([^"]*)")?/g)]
    .map(([, name, value]) => [name.toLowerCase(), value ?? '']));
}

function isAvailable(attrs: Record<string, string>) {
  return !Object.hasOwn(attrs, 'hidden') && attrs['aria-hidden'] !== 'true' && attrs['aria-disabled'] !== 'true';
}

function linksIn(fragment: string) {
  return [...fragment.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
    .map(([, tag, text]) => ({ attrs: attributes(tag), text: text.trim() }));
}

function navigationWithClass(html: string, className: string) {
  return [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/g)]
    .map(([, tag, body]) => ({ attrs: attributes(tag), body }))
    .find(({ attrs }) => attrs.class?.split(/\s+/).includes(className));
}

function verifyCompanion(html: string, landing: string | undefined, { locale, route, title }: typeof companions[number]) {
  const article = html.match(/<article class="companion-overview">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(html.includes(`<title>${title}</title>`) && article?.includes(`<h1>${title}</h1>`), `${route}: wrong companion title or content`);

  assert.ok(article, `${route}: missing companion article`);
  const volumes = navigationWithClass(article, 'volume-switch');
  assert.ok(volumes && isAvailable(volumes.attrs), `${route}: missing volume switch`);
  const current = linksIn(volumes.body).filter(({ attrs }) => attrs['aria-current'] === 'page' && isAvailable(attrs));
  assert.deepEqual(current.map(({ attrs }) => attrs.href), [pagesBasePath + route], `${route}: incorrect current volume`);

  const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? '';
  const choicesPath = pagesBasePath + bookSelectionPath(locale);
  assert.ok(linksIn(header).some(({ attrs, text }) => attrs.class?.split(/\s+/).includes('books-link') &&
    attrs.href === choicesPath && isAvailable(attrs) && text === getMessages(locale).books),
  `${route}: missing usable same-edition Books link to ${choicesPath}`);

  assert.ok(landing, `${choicesPath}: missing landing page`);
  const choices = navigationWithClass(landing, 'v4-home-shelf');
  assert.ok(choices?.attrs.id === 'books' && isAvailable(choices.attrs), `${choicesPath}: missing usable book selection anchor`);
  const destinations = linksIn(choices.body).filter(({ attrs }) => isAvailable(attrs)).map(({ attrs }) => attrs.href);
  assert.deepEqual(destinations, [pagesBasePath + localePath(locale), pagesBasePath + route],
    `${choicesPath}: incorrect book selection destinations`);
}

export function validatePublicTarget(value: string | URL = `http://127.0.0.1:4179${pagesBasePath}/`) {
  const url = new URL(value);
  const publicOrigin = url.origin === site.publicOrigin;
  const loopback = url.protocol === 'http:' && url.hostname === '127.0.0.1';
  assert.ok(publicOrigin || loopback, 'Smoke target must be the official Pages origin or explicit IPv4 loopback');
  assert.ok(!url.username && !url.password && !url.search && !url.hash, 'Smoke target must not contain credentials/query/fragment');
  assert.equal(url.pathname, `${pagesBasePath}/`, 'Smoke target must use the exact Pages prefix');
  return url;
}

export async function smokePublicRelease({ url, commit }: { url?: string | URL; commit?: string } = {}) {
  const target = validatePublicTarget(url);
  const expected = createReleaseMetadata(commit, pagesBasePath);
  const deadline = globalThis.AbortSignal.timeout(90_000);
  const requestBudget = 10 + expected.chapters.length + expected.english.length + 60;
  let requests = 0;
  async function get(route: string, status = 200, type = /text\/html/) {
    const destination = new URL(`${pagesBasePath}${route}`, target.origin);
    destination.searchParams.set('release-check', expected.commit);
    assert.ok(++requests <= requestBudget, 'Public smoke request budget exceeded');
    const response = await globalThis.fetch(destination, {
      redirect: 'error', cache: 'no-store', signal: globalThis.AbortSignal.any([deadline, globalThis.AbortSignal.timeout(10_000)]),
    });
    assert.equal(response.status, status, `${route}: unexpected HTTP status`);
    assert.match(response.headers.get('content-type') || '', type, `${route}: unexpected content type`);
    const text = await response.text();
    assert.ok(text.length > 0 && text.length < 5_000_000, `${route}: unexpected response size`);
    return text;
  }
  verifyReleaseMetadata(JSON.parse(await get('/release.json', 200, /application\/json/)), commit);
  const assets = new Set<string>();
  const translations = new Map(expected.english.map(edition => [edition.route, edition]));
  const routes = ['/', '/read/', '/zh/', '/zh/read/', ...expected.chapters.map(chapter => chapter.route),
    ...translations.keys(), ...companions.map(book => book.route)];
  const landings = new Map<Locale, string>();
  const searchTargets = new Map<string, Set<string>>();
  for (const route of routes) {
    const html = await get(route);
    const document = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '');
    const translation = translations.get(route);
    const companion = companions.find(book => book.route === route);
    const locale = route.startsWith('/zh/') ? 'zh' : 'en';
    const root = document.match(/<html\b[^>]*>/)?.[0] ?? '';
    assert.equal(attributes(root).lang, getMessages(locale).lang, `${route}: wrong document language`);
    const links = linksIn(document);
    if (route === '/' || route === '/zh/') {
      const opening = locale === 'en' ? expected.english[0] : expected.chapters[0];
      const starts = links.filter(({ attrs }) => attrs.class?.split(/\s+/).includes('v4-home-primary') && isAvailable(attrs));
      assert.deepEqual(starts.map(({ attrs }) => attrs.href), [pagesBasePath + opening.route], `${route}: incorrect first reading destination`);
      landings.set(locale, document);
    }
    if (companion) verifyCompanion(document, landings.get(locale), companion);
    if (route === '/read/' || route === '/zh/read/') {
      const entries = locale === 'en' ? expected.english : expected.chapters;
      if (locale === 'en') {
        assert.ok(document.includes('Overviews link to the full chapters in Chinese.'), 'English translation status must be explicit');
        assert.ok(links.every(({ attrs: { href } }) => !href?.startsWith(`${pagesBasePath}/read/`) ||
          href === `${pagesBasePath}/read/` || translations.has(href.slice(pagesBasePath.length))), 'Unexpected English chapter route');
      }
      const directory = links.filter(({ attrs }) => attrs['aria-describedby'] === 'directory-availability' && isAvailable(attrs));
      assert.deepEqual(directory.map(({ attrs }) => attrs.href), entries.map(entry => pagesBasePath + entry.route),
        `${route}: chapter directory identities or order differ`);
    }
    const chapter = expected.chapters.find(item => item.route === route);
    const body = chapter ?? (translation?.kind === 'body' ? translation : undefined);
    if (body) {
      const articles = [...document.matchAll(/<article\b([^>]*)>/g)].map(([, tag]) => attributes(tag));
      assert.deepEqual(articles.filter(tag => Object.hasOwn(tag, 'data-source-sha256')).map(tag => [tag['data-chapter-id'], tag['data-source-sha256']]),
        [[body.id, body.sha256]], `${route}: wrong reviewed source identity or hash`);
      searchTargets.set(route, new Set([...document.matchAll(/<h[1-6]\b([^>]*)>/g)]
        .map(([, tag]) => attributes(tag).id).filter(Boolean)));
    } else if (translation) {
      assert.ok(document.includes(`data-chapter-overview="${translation.id}"`) && document.includes(getMessages('en').chapterAvailability),
        `${route}: missing English overview or translation status`);
      assert.ok(!document.includes('data-source-sha256'), `${route}: overview contains an unexpected manuscript`);
    }
    if (translation) {
      const chinese = expected.chapters.find(entry => entry.id === translation.id);
      assert.ok(chinese && links.some(({ attrs }) => isAvailable(attrs) &&
        attrs.hreflang === 'zh' && attrs.href === pagesBasePath + chinese.route), `${route}: missing paired Chinese route`);
    }
    for (const match of html.matchAll(/<(script|link)\b[^>]*>/g)) {
      const tag = match[0];
      if (match[1] === 'link' && !/rel="(?:stylesheet|preload|modulepreload|icon)"/.test(tag)) continue;
      const reference = /(?:src|href)="([^"]+)"/.exec(tag)?.[1]?.replaceAll('&amp;', '&');
      if (!reference) continue;
      const asset = new URL(reference, new URL(`${pagesBasePath}${route}`, target.origin));
      assert.ok(asset.origin === target.origin && asset.pathname.startsWith(`${pagesBasePath}/`), `Asset escaped Pages prefix: ${reference}`);
      assets.add(asset.pathname.slice(pagesBasePath.length) + asset.search);
    }
  }
  assert.ok(assets.size > 0 && assets.size <= 60, 'Expected a bounded set of actual site assets');
  for (const asset of assets) {
    const extension = new URL(asset, target.origin).pathname.split('.').at(-1);
    const type = extension === 'css' ? /text\/css/ : extension === 'js' ? /(?:javascript|ecmascript)/ : /image\//;
    await get(asset, 200, type);
  }
  for (const locale of ['en', 'zh'] as const) {
    const index = readSearchIndex(JSON.parse(await get(`/search-index/${locale}.json`, 200, /application\/json/)), locale);
    const allowed = locale === 'zh' ? expected.chapters : expected.english.filter(edition => edition.kind === 'body');
    const byId = new Map(allowed.map(chapter => [chapter.id, chapter]));
    const covered = new Set<string>();
    for (const entry of index.entries) {
      const chapter = byId.get(entry.chapterId);
      assert.ok(chapter && entry.sourceHash === chapter.sha256 && entry.href.startsWith(`${chapter.route}#`),
        'Search contains unapproved identity/hash/route');
      assert.ok(searchTargets.get(chapter.route)?.has(entry.headingId), `${entry.href}: search heading is missing from the reviewed page`);
      covered.add(chapter.id);
    }
    for (const chapter of allowed) assert.ok(covered.has(chapter.id), `Missing search chapter: ${chapter.id}`);
  }
  const missing = await get('/__release-smoke-missing__/', 404);
  assert.ok(missing.includes('This page seems to have wandered off') && missing.includes('这一页好像走丢了') && /noindex/.test(missing), 'Expected actual bilingual noindex 404');
  return { commit: expected.commit, routes: routes.length, assets: assets.size, requests };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [url, commit] = process.argv.slice(2);
  console.log(JSON.stringify(await smokePublicRelease({ url, commit })));
}
