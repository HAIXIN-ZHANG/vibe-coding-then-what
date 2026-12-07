import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { parseBasePath } from '../site/config/deployment.ts';
import { homeContent } from '../site/components/home-content.ts';
import { alternateLocalePath, getMessages } from '../site/config/i18n.ts';
import { themeStorageKey } from '../site/theme/runtime.ts';
import { bookCatalog } from '../site/config/books.ts';
import { hasEnglishEdition } from '../site/content/english-edition.ts';
import { loadEnglishBook } from '../site/content/load-english.ts';
import { loadBook } from '../site/content/load-book.ts';
import { chapterPath, legacyHeadingAliases } from '../site/content/manifest.ts';
import printEdition from '../book/print/volume-one/edition.json' with { type: 'json' };
import { volumeOnePdf } from '../site/content/downloads.ts';
import { readingParts } from '../site/content/reading-parts.ts';
import { walkMarkdown } from '../site/content/markdown.ts';
import { buildSearchIndex } from '../site/content/build-search-index.ts';
import { readSearchIndex } from '../site/content/search.ts';

const output = fileURLToPath(new URL('../site/out/', import.meta.url));
const basePath = parseBasePath(process.env.NEXT_PUBLIC_BASE_PATH);
const pages: [string, string, string, string][] = [
  ['index.html', 'en', 'Vibe Coding, Then What?', '/zh/'],
  ['read/index.html', 'en', 'Chapters | Vibe Coding, Then What?', '/zh/read/'],
  ['zh/index.html', 'zh-CN', '用 AI 写代码：能跑，然后呢？', '/'],
  ['zh/read/index.html', 'zh-CN', '章节目录 | 用 AI 写代码：能跑，然后呢？', '/read/'],
  ['404.html', 'en', 'Page not found | Books by Jar & Prince Explore the World', '/zh/'],
];
const chapters = await loadBook();
const english = chapters.filter(chapter => hasEnglishEdition(chapter.entry.id));
const translations = await loadEnglishBook(chapters);
for (const lang of ['en', 'zh'] as const) {
  const edition = bookCatalog.life.editions[lang];
  pages.push([edition.home.slice(1) + 'index.html', getMessages(lang).lang, edition.title, alternateLocalePath(edition.home, lang)]);
}
for (const { entry } of english) pages.push([chapterPath(entry, 'en').slice(1) + 'index.html', 'en',
  getMessages('en').chapterLabels[entry.id] + ' | ' + getMessages('en').title, chapterPath(entry)]);

