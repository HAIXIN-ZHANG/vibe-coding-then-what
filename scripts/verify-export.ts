import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { parseBasePath, withBasePath } from '../site/config/deployment.ts';
import { alternateLocalePath, getMessages } from '../site/config/i18n.ts';
import { themeStorageKey } from '../site/theme/runtime.ts';
import { bookCatalog, readerCovers } from '../site/config/books.ts';
import { site } from '../site/config/site.ts';
import { volumeMapPath, volumePartPath, volumeParts } from '../site/config/volume-map-paths.ts';
import { englishAvailability, englishEditionCounts, englishOverviewLabel, hasEnglishEdition, hasOriginalEnglish, originalEnglishPath, revisedEnglish } from '../site/content/english-edition.ts';
import { getEnglishBook, getOriginalBook, getReaderEnglishBook, getReaderEnglishProofs, getRevisedBook } from '../site/content/book.ts';
import { chapterPath } from '../site/content/manifest.ts';
import { loadPartOpeners } from '../site/content/part-openers.ts';
import firstEditionFragments from '../site/content/first-edition-fragments.json' with { type: 'json' };
import { loadReadingFigures, type ReadingFigure } from '../site/content/reading-figures.ts';
import { hasEnglishClosingNavigation } from '../site/components/reading/english-closing-navigation.ts';
import printEdition from '../book/print/volume-one/edition.json' with { type: 'json' };
import { volumeOnePdf, revisedVolumeOnePdf, volumeOneDownloadLinks } from '../site/content/downloads.ts';
import { readingParts } from '../site/content/reading-parts.ts';
import { walkMarkdown } from '../site/content/markdown.ts';
import { buildSearchIndex } from '../site/content/build-search-index.ts';
import { readSearchIndex } from '../site/content/search.ts';

const output = fileURLToPath(new URL('../site/out/', import.meta.url));
const basePath = parseBasePath(process.env.NEXT_PUBLIC_BASE_PATH);
const pages: [string, string, string, string][] = [
  ['index.html', 'en', 'AI Wrote It. It Runs. Then What?', '/zh/'],
  ['read/index.html', 'en', 'Chapters | AI Wrote It. It Runs. Then What?', '/zh/read/'],
  ['zh/index.html', 'zh-CN', 'AI 写完了，能跑，然后呢？', '/'],
  ['zh/read/index.html', 'zh-CN', '章节目录 | AI 写完了，能跑，然后呢？', '/read/'],
  ['404.html', 'en', 'This page seems to have wandered off | Books by Jar & Prince Explore the World', '/zh/'],
];
const [chapters, originals, translations, originalEnglish, proofs, partOpeners] = await Promise.all([
  getRevisedBook(), getOriginalBook(), getReaderEnglishBook(), getEnglishBook(), getReaderEnglishProofs(), loadPartOpeners(),
]);
assert.equal(chapters.length, 51, 'Expected the preface, 49 numbered chapters and closing');
assert.deepEqual(chapters.map(({ entry }) => [entry.id, entry.slug]), originals.map(({ entry }) => [entry.id, entry.slug]),
  'Revised Chinese and original archive inventories differ');
const english = chapters.filter(chapter => hasEnglishEdition(chapter.entry.id));
const availability = englishEditionCounts(chapters.map(chapter => chapter.entry));
assert.deepEqual([availability.preface, availability.full, availability.overview], [1, 21, 1],
  'Expected the approved English preface, 21 full chapters and one overview');
assert.deepEqual(proofs.map(({ body }) => body.entry.id), translations.map(({ entry }) => entry.id),
  'An English full entry is missing a verified pairing with the current Chinese source');
