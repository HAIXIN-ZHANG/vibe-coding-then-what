# T-015 · Merge the old project documents

## Brief

*PM, 29 November 2026; rewritten on 1 December for the author's final rule: merge the Markdown files gradually as the work goes on, move what still applies, and clean up the old files. This replaces the earlier plan to do one large clean-up later, and includes the remaining T-004 work.*

- **Goal.** Project information lives in [four main documents](../../AGENTS.md#where-documents-live): `AGENTS.md`, the PRD, the roadmap and `docs/engineering.md`. Agents read less, and each rule is written once. Move only what still applies, in short form. Do not copy whole files together.
- **When.** One batch follows each milestone. It fits between engineering tasks and never delays the next milestone. Only one batch may be waiting at a time. Once T-010 is ready, it goes first: stop the batch at a safe commit and update the Handoff.
- **Who does what.** The Developer makes the list, fixes links and makes the approved deletions. The PM moves the content. The Tech Lead checks the Developer's work, and checks the PM's text against its sources. The direction group checks each step. If the PM wrote the text, the final check follows the [independence rules](../collaboration.md#independence).
- **Size.** Each pull request covers one subject and at most 25 old files. A larger batch uses several. Two pull requests never edit the same main document at the same time.

### Batches

Every old project document belongs to exactly one batch. If it fits more than one, use its main purpose. Record any change of batch in the Handoff.

| Batch | After | Old documents | Main home |
| --- | --- | --- | --- |
| **1 · Ways of working** | M1, once #68, #70 and the new role rules are merged | The old process pages and other remaining T-004 work, plus the team and collaboration pages, role cards, notes policy, mailbox rules and task template | `AGENTS.md` |
| **2 · Product and design** | M2 | Old product, vision, positioning and design pages; their handoffs and reviews; decision records; V4 working notes that are no longer needed | PRD |
| **3 · Writing** | M3 | Writer handoffs, editorial reviews, and old process notes in `book/planning/` | PRD for requirements; existing book pages for writing material |
| **4 · Engineering** | M4 | Site, test, release, security and delivery pages, and their handoffs and reviews | `docs/engineering.md` |
| **5 · Reader** | M5 | Reader handoffs and reviews, and design references the built reader no longer needs | PRD or `docs/engineering.md` |
| **6 · What is left** | During M6, after T-002's decisions | Finished task files, the queue, `docs/archive/` and everything not covered above | The right main document, with status in the roadmap |

- **Batch 1:** replace T-004's plan to archive files unchanged and add new pages. Its role names, link fixes and lists of files still apply. Put the rules from its two drafts into the right main document, and keep only the pull request template GitHub needs as a file. Keep `AGENTS.md` short, because every session reads it. Include the final merged role, takeover and review rules, not older versions.
- **Batch 2:** keep each decision that still applies, with its date, who made it, the reason and what it replaced, if the sources show them. Put decisions in one short PRD table. Do not invent missing history. After V4 is accepted in Figma, move the lasting content from its working notes. Keep the V4 HTML backup, motion page and drawing plan until T-010 no longer needs them.
- **Batch 3:** never change or delete manuscripts, accepted text, samples, sources, adaptations, print files, or book plans that are still needed.
- **Batch 4:** create `docs/engineering.md` by merging the engineering pages. Public files such as `SECURITY.md` and `CONTRIBUTING.md` stay where they are and link to it instead of repeating it.
- **Batch 6:** move the live queue into the roadmap only when every active task has a clear place. Keep active task files until their work is done. Keep this file until the final check. Then move its remaining facts into the roadmap, and ask the author before deleting it.

Files in `book/revisions/` and `book/drafts/` are not in scope. Design files that are not Markdown use the batch for their subject. Print covers, manuscript samples and evidence are not design drafts. Unused design drafts in the repository go to `docs/archive/design/` first. Once V4 has been accepted in Figma, and the new reader is built, live and accepted, propose one exact deletion list that also covers `.local/design-drafts/`. Keep the whole V4 reference until then.

### Steps for each batch

**For every file, start with one question: is any of it still needed?** Then:

1. **List, and change nothing.** Record the base commit. For each file, give its full path, date and purpose; everything that links to it or uses it; anything that still applies and its new home; any conflict with newer rules; and any evidence that must be kept. Suggest **keep**, **move then delete**, **delete** or **keep as evidence**, with a reason. Mark it **unsure** rather than guess. Start with a short summary for the author. The Tech Lead and the direction group check the list.
2. **Move what still applies, and delete nothing.**
   - Newer decisions win. Ask the author if two current rules conflict.
   - Rewrite briefly in the existing section, and remove repeated text from the main document. Use one short row or paragraph where that is enough.
   - In the pull request, record where each moved rule, decision or requirement came from: the old path, section and commit. The Tech Lead checks every one. A direction check and the author's approval of the merge follow. **Nothing is deleted until this is merged.**
3. **Clean up from the new `main`.** Check the list again. If a file or anything that uses it has changed, list it again. The Tech Lead shows the author the exact paths, what stays, and the commit that still holds each file, then **waits for a clear yes**. Then:
   - delete only those files, and fix the links to them. Link to the new place, or to the old file at the recorded commit. In historical files that stay, change only the link;
   - keep evidence as a file only when current work, a licence, a source, security, release or acceptance still needs it. Otherwise, Git history is enough. Never delete evidence if this is uncertain;
   - the Tech Lead and the direction group check the result before the author is asked to approve the merge.

Each batch records the number of files and words before and after, and what is left. A smaller number never justifies losing something still needed. The general rule does not approve any deletion, merge or push.

### Must not change

- Git history. Do not force-push, or rewrite or delete any commit. Deleting a file removes it only from the current version, so it stays in public history.
- Dates, evidence, verdicts or who said what. Do not combine review results or invent reasons.
- Manuscripts, site content, the PDF, published links, branches, worktrees, stashes and untracked files. T-002 covers old local work.
- Anything private. Never copy it into a list. Give the author only its path and the type of concern, and ask how to handle it. Deleting it now does not remove it from Git history.
- Work in progress. Do not edit a file that an active branch or pull request is changing until that work is merged or both owners agree. Update links only when their target is ready.

### Acceptance

- **Step 1:** every file in the batch appears once, and the count matches `git ls-files`. The direction group checks every file suggested for deletion, every unsure file and at least 20% of the others. If a sampled row is wrong, it checks them all.
- **Step 2:** everything moved can be traced to its source, and nothing replaced is written as current. Every item to move is in its new home, or has a reason for being left out. Each rule appears in one place.
- **Step 3:** the deletions match the author's list exactly, and each deleted file can still be read at its recorded commit. A check of links and anchors across the repository finds nothing newly broken. Searches of the site, scripts, tests and GitHub settings find nothing that needs a deleted path. Record the commands and output.
- `npm run check` and `npm run build:pages` pass after step 3. Run `npm run verify:export` too if the change could affect the exported site. Record anything that was not run.
- **After batch 6:** every Markdown file left in the repository is a main document or has a listed reason to stay, and no rule appears in two places. The direction group checks this before Phase 1 closes.

## Approvals

| Date | Approved | Scope and exact version | Told to (role · tool · session) |
| --- | --- | --- | --- |
| 1 December 2026 | Merge Markdown files gradually, move what still applies and clean up old files; keep only a few main documents | The overall direction. It does not approve any file deletion, push or merge | PM and Designer · Claude · direction session |

## Handoff

## Review

## Integration