const pdf = await readFile(path.join(output, volumeOnePdf.path.slice(1)));
assert.equal(pdf.subarray(0, 5).toString(), '%PDF-', 'Download must be a real PDF');
assert.equal(createHash('sha256').update(pdf).digest('hex'), printEdition.approvedPdfSha256, 'Download differs from the approved A5');
pages.push(...chapters.map((chapter): typeof pages[number] => [
  `${chapterPath(chapter.entry).slice(1)}index.html`, 'zh-CN', `${chapter.title} | 用 AI 写代码：能跑，然后呢？`, alternateLocalePath(chapterPath(chapter.entry), 'zh'),
]));
const frameworkPages = ['404/index.html', '_not-found/index.html'];
// The approved static excerpt is independent of the published book and its search indexes.
const trialFiles: Readonly<Record<string, string>> = {
  'assets/reading.css': 'b47ef2256124cbcd63bef246c7439c559dec993d003640442c6e009d57927560',
  'assets/reading.js': '69aa7bbd772f205f3676c5869c624ce248f81a274d6b9316d620b6a27dcd1b5e',
  'figures/a-page-and-a-system/browser-service-database-en.svg': '52a122fa4f37abdad14ab7d1440aab5630f421b7035a740c3186e376bbd0c981',
  'figures/a-page-and-a-system/browser-service-database.svg': '2b2d66dcf045b59b83768ee97983055f842dce3519bfa4a37b337aa4fc38e4c2',
  'figures/a-page-and-a-system/enrolment-page-states-en.svg': 'ea9ceb62b4bb790770fc3086c0b8fb7f78202f4b5318516f4b6c19850fbefbfa',
  'figures/a-page-and-a-system/enrolment-page-states.svg': '5a7e6e5c711c124fc633711cd330a9738c3859e01b461dfacb66d01e373abe49',
  'figures/a-page-and-a-system/enrolment-response-lost-en.svg': 'aa44e5d2c3d16c44b9869cab918a602b666b7ec9728d0a2050bbfe324276fba6',
  'figures/a-page-and-a-system/enrolment-response-lost.svg': '7401df4c9e32959fdc4a7a3f844d5a135b7729a1dfecc4122233975eed7e325a',
  'figures/browser-foundations/resource-execution-screen-en.svg': '951c2bfda174767578fdb07ccbacc6dbacd4c8314377893f28ffb2f5445b3589',
  'figures/browser-foundations/resource-execution-screen.svg': 'f638bd05098f0e4377910412920ae03dc9b516ce3ee25b99b34d28e85ad76aa3',
  'figures/browser-foundations/search-feedback-without-a-frame-en.svg': '384a796383d8039a40827e668195ddfee5a2a5ee5ecbd6c61048529c1d19fce6',
  'figures/browser-foundations/search-feedback-without-a-frame.svg': 'e1bec6293a6d6847237866041b284eb874d7e62d0f10ad6d4e194f86c256dfe8',
  'figures/browser-foundations/title-to-screen-en.svg': '62b83af1f01adcdf2a07456e6d615fa9a2973fc2d3ee89a484e4657061d7607b',
  'figures/browser-foundations/title-to-screen.svg': '677f963886556450dc6db1caae8b769300ee6b360077ce4d527ea6bde45aea46',
  'index.html': 'aa3a7378cd42c338f6395a6e11c6df88a2815f2931b4c90aa952d838256eae5f',
  'read/proof/a-page-and-a-system/index.html': '1d067cd1a704e78cd3efa0d6a71eb6f89983de8a5c17a5f4e6c214e7f870008e',
  'read/proof/browser-foundations/index.html': '98e33e5a2dd04c62bb07d835f34204597faa36b0018445e741f62aac13b70f73',
  'zh/read/preview-browser-foundations/index.html': '6ecedb029e5af4d911f34c0a8fcd63f47be2873e3c9b2174bc6df32030731ebf',
};
const trialPages = Object.keys(trialFiles).filter(file => file.endsWith('.html'));
const actualPages = (await readdir(output, { recursive: true })).filter(file => file.endsWith('.html'));
assert.deepEqual(actualPages.sort(), [...pages.map(([page]) => page), ...frameworkPages, ...trialPages.map(page => 'beta/' + page)].sort(),
  'Unexpected public page inventory');
let checked = 0;

function attributes(tag: string): Record<string, string> {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)]
    .map(([, name, value]) => [name.toLowerCase(), value.replaceAll('&amp;', '&')]));
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
}

