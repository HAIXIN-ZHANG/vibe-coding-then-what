# T-015 · Consolidate the old project documents

## Brief

*PM, 29 November 2026. Base: main after T-004. The author asked for this and agreed to its timing. Before it starts, the PM checks the brief against main again, and the Tech Lead adds the approach.*

- **Goal.** What still applies is easy to find in the PRD and decision records. Evidence worth keeping is kept. Outdated process notes no longer get in the way. Old files are not converted into PRDs or PDRs one by one.
- **When.** It follows T-014's final acceptance, then T-006, T-002 and T-004, while V4 is being drawn in Figma. Once T-010's three conditions are met, T-010 goes first. Stop T-002, T-004 or this task at a safe commit, and update its Handoff.
- **Who does what.** The Developer makes the list, then moves files, fixes links and makes the approved deletions. The PM updates the PRD and decision records. The Tech Lead first-reviews the Developer's work, which the PM accepts. The Tech Lead also checks the PM's text independently against the sources.
- **Inputs.** The [PRD](../product/volume-one-public-edition.md), the [decision records](../decisions/README.md), and the [notes policy](../agent-notes-policy.md).
- **Scope.** Everything in `docs/handoffs/` and `docs/reviews/`, plus any historical page directly in `docs/` that T-004 leaves in place. On 29 November, at main `86ac73d`, the two folders held 138 Markdown files and about 190,000 words by `wc -w`, which undercounts Chinese. Recount them first, and include other file types. `docs/archive/` is only checked for duplicates and links. Nothing there is deleted or rewritten.
- **Design drafts (author, 29 November).** The list also covers `docs/design/`. In step 3, move design files that are no longer used to `docs/archive/design/`. Do not delete any design file in this task. Keep the V4 design file, the motion page, the drawing plan and every file the [V4 status](../design/v4-status.md) page still uses. Print covers, manuscript samples and evidence are not drafts. Local drafts stay in `.local/design-drafts/`. After V4 is accepted in Figma, and the new reader is built, live and accepted, propose one exact deletion list covering both places. The author decides.

### Steps

1. **List, and change nothing.** Record the base commit. For every file in scope, give:
   - its path, size, date, purpose, and the pages, scripts, tests and published links that use it;
   - whether it holds evidence that must be kept: for acceptance, release, sources, licences, security, or manuscripts and designs;
   - anything that still applies, with its exact source, and whether the PRD or a decision record already says it;
   - any conflict with a newer decision;
   - one suggestion, with the reason: **keep**, **extract, then archive**, **extract, then delete**, **archive** or **delete**. Mark it **unsure** rather than guess.

   Start with a one-page summary for the author: the totals for each suggestion, the main risks and everything marked unsure. Give every file suggested for deletion its own row, with its full path. **Stop for acceptance and for the author's decision on the list.**
2. **Extract what still applies, and move or delete nothing.** The PM works from the accepted list:
   - requirements that still apply go into the current PRD, not a new one;
   - important decisions that still apply go into an existing decision record where one fits, or a new PDR where none does. Include the original date, who decided, the evidence and the alternatives **only where the sources show them**. Mark anything reconstructed or uncertain;
   - newer decisions win. Do not bring back replaced decisions, and do not turn routine task history into a PDR. Ask the author if two current decisions conflict.

   Record where each extracted statement came from. The Tech Lead checks each one against its source. **Stop until this has passed and been merged.**
3. **Archive and delete.** Start from the new main. If any listed file or its links have changed since the author's decision, list it again. Just before deleting, the Tech Lead shows the author the exact paths and the commit that still holds the files, and waits for a yes. Then:
   - move archived files without rewriting their content, apart from relative links and a one-line archive note;
   - delete only the files the author agreed to;
   - fix links in current pages. If the replacement is a page, link to it; otherwise, link to the file at the recorded commit. In historical pages, change only the link path;
   - leave an index that maps every old path to its new place, its replacement, or the commit that still holds it.

   **Stop for final acceptance before the merge.**

### Must not change

- Git history. Do not force-push, or rewrite or delete any commit. Deleting a file here removes it only from the current version.
- Evidence, dates, verdicts or who said what. Do not merge review results or invent missing reasons.
- Manuscripts, site content, the PDF, published links, `.local/`, branches, worktrees, stashes, or any file that is not in Git. T-002 covers the local items.
- Anything private. If a file seems to hold private information or credentials, do not copy that content into the list or any other file. Give the author only its path and the type of concern. Deleting it from the current version does not remove it from Git history, so ask the author how to handle it.

### Acceptance

- **Step 1:** the list has every file in scope exactly once, its totals match `git ls-files`, and nothing else has changed. The PM checks every file suggested for deletion, every unsure file, and a sample of at least 20% of the others from each folder. If a sampled row is wrong, that folder is checked in full.
- **Step 2:** every extracted statement can be traced to its source. Nothing that has been replaced is written as current. Every item the list marked for extraction is in the PRD or a decision record, or has a reason for leaving it out.
- **Step 3:** the moves, deletions and index match the author's decision exactly. Each deleted file can be read at the recorded commit. A check of every link and anchor in `docs/`, `book/`, `site/*.md`, `AGENTS.md`, `README.md`, `CONTRIBUTING.md` and `.github/` finds nothing newly broken. Record the command and its output. Searches of the site, scripts and tests find no dependency on a moved or deleted path.
- `npm run check` and `npm run build:pages` pass after step 3. Record the number of files and words before and after. Smaller is not a goal in itself.

## Handoff

## Review

## Integration
