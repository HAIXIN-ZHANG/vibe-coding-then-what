import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'node:http';
import { createReleaseMetadata, pagesBasePath } from '../scripts/release-metadata.ts';
import { smokePublicRelease, validatePublicTarget } from '../scripts/public-smoke.ts';
import { listeningPort } from '../scripts/static-preview.ts';
import { bookSelectionPath, getMessages, localePath } from '../site/config/i18n.ts';

const commit = 'd390f53420f88deda0627328d140be058a91feac';
const english = getMessages('en');
const availability = 'Overviews link to the full chapters in Chinese.';
const englishOverview = '/read/after-ai-finishes/';
const companionPath = 'books/everyday-life/';
const companionTitles = { en: 'Where Does the Saved Time Go?', zh: '省下来的时间，去哪儿了？' };

type FixtureResponse = { body: string; type: string; status: number };
type FixtureDocuments = Map<string, FixtureResponse>;
type AlterFixture = (documents: FixtureDocuments) => unknown;

async function fixture(change: AlterFixture, run: (url: string) => Promise<void>) {
  const metadata = createReleaseMetadata(commit, pagesBasePath);
  const documents = new Map<string, FixtureResponse>();
  function set(route: string, body: string, type = 'text/html', status = 200) { documents.set(`${pagesBasePath}${route}`, { body, type, status }); }
  set('/release.json', JSON.stringify(metadata), 'application/json');
  for (const route of ['/', '/read/', '/zh/', '/zh/read/', ...metadata.chapters.map(chapter => chapter.route)]) {
    const chapter = metadata.chapters.find(item => item.route === route);
    const lang = route.startsWith('/zh/') ? 'zh-CN' : 'en';
    const landing = route === '/' || route === '/zh/';
    const opening = route === '/' ? metadata.english[0].route : metadata.chapters[0].route;
    set(route, `<html lang="${lang}"><link rel="stylesheet" href="${pagesBasePath}/style.css"><script src="${pagesBasePath}/app.js"></script>
      ${landing ? `<a class="v4-home-primary" href="${pagesBasePath}${opening}">Start reading</a>` : ''}
      ${chapter ? `<article data-chapter-id="${chapter.id}" data-source-sha256="${chapter.sha256}"><h2 id="heading">中文</h2></article>` : ''}</html>`);
  }
  const directoryLink = ({ route }: { route: string }) => `<a aria-describedby="directory-availability" href="${pagesBasePath}${route}">Chapter</a>`;
  documents.get(`${pagesBasePath}/read/`)!.body += `<p id="directory-availability">${availability}</p>${metadata.english.map(directoryLink).join('')}`;
  documents.get(`${pagesBasePath}/zh/read/`)!.body += metadata.chapters.map(directoryLink).join('');
  for (const entry of metadata.english) {
    const chinese = metadata.chapters.find(chapter => chapter.id === entry.id)!;
    const original = `<a hrefLang="zh" href="${pagesBasePath}${chinese.route}">Original</a>`;
    const article = entry.kind === 'body'
      ? `<article data-chapter-id="${entry.id}" data-source-sha256="${entry.sha256}"><h2 id="heading">English</h2></article>`
      : `<article data-chapter-overview="${entry.id}"><p>${english.chapterAvailability}</p></article>`;
    set(entry.route, `<html lang="en">${article}${original}</html>`);
  }
  for (const locale of ['en', 'zh'] as const) {
    const messages = getMessages(locale);
    const home = pagesBasePath + localePath(locale);
    const route = localePath(locale, companionPath);
    const companion = pagesBasePath + route;
    const selection = pagesBasePath + bookSelectionPath(locale);
    const title = companionTitles[locale];
    const landing = documents.get(home)!;
    landing.body = landing.body.replace('</html>',
      `<nav id="books" class="v4-home-shelf"><a href="${home}">${messages.title}</a><a href="${companion}">${title}</a></nav></html>`);
    set(route, `<html lang="${messages.lang}"><head><title>${title}</title></head><body>
      <header><a class="books-link" href="${selection}">${messages.books}</a></header>
      <main><article class="companion-overview"><nav class="volume-switch"><a href="${home}">I</a><a href="${companion}" aria-current="page">II</a></nav><h1>${title}</h1></article></main>
      </body></html>`);
  }
  set('/style.css', 'body{color:black}', 'text/css');
  set('/app.js', 'console.log("public")', 'text/javascript');
  set('/search-index/en.json', JSON.stringify({ version: 1, locale: 'en', entries: metadata.english.filter(entry => entry.kind === 'body')
    .map(chapter => ({ chapterId: chapter.id, chapterTitle: 'English', headingId: 'heading', headingTitle: 'heading',
      locale: 'en', sourceHash: chapter.sha256, href: chapter.route + '#heading', text: 'Full chapter' })) }), 'application/json');
  set('/search-index/zh.json', JSON.stringify({ version: 1, locale: 'zh', entries: metadata.chapters.map(chapter => ({
    chapterId: chapter.id, chapterTitle: '中文', headingId: 'heading', headingTitle: 'heading',
    locale: 'zh', sourceHash: chapter.sha256, href: `${chapter.route}#heading`, text: '正文',
  })) }), 'application/json');
  set('/__release-smoke-missing__/', '<meta name="robots" content="noindex"><h1>This page seems to have wandered off</h1><p>这一页好像走丢了</p>', 'text/html', 404);
  change(documents);
  const server = createServer((request, response) => {
    const item = documents.get(new URL(request.url!, 'http://127.0.0.1').pathname);
    response.writeHead(item?.status ?? 404, { 'Content-Type': item?.type ?? 'text/html' });
    response.end(item?.body ?? 'missing');
  });
  await new Promise<void>((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  try { await run(`http://127.0.0.1:${listeningPort(server)}${pagesBasePath}/`); }
  finally { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); }
}

test('public smoke defaults to loopback and rejects alternate origins, prefixes and credentials', () => {
  assert.equal(validatePublicTarget().hostname, '127.0.0.1');
  assert.equal(validatePublicTarget(`https://haixin-zhang.github.io${pagesBasePath}/`).protocol, 'https:');
  for (const url of [
    'https://example.com/vibe-coding-then-what/', 'http://haixin-zhang.github.io/vibe-coding-then-what/',
    'http://127.0.0.1:4179/', `http://user@127.0.0.1${pagesBasePath}/`,
    `http://127.0.0.1${pagesBasePath}/?secret=1`, `http://127.0.0.1${pagesBasePath}/#fragment`,
  ]) assert.throws(() => validatePublicTarget(url));
});

test('public smoke checks identity, actual routes/assets, approved search in both editions and real 404 over HTTP', async () => {
  await fixture(() => {}, async url => {
    const result = await smokePublicRelease({ url, commit });
    const { chapters, english } = createReleaseMetadata(commit, pagesBasePath);
    const routes = 6 + chapters.length + english.length;
    assert.equal(result.commit, commit); assert.equal(result.routes, routes); assert.equal(result.assets, 2);
    // Metadata + reading routes + two assets + two indexes + actual 404.
    assert.equal(result.requests, routes + 6);
    await assert.rejects(smokePublicRelease({ url, commit: 'a'.repeat(40) }), /identity/);
  });
});

test('public smoke rejects incorrect release routes, assets, identities and search', async t => {
  const cases: [string, AlterFixture, RegExp][] = [
    ['missing JavaScript', docs => docs.delete(`${pagesBasePath}/app.js`), /unexpected HTTP status/],
    ['asset outside Pages prefix', docs => {
      const doc = docs.get(`${pagesBasePath}/`)!;
      doc.body = doc.body.replace(`${pagesBasePath}/style.css`, '/style.css');
    }, /Asset escaped Pages prefix/],
    ['soft 404', docs => { docs.get(`${pagesBasePath}/__release-smoke-missing__/`)!.status = 200; }, /unexpected HTTP status/],
    ['wrong Chinese search source hash', docs => {
      const doc = docs.get(`${pagesBasePath}/search-index/zh.json`)!;
      const json = JSON.parse(doc.body);
      json.entries[0].sourceHash = 'a'.repeat(64);
      doc.body = JSON.stringify(json);
    }, /Search contains unapproved identity\/hash\/route/],
    ['fabricated English search entry', docs => {
      docs.get(`${pagesBasePath}/search-index/en.json`)!.body = JSON.stringify({ version: 1, locale: 'en', entries: [{}] });
    }, /Invalid search entry/],
    ['missing English availability', docs => {
      const doc = docs.get(`${pagesBasePath}/read/`)!;
      doc.body = doc.body.replace(availability, 'Ready');
    }, /English translation status must be explicit/],
    ['invented English route', docs => {
      docs.get(`${pagesBasePath}/read/`)!.body += `<a href="${pagesBasePath}/read/invented/">invented</a>`;
    }, /Unexpected English chapter route/],
    ['manuscript in the overview', docs => {
      docs.get(`${pagesBasePath}${englishOverview}`)!.body += '<article data-source-sha256="unexpected">Body</article>';
    }, /overview contains an unexpected manuscript/],
    ['Chinese home starts in English', docs => {
      const doc = docs.get(`${pagesBasePath}/zh/`)!;
      doc.body = doc.body.replace('/zh/read/before-we-start/', '/read/before-we-start/');
    }, /incorrect first reading destination/],
    ['English directory out of order', docs => {
      const doc = docs.get(`${pagesBasePath}/read/`)!;
      doc.body = doc.body.replace(/(href="[^"]+")(>Chapter<\/a><a aria-describedby="directory-availability" )(href="[^"]+")/, '$3$2$1');
    }, /chapter directory identities or order differ/],
    ['English body loses the paired Chinese link', docs => {
      const doc = docs.get(`${pagesBasePath}/read/a-page-and-a-system/`)!;
      doc.body = doc.body.replace('hrefLang="zh"', 'hrefLang="en"');
    }, /missing paired Chinese route/],
    ['Chinese source hash belongs to a different identity', docs => {
      const doc = docs.get(`${pagesBasePath}/zh/read/a-page-and-a-system/`)!;
      doc.body = doc.body.replace('data-chapter-id="G01"', 'data-chapter-id="opening"');
    }, /wrong reviewed source identity or hash/],
    ['English search targets a missing heading', docs => {
      const doc = docs.get(`${pagesBasePath}/search-index/en.json`)!;
      const json = JSON.parse(doc.body);
      json.entries[0].headingId = 'unknown';
      json.entries[0].href = json.entries[0].href.replace('#heading', '#unknown');
      doc.body = JSON.stringify(json);
    }, /search heading is missing/],
  ];
  for (const [name, change, expected] of cases) await t.test(name, async () => {
    await fixture(change, async url => assert.rejects(smokePublicRelease({ url, commit }), expected));
  });
});

test('public smoke rejects misleading Volume II responses and broken book selection', async t => {
  const enRoute = pagesBasePath + localePath('en', companionPath);
  const zhRoute = pagesBasePath + localePath('zh', companionPath);
  const enHome = pagesBasePath + localePath('en');
  const zhHome = pagesBasePath + localePath('zh');
  const enChoice = pagesBasePath + bookSelectionPath('en');
  const zhChoice = pagesBasePath + bookSelectionPath('zh');
  const cases: [string, AlterFixture, RegExp][] = [
    ['missing route', docs => docs.delete(zhRoute), /unexpected HTTP status/],
    ['HTTP 200 serving the same-language Work book', docs => {
      docs.get(enRoute)!.body = docs.get(enHome)!.body;
    }, /wrong companion title or content/],
    ['HTTP 200 with the wrong document language', docs => {
      const doc = docs.get(zhRoute)!;
      doc.body = doc.body.replace('<html lang="zh-CN">', '<html lang="en">').replace('<main>', '<main lang="zh-CN">');
    }, /wrong document language/],
    ['Volume I marked current', docs => {
      const doc = docs.get(enRoute)!;
      doc.body = doc.body.replace(' aria-current="page"', '').replace('<nav class="volume-switch"><a ', '<nav class="volume-switch"><a aria-current="page" ');
    }, /incorrect current volume/],
    ['Books link targets the other edition', docs => {
      const doc = docs.get(zhRoute)!;
      doc.body = doc.body.replace(zhChoice, enChoice);
    }, /missing usable same-edition Books link/],
    ['Books link drops the fragment', docs => {
      const doc = docs.get(enRoute)!;
      doc.body = doc.body.replace(enChoice, enHome);
    }, /missing usable same-edition Books link/],
    ['Books link is hidden', docs => {
      const doc = docs.get(enRoute)!;
      doc.body = doc.body.replace('class="books-link"', 'class="books-link" hidden');
    }, /missing usable same-edition Books link/],
    ['books target exists only in a script', docs => {
      const doc = docs.get(zhHome)!;
      doc.body = doc.body.replace('id="books"', 'id="elsewhere"').replace('</html>', '<script>const sample = \'<nav id="books" class="v4-home-shelf"></nav>\';</script></html>');
    }, /missing usable book selection anchor/],
    ['landing choice points to another edition', docs => {
      const doc = docs.get(enHome)!;
      doc.body = doc.body.replace(enRoute, zhRoute);
    }, /incorrect book selection destinations/],
  ];
  for (const [name, change, expected] of cases) await t.test(name, async () => {
    await fixture(change, async url => assert.rejects(smokePublicRelease({ url, commit }), expected));
  });
});