assert.equal(availability.full + availability.preface, translations.length, 'English counts must match the verified manuscripts');
assert.equal(availability.overview, english.length - translations.length, 'Overview counts must match the available routes');
for (const lang of ['en', 'zh'] as const) {
  const edition = bookCatalog.life.editions[lang];
  pages.push([edition.home.slice(1) + 'index.html', getMessages(lang).lang, edition.title, alternateLocalePath(edition.home, lang)]);
}
type Chapter = typeof chapters[number];
type ChapterPage = {
  route: string;
  chapter: Chapter;
  body?: Chapter;
  alternate?: string;
  archived: boolean;
};
const chapterPages = new Map<string, ChapterPage>();
function addChapter(page: ChapterPage, language: 'en' | 'zh-CN', title: string, counterpart: string) {
  const file = page.route.slice(1) + 'index.html';
  chapterPages.set(file, page);
  pages.push([file, language, title + ' | ' + getMessages(language === 'en' ? 'en' : 'zh').title, counterpart]);
}
for (const chapter of english) {
  const { entry } = chapter;
  const body = translations.find(item => item.entry.id === entry.id);
  const zh = chapterPath(entry);
  addChapter({ route: chapterPath(entry, 'en'), chapter, body, alternate: zh, archived: false }, 'en',
    revisedEnglish(entry.id)?.title ?? getMessages('en').chapterLabels[entry.id], zh);
  if (revisedEnglish(entry.id) && hasOriginalEnglish(entry.id)) {
    const archive = originals.find(item => item.entry.id === entry.id);
    assert.ok(archive);
    const originalBody = originalEnglish.find(item => item.entry.id === entry.id);
    addChapter({ route: originalEnglishPath(entry.slug), chapter: archive, body: originalBody, archived: true },
      'en', getMessages('en').chapterLabels[entry.id], chapterPath(archive.entry));
  }
}

for (const edition of [
  { ...volumeOnePdf, sha256: printEdition.approvedPdfSha256, bytes: undefined },
  revisedVolumeOnePdf,
]) {
  const pdf = await readFile(path.join(output, edition.path.slice(1)));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-', `${edition.path}: download must be a real PDF`);
  assert.equal(createHash('sha256').update(pdf).digest('hex'), edition.sha256, `${edition.path}: differs from the approved A5`);
  if (edition.bytes !== undefined) assert.equal(pdf.length, edition.bytes, `${edition.path}: incorrect file size`);
}
for (const chapter of [...chapters, ...originals]) {
  const { entry } = chapter;
  const archived = entry.archived === true;
  const alternate = !archived && hasEnglishEdition(entry.id) ? chapterPath(entry, 'en') : undefined;
  const counterpart = alternate ?? (archived && revisedEnglish(entry.id) && hasOriginalEnglish(entry.id)
    ? originalEnglishPath(entry.slug) : archived && hasOriginalEnglish(entry.id) ? chapterPath(entry, 'en') : '/read/');
  addChapter({ route: chapterPath(entry), chapter, body: chapter, alternate, archived }, 'zh-CN', chapter.title, counterpart);
}
for (const part of partOpeners.sections) pages.push([
  volumePartPath(part.part).slice(1) + 'index.html', 'zh-CN', part.title, '/read/',
]);
pages.push([volumeMapPath.slice(1) + 'index.html', 'zh-CN', '全书地图 | ' + getMessages('zh').title, '/read/']);
const frameworkPages = ['404/index.html', '_not-found/index.html'];
// The approved static excerpt is independent of the published book and its search indexes.
const trialFiles: Readonly<Record<string, string>> = {
  'assets/reading.css': 'edbaa56520a27aec1cdc2765850b39e8fc003a845622009cd306aebe7eff07d9',
  'assets/reading.js': '048b6425e685fde13bd494a00acc7532e24ab704cee066e06daf62830d2b5fb4',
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

for (const [variant, width, height] of [['desktop', 410, 112], ['mobile', 304, 54]]) {
  const asset = await readFile(path.join(output, `illustrations/home-systems-${variant}.svg`), 'utf8');
  assert.ok(asset.startsWith('<svg') && asset.includes(`width="${width}"`) && asset.includes(`height="${height}"`),
    `Approved ${variant} enrolment SVG dimensions changed`);
}


function attributes(tag: string): Record<string, string> {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)]
    .map(([, name, value]) => [name.toLowerCase(), value.replaceAll('&amp;', '&')]));
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
}

const archiveFragments: Readonly<Record<string, readonly string[]>> = firstEditionFragments;
const canonicalUrl = (route: string) => new URL(withBasePath(route, site.publicBasePath), site.publicOrigin).href;

