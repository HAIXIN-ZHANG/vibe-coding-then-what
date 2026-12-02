import { pathToFileURL } from 'node:url';
import { printBrowserScope } from './ci-browser-scope.ts';

export * from './ci-browser-scope.ts';

// The workflow invokes this historical entry path directly.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) printBrowserScope();
