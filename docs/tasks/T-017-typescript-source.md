# T-017 · TypeScript maintenance sources

## Brief

*Author request, 2 December 2026. Tech Lead approach. Base `ca252826e644f0d3e444ee71c789e761c2f928cb`.*

- **Goal:** maintain the project's tests, scripts, print-production tools and supported configuration in TypeScript alongside the existing TypeScript application.
- **Executor:** Developer, with Tech Lead first review. This is the first engineering task at the author's request; T-016 follows it.
- **Inputs:** existing entry points, package scripts, CI callers, strict application configuration and current tests.
- **Approach:** inventory callers, migrate maintained `.mjs` sources to typed `.ts`, update local commands/imports and include them in strict type checking. Preserve required external entry paths through minimal compatibility adapters where callers require them. Use the existing Node and TypeScript dependencies. Keep the frozen T-014 review candidate available; record the corresponding TypeScript source requirement for that branch when it resumes.
- **Acceptance:** lint, strict type checking, existing unit tests, root and Pages static builds and export verification. Check Playwright discovery and the existing smoke suite with available browsers. Record any unavailable validation. Test behavioral changes only if a migration regression requires one.
- **Boundaries:** preserve reader behavior, content, design and deployment behavior. Keep CI workflow files and checks intact. Dependency installation, publishing and merging retain their author gates. Preserve original branches and files with unknown ownership. Generated runtime JavaScript and required compatibility entry points must have a clear source.

## Approvals

- **2 December 2026 · author to 核舟 · Tech Lead, Codex.** Requested TypeScript for this project and explicitly made migration the first engineering task. Local implementation, configuration and suitable validation are approved. The author also approved the four-line work plan; engineering remains sequential. Push, PR, merge and deployment approvals are recorded separately.

## Handoff

**Claimed for Developer · Working.** Branch `codex/t017-typescript-20261202`, worktree `.local/worktrees/T-017`, starting at `ca252826e644f0d3e444ee71c789e761c2f928cb`. Tech Lead created the task and approach. Application source is already TypeScript; GitHub currently counts 402,217 JavaScript bytes and 297,909 TypeScript bytes. Forty-three tracked `.mjs` files provide most remaining maintained JavaScript. Inspect actual callers before changing them.

### Developer · local candidate

**Developer · Codex · Reading Platform · Stopped for Tech Lead first review.** Clean start at `669acee6ed7695358109ce25b75067f4a5158865` on `codex/t017-typescript-20261202`. Main base `ca252826e644f0d3e444ee71c789e761c2f928cb`. Implementation commit `bed944874b0a4ac40b8a7190a1fb797977fc31c3`, followed by this handoff commit. Review with `git diff --find-renames 669acee..bed9448`. The claim, implementation and handoff are local-only. No unfinished Git operation or task stash. Existing Node 24.14.1, npm 11 and installed dependencies were reused.

**Scope.** The 39 typed maintenance files are nine scripts, 26 test and test-support files, and four configuration sources. The strict tools project runs alongside the existing site and Panda projects in `npm run typecheck`. Existing package script names are unchanged. The direct workflow entry `scripts/ci-browser-scope.mjs` calls the typed CLI while continuing to support imports. The Next and PostCSS `.mjs` entries delegate to typed settings. Next's default TypeScript config loader did not resolve the local deployment helper in this environment, and its PostCSS discovery does not accept `.ts`. The thin adapters keep the normal Next build, dev and typegen commands. Four separate print tools under `book/print/volume-one/` remain outside the website maintenance scope. The opt-in loopback reader preview emits browser JavaScript from its two typed sources using the installed compiler and retains its existing collector, model and report URLs. Public export output has no collector.