function verifyChapterPage(html: string, head: string, page: string, record: ChapterPage, language: string,
  links: readonly Record<string, string>[]) {
  const { chapter, route, body, archived, alternate } = record;
  const zh = language === 'zh-CN';
  const locale = zh ? 'zh' : 'en';
  const messages = getMessages(locale);
  const meta = [...head.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
  const headLinks = [...head.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));
  assert.deepEqual(headLinks.filter(link => link.rel === 'canonical').map(link => link.href),
    [canonicalUrl(route)], `${page}: wrong canonical`);
  assert.equal(meta.some(item => item.name === 'robots' && /\bnoindex\b/.test(item.content)), archived,
    `${page}: incorrect indexing status`);
  if (archived) assert.ok(meta.some(item => item.name === 'robots' &&
    item.content.split(/\s*,\s*/).includes('follow')), `${page}: original archive must retain link following`);
  const alternates = headLinks.filter(link => link.rel === 'alternate' && link.hreflang)
    .map(link => [link.hreflang, link.href]);
  assert.deepEqual(alternates, alternate ? [
    ['en', canonicalUrl(zh ? alternate : route)], ['zh-CN', canonicalUrl(zh ? route : alternate)],
  ] : [], `${page}: incorrect reciprocal language metadata`);
  const article = html.match(/<article\b([^>]*)>([\s\S]*?)<\/article>/);
  assert.ok(article, `${page}: missing chapter article`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: expected one chapter H1`);
  const attrs = attributes(article[1]);
  if (!body) {
    assert.equal(attrs['data-chapter-overview'], chapter.entry.id, `${page}: missing approved overview`);
    assert.equal(attrs['data-source-sha256'], undefined, `${page}: overview represented as a full chapter`);
    return;
  }
  const content = article[2];
  assert.deepEqual([attrs['data-chapter-id'], attrs['data-source-sha256']], [body.entry.id, body.entry.sha256],
    `${page}: wrong reviewed source identity`);
  const articleTags = [...content.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)].map(([tag]) => tag);
  assert.ok(!articleTags.some(tag => /^<(?:script|iframe)\b/i.test(tag) ||
    Object.keys(attributes(tag)).some(name => /^on[a-z]+$/i.test(name))), `${page}: executable manuscript HTML`);
  assert.doesNotMatch(content, /中文初稿 · 待 review|O1 打样|book\/(?:drafts|revisions|adaptations)\//,
    `${page}: internal authoring material exposed`);
  const articleIds = new Map(articleTags.map(attributes).filter(tag => tag.id).map(tag => [tag.id, tag]));
  const ids = [...html.matchAll(/<[a-z][\w-]*\b[^>]*>/gi)]
    .map(([tag]) => attributes(tag).id).filter(id => id !== undefined);
  const uniqueIds = new Set(ids);
  assert.equal(ids.length, uniqueIds.size, `${page}: duplicate DOM IDs`);
  for (const id of body.headingIds) assert.ok(uniqueIds.has(id), `${page}: missing source heading ${id}`);
  for (const { href } of links.filter(link => link.href?.startsWith('#'))) {
    assert.ok(uniqueIds.has(decodeURIComponent(href.slice(1))), `${page}: broken heading anchor ${href}`);
  }
  const counts = { table: 0, code: 0 };
  const bodyHrefs = new Set([...content.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag).href));
  const last = body.tree.children.at(-1);
  const consolidatedLinks = !zh && hasEnglishClosingNavigation(last, chapters.map(item => item.entry)) && last?.type === 'paragraph'
    ? new Set(last.children) : new Set();
  walkMarkdown(body.tree, node => {
    if (node.type === 'table' || node.type === 'code') counts[node.type]++;
    if (node.type === 'code') assert.ok(content.includes(escapeHtml(node.value)), `${page}: source code text changed`);
    if (node.type === 'link' && !consolidatedLinks.has(node)) {
      const href = node.url.startsWith('/') ? basePath + node.url : node.url;
      assert.ok(bodyHrefs.has(href), `${page}: authored link missing: ${href}`);
    }
  });
  assert.equal((content.match(/<table\b/g) || []).length, counts.table, `${page}: source tables missing`);
  assert.equal((content.match(/<pre\b/g) || []).length, counts.code, `${page}: source code/diagrams missing`);

  const tools = html.slice(html.indexOf('class="reading-tools reader-dock-controls"'), article.index);
  assert.ok(html.includes(`data-reader-locale="${locale}" data-enhanced="false"`) &&
    html.includes('class="site-header reader-header"') &&
    (tools.match(/<details[^>]*name="reader-tools"/g) || []).length === 1,
  `${page}: unified static reader navigation missing`);
  assert.ok(!html.includes('class="reading-attribution"'), `${page}: old sidebar attribution remains`);
  const bookPanel = tools.match(/class="reader-book-navigation"[^>]*>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(bookPanel, `${page}: missing static chapter navigation`);
  const bookNavigation = bookPanel.match(/<div\b[^>]*id="reader-book-navigation"[^>]*>([\s\S]*?)<\/div>/)?.[1];
  assert.ok(bookNavigation && !bookNavigation.includes(escapeHtml(messages.authorName)) && !bookNavigation.includes('class="book-info"'),
    `${page}: book information mixed into chapter navigation`);
  const bookInfos = [...html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)]
    .filter(([, tag]) => attributes(tag).class?.split(/\s+/).includes('book-info'));
  assert.equal(bookInfos.length, 1, `${page}: book information missing or duplicated`);
  assert.ok(bookPanel.includes('class="book-info"'), `${page}: chapter navigation does not expose book information`);
  for (const [, tag, info] of bookInfos) {
    assert.equal(attributes(tag)['aria-label'], messages.bookInformation, `${page}: book information label differs`);
    assert.ok(info.includes(`class="book-info-label">${escapeHtml(messages.authorCaption)}</span>`) &&
      info.includes(`class="book-info-name">${escapeHtml(messages.authorName)}</span>`), `${page}: book author missing`);
    assert.ok(info.includes(site.issues), `${page}: book information feedback missing`);
  }
  const outlineLabel = zh ? '本章目录' : 'On this page';
  const outline = tools.match(new RegExp(`<nav\\b(?=[^>]*aria-label="${outlineLabel}")[^>]*>([\\s\\S]*?)</nav>`))?.[1];
  assert.equal(outline !== undefined, body.headings.length > 0, `${page}: incorrect chapter outline presence`);
  for (const { id } of body.headings) {
    assert.ok(outline?.includes(`href="#${encodeURIComponent(id)}"`), `${page}: chapter outline omits ${id}`);
  }
  if (!zh) return;

  assert.ok(html.includes(messages.chineseEdition), `${page}: missing truthful edition context`);
  if (archived && chapter.entry.id === 'G01') {
    assert.ok(content.includes(`src="${basePath}/illustrations/home-systems-desktop.svg"`) &&
      content.includes(`srcSet="${basePath}/illustrations/home-systems-mobile.svg"`),
    `${page}: original responsive system illustration missing`);
  }
  for (const id of archiveFragments[chapter.entry.slug] ?? []) {
    const target = articleIds.get(id);
    assert.ok(target, `${page}: legacy fragment missing: ${id}`);
    if (target.class?.split(/\s+/).includes('first-edition-fragment')) {
      const original = chapterPath({ ...chapter.entry, archived: true });
      assert.ok(!archived && target.tabindex === '-1' && target['aria-label'] === '这一段来自初版' &&
        bodyHrefs.has(basePath + original + '#' + encodeURIComponent(id)), `${page}: broken archive landing for ${id}`);
    }
  }
  const comparison = chapterPath({ ...chapter.entry, archived: archived ? undefined : true });
  assert.ok(bodyHrefs.has(basePath + comparison), `${page}: missing paired Chinese edition link`);
  const order = archived ? originals : chapters;
  const position = order.indexOf(chapter);
  for (const [rel, adjacent] of [['prev', order[position - 1]], ['next', order[position + 1]]] as const) {
    const destinations = links.filter(link => link.rel === rel).map(link => link.href);
    assert.deepEqual(destinations, adjacent ? [basePath + chapterPath(adjacent.entry)] : [], `${page}: wrong ${rel} chapter`);
  }
  assert.equal(html.includes(messages.pagination.last), position === order.length - 1, `${page}: incorrect last-chapter state`);
}

async function verifyFigures(html: string, page: string, { body, archived }: ChapterPage) {
  if (!body) return;
  const proof = body.entry.locale === 'en' && !archived
    ? proofs.find(item => item.body.entry.id === body.entry.id) : undefined;
  const figures: ReadingFigure[] = proof ? [...proof.figures.values(), ...proof.overlays.values()]
    : [...Array.from(body.markdownFigures?.values() ?? [], item => item.figure), ...(await loadReadingFigures(body)).values()];
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? '';
  const rendered = [...article.matchAll(/<figure\b([^>]*)>/g)].map(([, tag]) => attributes(tag)['data-chapter-figure']).filter(Boolean);
  assert.deepEqual(rendered.sort(), figures.map(figure => figure.number).sort(), `${page}: incorrect reviewed figure inventory`);
  for (const figure of figures) {
    assert.ok(article.includes(`href="${basePath}${figure.url}"`) &&
      article.includes(`aria-label="${escapeHtml(figure.alt)}"`) && article.includes(escapeHtml(figure.caption)),
    `${page}: figure ${figure.number} missing its original link, alt text or caption`);
    assert.deepEqual(await readFile(path.join(output, figure.url)), Buffer.from(figure.svg, 'utf8'),
      `${page}: exported SVG differs from the verified figure ${figure.number}`);
  }
}

for (const [page, language, title, alternatePath] of pages) {
  const html = await readFile(path.join(output, page), 'utf8');
  assert.ok(html.includes(`<html lang="${language}"`), `${page}: incorrect document language`);
  assert.ok(html.includes(`<title>${escapeHtml(title)}</title>`), `${page}: incorrect page title`);
  assert.match(html, /id="main"/, `${page}: missing skip-link target`);
  assert.match(html, /vibe-coding-then-what\/issues/, `${page}: outdated issue URL`);
  const companion = page.includes('books/everyday-life/');
  if (companion) {
    const cover = html.match(/<div class="book-cover companion-cover">\s*(<img\b[^>]*>)/)?.[1];
    const locale = language === 'en' ? 'en' : 'zh';
    assert.ok(cover, `${page}: missing Volume II cover`);
    assert.equal(attributes(cover).src, basePath + readerCovers.life[locale], `${page}: wrong Volume II cover`);
  }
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
  if (['index.html', 'zh/index.html', 'read/index.html', 'zh/read/index.html'].includes(page)) {
    const mainDownloads = [...html.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)]
      .map(([, tag, text]) => ({ attrs: attributes(tag), label: text }))
      .filter(({ attrs }) => attrs['data-pdf-edition']);
    const expected = volumeOneDownloadLinks(language === 'en' ? 'en' : 'zh');
    assert.ok(mainDownloads.length >= expected.length && mainDownloads.length % expected.length === 0,
      `${page}: missing a complete pair of A5 downloads`);
    for (const [index, { attrs, label }] of mainDownloads.entries()) {
      const edition = expected[index % expected.length];
      assert.equal(attrs['data-pdf-edition'], edition.edition, `${page}: the revised PDF must come first`);
      assert.equal(attrs.href, basePath + edition.path, `${page}: incorrect edition path`);
      assert.equal(label, escapeHtml(edition.label), `${page}: incorrect localized edition label`);
      assert.ok(Object.hasOwn(attrs, 'download'), `${page}: PDF link lost download behavior`);
    }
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
    assert.ok(html.includes('This page seems to have wandered off') && html.includes('这一页好像走丢了'), '404 must offer both languages');
    const metadata = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.ok(metadata.some(meta => meta.name === 'robots' && /\bnoindex\b/.test(meta.content || '')),
      '404 must be excluded from search-engine indexing');
  }

  const chapterPage = chapterPages.get(page);
  if (chapterPage) {
    verifyChapterPage(html, head, page, chapterPage, language, links);
    await verifyFigures(html, page, chapterPage);
  }
  const part = partOpeners.sections.find(item => page === volumePartPath(item.part).slice(1) + 'index.html');
  if (part) {
    assert.ok(html.includes(escapeHtml(part.introduction)), `${page}: reviewed part opener missing`);
    const expected = chapters.filter(item => item.entry.part === part.part).map(item => basePath + chapterPath(item.entry));
    for (const href of expected) assert.ok(links.some(link => link.href === href), `${page}: part chapter missing: ${href}`);
  }
  if (page === volumeMapPath.slice(1) + 'index.html') {
    assert.ok(html.includes(escapeHtml(partOpeners.mapIntroduction)), 'Map: approved introduction missing');
    for (const layer of partOpeners.layers) {
      assert.ok(html.includes(escapeHtml(layer.name)) && html.includes(escapeHtml(layer.description)), 'Map: approved layer missing');
    }
    for (const part of volumeParts) {
      assert.ok(html.includes(`id="part-${part}"`) && links.some(link => link.href === basePath + volumePartPath(part)),
        `Map: part ${part} is not reachable`);
    }
  }
  if (page === 'read/index.html' || page === 'zh/read/index.html') {
    const locale = language === 'en' ? 'en' : 'zh';
    const expected = locale === 'en' ? english : chapters;
    for (const part of readingParts(expected.map(chapter => chapter.entry), locale)) {
      const heading = html.match(new RegExp(`<h3 id="${part.id}">([\\s\\S]*?)</h3>`))?.[1];
      assert.ok(heading?.includes(escapeHtml(part.title)), `${page}: reading part absent`);
    }
    const chapterLists = [...html.matchAll(/<ol class="available-chapters"[^>]*>([\s\S]*?)<\/ol>/g)];
    const destinations = chapterLists.flatMap(([, list]) =>
      [...list.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag).href));
    assert.deepEqual(destinations, expected.map(item => basePath + chapterPath(item.entry, locale)),
      `${page}: missing, duplicated or misplaced directory entry`);
    if (locale === 'zh') {
      const closing = chapters.at(-1);
      assert.ok(closing, 'Missing closing chapter');
      for (const heading of closing.headings.filter(item => item.level === 2)) assert.ok(links.some(link =>
        link.href === basePath + chapterPath(closing.entry) + '#' + encodeURIComponent(heading.id)), `${page}: closing section link missing`);
      assert.ok(links.some(link => link.href === basePath + volumeMapPath), 'Chinese directory: map missing');
      for (const part of volumeParts) assert.ok(links.some(link => link.href === basePath + volumePartPath(part)),
        `Chinese directory: part ${part} opener missing`);
    } else {
      const statuses = chapterLists.flatMap(([, list]) =>
        [...list.matchAll(/data-english-availability="([^"]+)"/g)].map(([, status]) => status));
      assert.deepEqual(statuses, english.map(({ entry }) => englishAvailability(entry.id)), 'Incorrect English directory status');
      assert.ok(html.includes('Overviews link to the full chapters in Chinese.'), 'Missing English overview explanation');
      for (const chapter of chapters.filter(({ entry }) => !hasEnglishEdition(entry.id))) {
        assert.ok(links.some(link => link.href === basePath + chapterPath(chapter.entry) && link.hreflang === 'zh'),
          `English directory: missing Chinese route for ${chapter.entry.id}`);
      }
    }
  }

  if (page === 'index.html' || page === 'zh/index.html') {
    const locale = page === 'index.html' ? 'en' : 'zh';
    const messages = getMessages(locale);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: home requires one real H1`);
    assert.ok(html.includes(escapeHtml(messages.description)), `${page}: approved home description changed`);
    const hero = html.match(/<section class="v4-home-hero"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(hero, `${page}: V4 reading entry missing`);
    const cover = [...hero.matchAll(/<img\b[^>]*>/g)].map(([tag]) => attributes(tag)).find(image => image.class === 'v4-cover');
    assert.ok(cover && hero.includes('id="book-title"'), `${page}: V4 cover or book title missing`);
    assert.equal(cover.src, basePath + readerCovers.work[locale], `${page}: wrong Volume I cover`);
    const shelf = [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) => attributes(tag))
      .filter(image => image.class === 'v4-shelf-cover');
    assert.deepEqual(shelf.map(image => [image['data-book'], image.src]),
      Object.entries(readerCovers).map(([book, covers]) => [book, basePath + covers[locale]]), `${page}: incorrect book selection covers`);
    const heroLinks = [...hero.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag));
    const entry = locale === 'en' ? chapterPath(translations[0].entry, 'en') : chapterPath(chapters[0].entry);
    assert.ok(heroLinks.some(link => link.class === 'v4-home-primary' && link.href === basePath + entry),
      `${page}: default reading action does not open the first same-edition chapter`);
    assert.ok(heroLinks.some(link => link.href === basePath + bookCatalog.work.editions[locale].entry),
      `${page}: missing real same-edition contents entry to the available chapters`);
    assert.match(html, /<nav[^>]*id="books"/, `${page}: book-selection destination missing`);
    assert.ok(!html.includes('figma.com/api/mcp/asset/'), `${page}: expiring design URL exposed`);
    if (locale === 'en') {
      const heroText = hero.replace(/<!--[^]*?-->|<[^>]+>/g, '');
      assert.ok(heroText.includes(`Available in English: the preface and Chapters 1–${availability.full}.`) &&
        heroText.includes(`Also available: ${englishOverviewLabel(availability.overview)}.`), `${page}: English availability missing or incorrect`);
    }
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
