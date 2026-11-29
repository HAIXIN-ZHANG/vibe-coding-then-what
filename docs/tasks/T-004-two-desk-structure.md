# T-004 · Retire the old process documents

## Brief

*Delivery Lead, 28 November 2026. Simplified on 29 November 2026, at the author's request, to remove what the project does not need. Base: main. Executor: Developer.*

**Goal.** Only the new process remains visible: `AGENTS.md`, the [team file](../team.md), [collaboration](../collaboration.md), the [role cards](../roles/) and the [task queue](README.md). Old four-role documents are archived, and no current page uses the old role names.

**Already done (29 November).** The new `AGENTS.md` (the single instruction file; `CLAUDE.md` only imports it), collaboration page and team file are in place. The old `AGENTS.md` and collaboration page are archived. The old board and the four old role guides carry a "superseded" banner.

**Steps.**

1. **Archive** these files unchanged to `docs/archive/`: `docs/coordination.md` (the old board; the queue replaces it, with no new board), `docs/coordinator-role.md`, `docs/product-design-role.md`, `docs/writer-sync-prompt.md`, `docs/developer-sync-prompt.md`, `docs/handoffs/TEMPLATE.md` and `docs/reviews/TEMPLATE.md`. In each archived copy, change only its own relative links so they still resolve, and add the one-line archive note, as T-003 did.
2. **Repoint links** to the moved files. In historical files (`docs/handoffs/`, `docs/reviews/`, `docs/archive/`, `docs/development-history.md`, `docs/delivery/milestone-1.md`, `docs/delivery/milestone-2.md`), change only the path, to the archived copy. In current files, point to the queue, the team file, the collaboration page or the relevant role card.
3. **Rename old roles** in current documents only: `docs/agent-notes-policy.md`, `docs/security/access-policy.md`, `docs/content-contract.md`, `docs/release.md`, `site/IMPLEMENTATION.md`, `site/DEVELOPMENT.md`, `book/planning/editorial-brief.md`. “Coordinator” becomes Tech Lead for coordination and the first review, or PM for acceptance, according to the sentence. “Product & Design Lead” becomes PM or Designer, according to the sentence. “Board” becomes the task queue.
4. **Place two drafts:** [`chapter-workflow.md`](T-004-drafts/chapter-workflow.md) goes to `book/planning/chapter-workflow.md`, with the old file archived. [`PULL_REQUEST_TEMPLATE.md`](T-004-drafts/PULL_REQUEST_TEMPLATE.md) goes to `.github/`. Reduce `book/planning/tasks.md` to a pointer to the task queue, with its old content archived.

**Dropped as unnecessary (29 November).** The six shared skills, the committed tool settings, the CODEOWNERS comments and a new board.

**Must not change.** Site output, manuscripts, the content of archived files apart from links and the archive note, and `.github/workflows/`.

**Acceptance.**

- A link check over `docs/`, `book/`, `AGENTS.md` and `.github/` finds no broken file or anchor, apart from links inside `docs/tasks/T-004-drafts/` and `T-006-drafts/`. Record the command and its output.
- `npm run check` and `npm run build:pages` pass.

## Handoff

## Review

## Integration