for (const [page, language, title, alternatePath] of pages) {
  const html = await readFile(path.join(output, page), 'utf8');
  assert.ok(html.includes(`<html lang="${language}"`), `${page}: incorrect document language`);
  assert.ok(html.includes(`<title>${escapeHtml(title)}</title>`), `${page}: incorrect page title`);
  assert.match(html, /id="main"/, `${page}: missing skip-link target`);
  assert.match(html, /vibe-coding-then-what\/issues/, `${page}: outdated issue URL`);
  const companion = page.includes('books/everyday-life/');
  if (!companion) assert.ok(html.includes('class="search-dialog"') && html.includes('aria-haspopup="dialog"'), `${page}: missing search dialog or trigger`);
  const messages = getMessages(language === 'en' ? 'en' : 'zh');
  const footers = [...html.matchAll(/<footer\b([^>]*)>([\s\S]*?)<\/footer>/g)]
    .filter(([, tag]) => attributes(tag).class?.split(/\s+/).includes('site-footer'));
  assert.equal(footers.length, 1, `${page}: expected one site footer`);
  assert.ok(footers[0][2].includes(escapeHtml(companion ? bookCatalog.life.editions[language === 'en' ? 'en' : 'zh'].status : messages.editionLabel)), `${page}: missing footer edition`);
  const bylines = [...footers[0][2].matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)]
    .filter(([, tag]) => attributes(tag).class?.split(/\s+/).includes('footer-byline'));
  assert.equal(bylines.length, 1, `${page}: expected one footer author line`);
  assert.equal(bylines[0][2].replace(/<!--[\s\S]*?-->/g, ''), escapeHtml(messages.authorLabel + messages.authorName),
    `${page}: incorrect localized footer author`);

  // Verify the actual production-serialized head script, not only its source function.
  const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] || '';
  const bootstrap = head.match(/<script\b[^>]*id="btf-theme-bootstrap"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(bootstrap, `${page}: missing pre-body theme bootstrap`);
  for (const [stored, dark, expected, preference] of [
    [null, true, 'dark', 'system'], ['invalid', true, 'dark', 'system'],
    ['light', true, 'light', 'light'], ['dark', false, 'dark', 'dark'],
  ]) {
    const dataset: Record<string, string> = {};
    const window = {
      localStorage: { getItem: (key: string) => { assert.equal(key, themeStorageKey); return stored; } },
      matchMedia: () => ({ matches: dark, addEventListener() {} }),
      addEventListener() {},
    };
    vm.runInNewContext(bootstrap, { window, document: { documentElement: { dataset } } }, { timeout: 1000 });
    assert.equal(dataset.theme, expected, `${page}: emitted script resolves the wrong appearance`);
    assert.equal(dataset.themePreference, preference, `${page}: emitted script confuses preference and appearance`);
  }

  const alternateLanguage = language === 'en' ? 'zh' : 'en';
  const links = [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag));
  if (page === 'zh/index.html' || page === 'zh/read/index.html') {
    assert.ok(links.some(link => link.href === basePath + volumeOnePdf.path && Object.hasOwn(link, 'download')),
      `${page}: missing prefixed A5 download`);
  }
  if (!companion) assert.ok(links.some(link => link.href === 'https://github.com/HAIXIN-ZHANG/vibe-coding-then-what'),
    `${page}: incorrect repository link`);
  assert.ok(links.some(link => link.href === 'https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/issues'),
    `${page}: incorrect feedback link`);
  assert.ok(!html.includes('/beyond-the-frontend') && !html.includes('Beyond the Frontend'),
    `${page}: former brand or deployment path remains in the exported page`);
  assert.ok(links.some(link => link.hreflang === alternateLanguage && link.href === `${basePath}${alternatePath}`),
    `${page}: incorrect language-switch destination`);

  if (page === '404.html') {
    assert.ok(html.includes('Page not found') && html.includes('这一页还没找到'), '404 must offer both languages');
    const metadata = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.ok(metadata.some(meta => meta.name === 'robots' && /\bnoindex\b/.test(meta.content || '')),
      '404 must be excluded from search-engine indexing');
  }

  const chapter = chapters.find(item => `${chapterPath(item.entry).slice(1)}index.html` === page);
  if (chapter) {
    const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article, `${page}: missing chapter body`);
    assert.ok(html.includes('data-sidebar="expanded" data-enhanced="false"'), `${page}: static sidebar fallback missing`);
    assert.ok(html.includes('aria-controls="reader-book-navigation"') && html.includes('id="reader-book-navigation"'), `${page}: resize control target missing`);
    assert.ok(html.includes('class="chapter-header-menu"') && html.includes('name="reader-tools"'), `${page}: static navigation disclosures missing`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: source title must be the only H1`);
    assert.ok(article.includes(escapeHtml(chapter.title)), `${page}: source title was lost`);
    assert.ok(html.includes(`data-source-sha256="${chapter.entry.sha256}"`), `${page}: wrong reviewed revision`);
    assert.equal((article.match(/class="section-actions"/g) || []).length, chapter.headingIds.length, `${page}: missing heading sharing actions`);
    assert.ok(html.includes(messages.chineseEdition), `${page}: missing truthful edition context`);
    assert.ok(!article.includes('中文初稿 · 待 review'), `${page}: stale authoring preamble exposed`);
    assert.doesNotMatch(html, /book\/(?:drafts|revisions)\//, `${page}: internal source path exposed`);
    const articleTags = [...article.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)].map(([tag]) => tag);
    assert.ok(!articleTags.some(tag => /^<(?:script|iframe)\b/i.test(tag) ||
      Object.keys(attributes(tag)).some(name => /^on/i.test(name))), `${page}: executable manuscript HTML`);
    const ids = [...html.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)]
      .map(([tag]) => attributes(tag).id).filter(id => id !== undefined);
    assert.equal(ids.length, new Set(ids).size, `${page}: duplicate DOM IDs`);
    for (const id of chapter.headingIds) assert.ok(ids.includes(id), `${page}: missing source heading ${id}`);
    for (const link of links.filter(item => item.href?.startsWith('#'))) {
      assert.ok(ids.includes(decodeURIComponent(link.href.slice(1))), `${page}: broken heading anchor ${link.href}`);
    }
    for (const code of chapter.tree.children.filter(node => node.type === 'code')) {
      assert.ok(article.includes(escapeHtml(code.value)), `${page}: original preformatted text changed`);
    }
    assert.ok(!html.includes('class="reading-attribution"'), `${page}: old sidebar attribution remains`);
    const bookRail = html.match(/<aside\b[^>]*class="book-rail"[^>]*>([\s\S]*?)<\/aside>/)?.[1];
    const bookNavigation = bookRail?.match(/<div\b[^>]*id="reader-book-navigation"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    assert.ok(bookNavigation && !bookNavigation.includes(escapeHtml(messages.authorName)) && !bookNavigation.includes('class="book-info"'), `${page}: book information mixed into chapter navigation`);
    const bookInfos = [...html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)]
      .filter(([, tag]) => attributes(tag).class?.split(/\s+/).includes('book-info'));
    assert.equal(bookInfos.length, 2, `${page}: desktop/mobile book information missing`);
    assert.ok(bookRail.includes('class="book-info"'), `${page}: expanded sidebar dock missing`);
    for (const [, tag, content] of bookInfos) {
      assert.equal(attributes(tag)['aria-label'], messages.bookInformation, `${page}: book information label differs`);
      assert.ok(content.includes(`class="book-info-label">${escapeHtml(messages.authorCaption)}</span>`) &&
        content.includes(`class="book-info-name">${escapeHtml(messages.authorName)}</span>`), `${page}: labelled book author missing`);
      const infoLinks = [...content.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag));
      assert.ok(infoLinks.some(link => link.href === 'https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/issues'), `${page}: book information feedback missing`);
    }
    for (const { legacyId, headingId } of legacyHeadingAliases.filter(alias => alias.chapterId === chapter.entry.id)) {
      assert.ok(article.includes(`id="${legacyId}" class="legacy-heading-target" role="group" aria-labelledby="${headingId}" tabindex="-1"`),
        `${page}: static legacy target missing: ${legacyId}`);
      assert.ok(!chapter.headingIds.includes(legacyId), `${page}: alias became a canonical heading`);
    }
    if (chapter.entry.id === 'opening') {
      assert.ok(article.includes('作者：缸子太子与世界') && article.includes('这本书从资料整理、正文起草到反复修改，都有 AI 的帮助。'), `${page}: attribution lost`);
    } else if (chapter.entry.id === 'G01') {
      assert.equal((article.match(/<table\b/g) || []).length, 2, `${page}: source tables missing`);
      assert.equal((article.match(/<pre\b/g) || []).length, 4, `${page}: source text diagrams/examples missing`);
      assert.ok(article.includes('class="home-system-figure enrolment-figure"'), `${page}: supplemental figure missing`);
      assert.ok(article.includes('https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3'), `${page}: citation lost`);
    }
    const position = chapters.indexOf(chapter);
    for (const [rel, adjacent] of [['prev', chapters[position - 1]], ['next', chapters[position + 1]]] as const) {
      const destinations = links.filter(link => link.rel === rel).map(link => link.href);
      assert.deepEqual(destinations, adjacent ? [`${basePath}${chapterPath(adjacent.entry)}`] : [], `${page}: wrong ${rel} chapter`);
    }
    assert.equal(html.includes('已到当前最后一章'), position === chapters.length - 1, `${page}: incorrect last-chapter state`);
    const counts = { table: 0, code: 0 };
    const bodyHrefs = new Set([...article.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag).href));
    walkMarkdown(chapter.tree, node => {
      if (node.type === 'table' || node.type === 'code') counts[node.type] += 1;
      if (node.type === 'link') {
        const href = node.url.startsWith('/') ? basePath + node.url : node.url;
        assert.ok(bodyHrefs.has(href), `${page}: authored link missing: ${href}`);
      }
    });
    assert.equal((article.match(/<table\b/g) || []).length, counts.table, `${page}: source tables missing`);
    assert.equal((article.match(/<pre\b/g) || []).length, counts.code, `${page}: source code/diagrams missing`);
  }
  if (page === 'read/index.html' || page === 'zh/read/index.html') {
    for (const part of readingParts((language === 'en' ? english : chapters).map(chapter => chapter.entry), language === 'en' ? 'en' : 'zh')) {
      assert.ok(html.includes(`id="${part.id}">${escapeHtml(part.title)}`), `${page}: reading part absent`);
    }
    if (language === 'zh-CN') {
      const closing = chapters.at(-1);
      assert.ok(closing, 'Missing closing chapter');
      for (const heading of closing.headings) assert.ok(links.some(link =>
        link.href === basePath + chapterPath(closing.entry) + '#' + encodeURIComponent(heading.id)), `${page}: closing section link missing`);
    }
    for (const item of language === 'en' ? english : chapters) assert.ok(links.some(link => link.href === `${basePath}${chapterPath(item.entry, language === 'en' ? 'en' : 'zh')}`), `${page}: available chapter absent`);
    if (page === 'read/index.html') {
      assert.ok(html.includes(messages.englishUnavailable), `${page}: missing language availability explanation`);
      for (const chapter of translations) assert.ok(links.some(link => link.href === basePath + chapterPath(chapter.entry)), 'Missing English adaptation');
    }
  }

  if (page === 'index.html' || page === 'zh/index.html') {
    const locale = page === 'index.html' ? 'en' : 'zh', messages = getMessages(locale), copy = homeContent[locale];
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: home requires one real H1`);
    assert.ok(html.includes(escapeHtml(messages.description)), `${page}: approved home description changed`);
    assert.ok(html.includes(`alt="${escapeHtml(copy.illustrationAlt)}"`), `${page}: system illustration lacks localized description`);
    assert.ok(html.includes(`src="${basePath}/illustrations/home-systems-desktop.svg"`) && html.includes(`srcSet="${basePath}/illustrations/home-systems-mobile.svg"`), `${page}: local responsive art missing`);
    for (const [variant, width, height] of [['desktop', 410, 112], ['mobile', 304, 54]]) {
      const asset = await readFile(path.join(output, `illustrations/home-systems-${variant}.svg`), 'utf8');
      assert.ok(asset.startsWith('<svg') && asset.includes(`width="${width}"`) && asset.includes(`height="${height}"`), `${page}: approved SVG dimensions changed`);
    }
    assert.ok(!html.includes('figma.com/api/mcp/asset/'), `${page}: expiring design URL exposed`);
    for (const chapter of locale === 'en' ? english : chapters) assert.ok(links.some(link => link.href === `${basePath}${chapterPath(chapter.entry, locale)}`), `${page}: real home chapter absent`);
    if (locale === 'en') assert.ok(html.includes(messages.englishUnavailable), `${page}: English availability missing`);
  }

  for (const { href } of links.filter(link => link.href?.startsWith('/') && link.href.includes('#'))) {
    const url = new URL(href, 'https://static.invalid');
    assert.ok(!basePath || url.pathname.startsWith(basePath + '/'), `${page}: fragment link escaped its base path`);
    const target = await readFile(path.join(output, url.pathname.slice(basePath.length), 'index.html'), 'utf8');
    assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${page}: broken cross-page fragment ${href}`);
    checked++;
  }

  // Validate emitted links and assets against the actual static export, not dev routing.
  for (const [, attribute] of html.matchAll(/\b(?:href|src)="([^"#]+)"/g)) {
    if (!attribute.startsWith('/')) continue;
    const url = new URL(attribute.replaceAll('&amp;', '&'), 'https://static.invalid');
    assert.equal(url.origin, 'https://static.invalid', `${page}: unexpected external asset`);
    assert.ok(!basePath || url.pathname.startsWith(`${basePath}/`), `${page}: missing base path: ${attribute}`);
    let relative = decodeURIComponent(url.pathname.slice(basePath.length));
    if (relative.endsWith('/')) relative += 'index.html';
    const target = path.resolve(output, `.${relative}`);
    assert.ok(target.startsWith(`${path.resolve(output)}${path.sep}`), `${page}: invalid asset path`);
    assert.ok((await stat(target)).isFile(), `${page}: missing asset ${attribute}`);
    checked += 1;
  }
}

const trialRoot = path.join(output, 'beta');
const exportedTrial = await readdir(trialRoot, { recursive: true, withFileTypes: true });
const trialPaths = exportedTrial.filter(entry => !entry.isDirectory());
assert.ok(trialPaths.every(entry => entry.isFile()), 'The trial export must contain regular files only');
assert.deepEqual(trialPaths.map(entry => path.relative(trialRoot, path.join(entry.parentPath, entry.name))).sort(),
  Object.keys(trialFiles).sort(), 'Unexpected file in the public trial');
const trialHtml = new Map<string, string>();
for (const [file, hash] of Object.entries(trialFiles)) {
  const bytes = await readFile(path.join(trialRoot, file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, `Trial file differs from the reviewed artifact: ${file}`);
  if (trialPages.includes(file)) trialHtml.set(file, bytes.toString('utf8'));
}

const trialOrigin = 'https://static.invalid';
const trialPrefix = basePath + '/beta/';
for (const [page, html] of trialHtml) {
  const url = new URL(trialPrefix + page.slice(0, -'index.html'.length), trialOrigin);
  for (const [, tagName, tag] of html.matchAll(/<(a|script|link)\b([^>]*)>/g)) {
    const attrs = attributes(tag);
    const reference = tagName === 'script' ? attrs.src : attrs.href;
    assert.ok(reference, `Trial ${page}: missing URL on ${tagName}`);
    if (tagName === 'a' && reference.startsWith('https://')) continue; // Authored public citations.
    assert.doesNotMatch(reference, /^(?:[a-z][a-z0-9+.-]*:|\/)/i, `Trial ${page}: expected a relative URL`);
    const target = new URL(reference, url);
    assert.ok(target.origin === trialOrigin && target.pathname.startsWith(trialPrefix) && !target.search,
      `Trial ${page}: URL escaped the trial: ${reference}`);
    const destination = target.pathname.slice(trialPrefix.length) + (target.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(Object.hasOwn(trialFiles, destination), `Trial ${page}: missing destination ${reference}`);
    if (target.hash) assert.ok(trialHtml.get(destination)?.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`),
      `Trial ${page}: missing fragment ${reference}`);
  }
}
console.log(`Static trial verified: ${trialPages.length} pages, ${trialPaths.length} exact files, prefix=${trialPrefix}`);

const sectionCounts: Partial<Record<'en' | 'zh', number>> = {};
for (const locale of ['en', 'zh'] as const) {
  const index = readSearchIndex(JSON.parse(await readFile(path.join(output, `search-index/${locale}.json`), 'utf8')), locale);
  assert.deepEqual(index, buildSearchIndex(locale === 'en' ? translations : chapters, locale), `${locale}: exported index differs from approved source nodes`);
  sectionCounts[locale] = index.entries.length;
  for (const entry of index.entries) {
    const [route, fragment] = entry.href.split('#');
    const target = await readFile(path.join(output, route.slice(1), 'index.html'), 'utf8');
    assert.ok(target.includes(`id="${decodeURIComponent(fragment)}"`), `Search target missing: ${entry.href}`);
    assert.ok(!entry.href.startsWith(basePath + basePath + '/') || !basePath, 'Search prefix doubled');
  }
}

console.log(`Static export verified: ${pages.length} pages, ${checked} local links/assets, basePath=${basePath || '/'}`);
console.log(`Static search indexes verified: zh=${sectionCounts.zh} reviewed sections; en=${sectionCounts.en}; all heading targets exist.`);
