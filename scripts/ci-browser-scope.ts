import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// Paths that cannot reach the exported site. Anything not listed here runs the browser tests.
const documentation = [
  /^docs\//,
  /^book\/planning\//,
  /^(?:AGENTS|CLAUDE|CONTRIBUTING|README|SECURITY)\.md$/,
];

export function isDocsOnly(files: readonly string[]) {
  return files.length > 0 && files.every(file => documentation.some(pattern => pattern.test(file)));
}

// On a pull request GitHub checks out a merge commit whose first parent is the base branch.
// --no-renames lists both sides of a move, so moving a site file into docs/ still counts as a site change.
export function changedFiles(cwd = process.cwd()) {
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  git('rev-parse', '--verify', 'HEAD^2');
  return git('diff', '--name-only', '--no-renames', '-z', 'HEAD^1', 'HEAD').split('\0').filter(Boolean);
}

export function docsOnlyPullRequest(cwd?: string) {
  try {
    return isDocsOnly(changedFiles(cwd));
  } catch {
    // If the change cannot be read, run the tests.
    return false;
  }
}

export function printBrowserScope() {
  console.log(`docs_only=${docsOnlyPullRequest()}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) printBrowserScope();
