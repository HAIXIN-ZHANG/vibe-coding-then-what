import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { bookCatalog } from '../site/config/books.ts';
import { parseBasePath } from '../site/config/deployment.ts';
import { englishEditions } from '../site/content/english-edition.ts';
import { volumeOneDownloadLinks } from '../site/content/downloads.ts';
import { chapterManifest, chapterPath } from '../site/content/manifest.ts';
import { createStaticPreview, listeningPort } from './static-preview.ts';
import type { PreviewRoute } from './local-reading-collector.ts';

const mount = '/__reader-measurement';
const reportPath = mount + '/report/';
const files = ['reading-measurement', 'local-reading-collector'];

export async function createLocalReadingPreview({ directory, basePath, port = 4337 }: {
  directory?: string;
  basePath?: string;
  port?: number;
} = {}) {
  const prefix = parseBasePath(basePath);
  const routes: Record<string, PreviewRoute> = {};
  for (const locale of ['en', 'zh'] as const) {
    const { home, entry } = bookCatalog.work.editions[locale];
    routes[prefix + home] = { surface: 'home' };
    routes[prefix + entry] = { surface: 'contents' };
    routes[prefix + bookCatalog.life.editions[locale].home] = { surface: 'other', companion: true };
    for (const chapter of chapterManifest) {
      if (locale === 'en' && !englishEditions[chapter.id]) continue;
      routes[prefix + chapterPath(chapter, locale)] = {
        surface: locale === 'zh' || englishEditions[chapter.id]?.source ? 'body' : 'other', chapterId: chapter.id, locale,
      };
    }
  }
  const scriptTag = `<script type="module" src="${prefix}${mount}/collector.mjs"></script>`;
  const report = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Local reading report</title>
    <h1>Local reading report</h1><p>Counts for this browser tab during this opt-in loopback preview. Open this page in the same tab after reading.</p>
    <p>Chapter body page views are full reading pages in either language. Chapter overview page views are English previews. An overview never counts as a body-open session. PDF link clicks count reader actions, not completed downloads.</p>
    <p>Reports from the automated validation command use synthetic sessions. Unknown sources stay unknown.</p>
    <p><a href="${prefix}/">English home</a> · <a href="${prefix}/zh/">中文首页</a></p>
    <pre id="local-reading-report" aria-live="polite">Loading local report…</pre>${scriptTag}</html>`;
  const pdfPaths = volumeOneDownloadLinks('zh').map(({ path }) => prefix + path);
  const js = 'text/javascript; charset=utf-8';
  const assets = new Map([
    [mount + '/routes.mjs', { body: Buffer.from(`export const routes = ${JSON.stringify(routes)}; export const pdfPaths = ${JSON.stringify(pdfPaths)};\n`), contentType: js }],
    [mount + '/collector.mjs', { body: Buffer.from(
      "import { installLocalReadingCollector } from './local-reading-collector.js';\n" +
      "import { routes, pdfPaths } from './routes.mjs';\n" +
      'installLocalReadingCollector(window, routes, pdfPaths);\n',
    ), contentType: js }],
    [reportPath, { body: Buffer.from(report), contentType: 'text/html; charset=utf-8' }],
  ]);
  for (const name of files) {
    const fileName = `${name}.ts`;
    const source = await readFile(new URL(fileName, import.meta.url), 'utf8');
    const { outputText } = ts.transpileModule(source, {
      fileName,
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, rewriteRelativeImportExtensions: true },
    });
    const asset = { body: Buffer.from(outputText), contentType: js };
    assets.set(`${mount}/${name}.js`, asset);
    if (name === 'reading-measurement') assets.set(`${mount}/model.mjs`, asset);
  }
  return createStaticPreview({ directory, basePath: prefix, port, localOverlay: {
    assets,
    decorate: bytes => Buffer.from(bytes.toString('utf8').replace('</head>', scriptTag + '</head>')),
  } });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [directory, rawPort = '4337', basePath = ''] = process.argv.slice(2);
  const port = Number(rawPort);
  assert.ok(directory && /^\d+$/.test(rawPort) && port >= 0 && port <= 65535,
    'Usage: node scripts/local-reading-preview.ts <export-directory> [port=4337] [prefix]');
  const server = await createLocalReadingPreview({ directory, basePath, port });
  const url = `http://127.0.0.1:${listeningPort(server)}${parseBasePath(basePath)}`;
  console.log(`Opt-in local reading preview: ${url}/\nIn the same tab, open the report: ${url}${reportPath}`);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
}
