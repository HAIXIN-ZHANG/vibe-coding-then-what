import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { changedFiles, docsOnlyPullRequest, isDocsOnly } from '../scripts/ci-browser-scope.ts';
import { chapterManifest } from '../site/content/manifest.ts';
import { englishEditions } from '../site/content/english-edition.ts';

test('only documentation and planning paths skip the browser tests', () => {
  assert.equal(isDocsOnly(['docs/roadmap.md', 'book/planning/outline.md', 'AGENTS.md', 'README.md']), true);
  for (const file of [
    'site/app/layout.tsx', 'panda/tokens.ts', 'package-lock.json', 'playwright.config.ts', 'tests/e2e/reader.spec.ts',
    'scripts/ci-browser-scope.ts', '.github/workflows/ci.yml', 'book/print/volume-one/edition.json',
    'site/README.md', 'site/docs/page.tsx', 'docs', 'docsite/page.md', 'LICENSE', 'new-file.md',
  ]) assert.equal(isDocsOnly(['docs/roadmap.md', file]), false, file);
  assert.equal(isDocsOnly([]), false, 'an empty list is unknown, so tests run');
});

test('every published source runs the browser tests', () => {
  const sources = [...chapterManifest, ...Object.values(englishEditions)].flatMap(entry => entry.source ? [entry.source] : []);
  assert.ok(sources.length >= chapterManifest.length);
  for (const source of sources) assert.equal(isDocsOnly([source]), false, source);
});

test('a pull request merge is compared with its base, and unreadable changes run the tests', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'ci-scope-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd: root, stdio: 'pipe' });
  const commit = (message: string) => { git('add', '-A'); git('commit', '-qm', message); };

  assert.equal(docsOnlyPullRequest(root), false, 'not a repository');
  git('init', '-q', '-b', 'main');
  await mkdir(path.join(root, 'docs')); await mkdir(path.join(root, 'site'));
  await writeFile(path.join(root, 'docs/guide.md'), 'one\n');
  await writeFile(path.join(root, 'site/page.md'), 'a page long enough to be detected as a rename\n');
  commit('base');
  assert.equal(docsOnlyPullRequest(root), false, 'not a merge commit');

  // Each case merges a branch into a base that has itself changed site files meanwhile.
  async function merge(name: string, change: () => Promise<void>) {
    git('checkout', '-q', '-b', name);
    await change(); commit(name);
    git('checkout', '-q', 'main');
    await writeFile(path.join(root, `site/base-${name}.ts`), `${name}\n`); commit(`base moves before ${name}`);
    git('checkout', '-q', '-b', `merge-${name}`);
    git('merge', '-q', '--no-ff', '-m', `merge ${name}`, name);
    const result = { files: changedFiles(root), docsOnly: docsOnlyPullRequest(root) };
    git('checkout', '-q', 'main');
    return result;
  }

  assert.deepEqual(await merge('docs', () => writeFile(path.join(root, 'docs/指南.md'), 'two\n')), { files: ['docs/指南.md'], docsOnly: true });
  assert.equal((await merge('site', () => writeFile(path.join(root, 'site/new.ts'), 'x\n'))).docsOnly, false);
  assert.equal((await merge('mixed', async () => {
    await writeFile(path.join(root, 'docs/guide.md'), 'three\n'); await writeFile(path.join(root, 'site/mixed.ts'), 'x\n');
  })).docsOnly, false);
  const moved = await merge('moved', () => rename(path.join(root, 'site/page.md'), path.join(root, 'docs/page.md')));
  assert.deepEqual(moved.files.sort(), ['docs/page.md', 'site/page.md']);
  assert.equal(moved.docsOnly, false, 'moving a site file into docs is a site change');
});
