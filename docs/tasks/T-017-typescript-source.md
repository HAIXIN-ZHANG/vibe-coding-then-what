# T-017 · TypeScript maintenance sources

## Brief

*Author request, 2 December 2026. Tech Lead approach. Base `ca252826e644f0d3e444ee71c789e761c2f928cb`.*

- **Goal:** maintain the site's tests, scripts and supported configuration in TypeScript alongside the existing TypeScript application.
- **Executor:** Developer, with Tech Lead first review. This is the first engineering task at the author's request; T-016 follows it.
- **Inputs:** existing entry points, package scripts, CI callers, strict application configuration and current tests.
- **Approach:** inventory callers, migrate maintained `.mjs` sources to typed `.ts`, update local commands/imports and include them in strict type checking. Preserve required external entry paths through minimal compatibility adapters where callers require them. Use the existing Node and TypeScript dependencies. Keep the frozen T-014 review candidate available; record the corresponding TypeScript source requirement for that branch when it resumes.
- **Acceptance:** lint, strict type checking, existing unit tests, root and Pages static builds and export verification. Check Playwright discovery and the existing smoke suite with available browsers. Record any unavailable validation. Test behavioral changes only if a migration regression requires one.
- **Boundaries:** preserve reader behavior, content, design and deployment behavior. Keep CI workflow files and checks intact. Dependency installation, publishing and merging retain their author gates. Preserve original branches and files with unknown ownership. Generated runtime JavaScript and required compatibility entry points must have a clear source.

## Approvals

- **2 December 2026 · author to 核舟 · Tech Lead, Codex.** Requested TypeScript for this project and explicitly made migration the first engineering task. Local implementation, configuration and suitable validation are approved. The author also approved the four-line work plan; engineering remains sequential. Push, PR, merge and deployment approvals are recorded separately.

## Handoff

**Claimed for Developer · Working.** Branch `codex/t017-typescript-20261202`, worktree `.local/worktrees/T-017`, starting at `ca252826e644f0d3e444ee71c789e761c2f928cb`. Tech Lead created the task and approach. Application source is already TypeScript; GitHub currently counts 402,217 JavaScript bytes and 297,909 TypeScript bytes. Forty-three tracked `.mjs` files provide most remaining maintained JavaScript. Inspect actual callers before changing them.

## Review

Awaiting Developer candidate and independent Tech Lead first review.