| Acceptance item | Developer result and evidence in `.artifacts/t017/` |
| --- | --- |
| Lint, strict type checking and existing unit tests | Full `npm run check` succeeded, including site, Panda and tools type checks and 86/86 tests. Loopback HTTP fixtures ran with local listen permission. See `check-final.log`. |
| Existing CLI and release callers | The old CI invocation and the typed CLI each exited 0 with exact `docs_only=false` at the worktree and `docs_only=true` in a docs-only merge fixture. See `ci-wrapper.log`. Existing Pages package scripts stamped 402 static files and ran the actual 79-request loopback HTTP smoke against the Pages export. See `release-metadata-pages.log` and `release-smoke-pages.log`. |
| Root build and static verification | Default Turbopack `npm run build` stopped at its CSS worker's port bind with EPERM, including retries with local command approval and an explicitly empty prefix. See `build-root-final.log` and `build-root-final-explicit.log`. One-off `npm run build -- --webpack` succeeded with the same root deployment config. Its verified export has 62 pages, 7,035 local links/assets and 221 Chinese / 14 English search sections. See `build-root-webpack-final.log` and `verify-root-final.log`. The default root backend still needs an independent run in an environment where the worker can bind. |
| Pages build and static verification | Default `npm run build:pages` succeeded with Turbopack. The exact Pages prefix verified 62 pages, 6,911 local links/assets and the same 221 Chinese / 14 English sections. See `build-pages-turbopack.log` and `verify-pages.log`. |
| Existing browser smoke | Playwright discovered 90 tests across 12 files. Existing Chromium smoke passed 8/8 for the root Webpack export and 8/8 for the Pages Turbopack export. See `playwright-discovery.log`, `e2e-smoke-root-final.log` and `e2e-smoke-pages.log`. The opt-in measurement harness also completed on the root export, including an ordinary static preview without collector assets. See `local-measurement-root.log`. Full browser suites and hosted CI were outside this local check. |

The root export is in ignored `site/out/`. The Pages export with the local release stamp is in ignored `.artifacts/t017/pages-export/`. The same evidence directory holds historical compiler, lint and failed build logs plus scratch migration helpers. Ignored dependencies, generated Next and Panda files, browser artifacts and export bytes are outside the commit. Site application behavior, edition routes, book files, lockfile and workflow files were kept byte-identical in the diff outside the listed tooling/configuration and command documentation. T-014 remains frozen. When that branch resumes, migrate the bridge's maintained sources and tests to strict TypeScript while preserving Figma's required generated JavaScript package entry points. No pending author action. Next is independent Tech Lead review and a default root Turbopack build in the permitted environment.

## Review

### Tech Lead · first local candidate review · 2 December 2026

**Sent back for completion and default-build diagnosis.** 核舟 independently reviewed candidate `befb39df2ee9ffb40dfc8a013edcc67a0834631b` against `669acee6ed7695358109ce25b75067f4a5158865`. Read the runtime/configuration diff and the type-erased comparison of all renamed sources, traced package and workflow callers, browser collector emission, preview HTTP and release projections, and checked the test expectation changes. No supported logic defect found in the examined migration. The CI, Next and PostCSS adapters retain their required entry paths and point to typed sources. No workflow, lockfile, application or manuscript change is included.

Independent `npm run check` succeeded: lint, site/Panda/tools strict checking and 86/86 unit tests. Developer evidence for default Pages build, export verification, root Webpack export, root/Pages smoke and the opt-in preview was inspected; these were not all independently rerun. Full browser matrix and hosted CI are unrun.

Two completion items remain. First, migrate the four maintained print-production scripts as well; the author's project-wide TypeScript request does not justify leaving these as JavaScript maintenance sources. Preserve manuscripts, PDF bytes and layout, reuse installed dependencies and verify existing entry points. This clarifies coverage of the original request, not permission to redesign print production. Second, the independent candidate default root build failed with the same CSS-worker port-bind EPERM in `lead-candidate-default-build.log`. A separate archive of the exact main base with a physical clone of the same installed dependencies completed the default build (`lead-baseline-isolated-build.log`); an earlier symlink-only baseline was invalid for Turbopack resolution and is not passing evidence. Different directories/caches remain a possible cause. Diagnose this difference before calling the migration complete. Keep the default backend and CI unchanged; Webpack success does not satisfy the default-build item. Evidence and the type-erased comparison are private under `.artifacts/t017/`.

Developer is continuing these two items. No push, PR, merge, deployment or Final Reviewer acceptance has occurred. T-016 remains plan-only until this engineering task is handed off.

