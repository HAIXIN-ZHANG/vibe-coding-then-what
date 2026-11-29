# Tasks

This page is the queue: the only place where task status lives. Each task has one file, `T-xxx-<slug>.md`, made from the [template](TEMPLATE.md), with three sections: **Brief**, by the PM, with the approach by the Tech Lead; **Handoff**, by the Writer or Developer, with the Tech Lead's stage report; and **Review**, with the first review and the acceptance. The rules are in [collaboration](../collaboration.md), and who holds which roles is in the [team file](../team.md).

**Status values:**

- `Ready`;
- `In progress · <role> · <branch>`, which is the claim;
- `In review`, meaning ready for acceptance;
- `Fix and recheck`;
- `Done`, with the PR number, or `Done, acceptance pending` for routine work;
- `Paused` or `Blocked`, each with its reason.

## Queue · prepared 28 November 2026

Each row shows its own status. The Tech Lead runs the execution group: one engineering task at a time, alongside the writing. **T-014 comes first** (author, 28 November). T-006 starts once T-014 has been sent for final acceptance. After T-014 is accepted and T-006 is complete, the order is T-002, T-004, then T-015, while Figma is being updated (author, 29 November). **T-010 goes first once its dependencies are met;** any clean-up stops at a safe commit and continues later. The other tasks follow their dependencies and the order below, unless the author reorders them. Before a task starts, the PM checks its goal and acceptance criteria against current `main`, and the Tech Lead adds the approach.

| ID | Task | Executes | Depends on | Status |
| --- | --- | --- | --- | --- |
| T-014 | **Figma bridge plugin.** A plugin the author starts once per session in Figma's desktop app. It then draws designs from JSON descriptions sent by a localhost-only receiver, and returns PNG exports and a measurement report. This lets the AI tools draw into the author's free Figma draft without the paid MCP write path. | Developer | — | **First in the queue.** Ready: [brief](T-014-figma-bridge.md) |
| T-001 | **Integrate the 27–28 November work.** Open a PR for branch `claude/pdr-005-project-purpose`, together with T-004 so that new and old rules are never mixed on main. It contains: PDR-005–009; the new roadmap (T-003), PRD, vision, project index and Chinese stage summary, with the archived originals; team, role cards, personas and task template; the Volume I revision plan and candidates; the guide material; the Writer standard samples and scene-led input brought in from their branches; and the widened content licence. Merge the 27 November delivery-branch roadmap note into the archive history if needed. Prose is not yet admitted to the site. | Developer | Author authorises the PR | Merged to main by PR at the author's instruction on 28 November, ahead of T-004; `AGENTS.md` carries a transition notice until T-004 lands |
| T-002 | **Settle the old branches and worktrees.** Save unfinished work on local branches that are never pushed, then give the author one list. Nothing is removed without the author's approval. | Developer | T-014 accepted | Ready after T-014: [brief](T-002-settle-old-work.md) |
| T-003 | **Replace the roadmap.** Claude supplies the new roadmap text (at most two pages). Codex archives the current file unchanged to `docs/archive/`, then repoints the 81 inbound links: current-facing documents point to the new roadmap; anchored links in historical records point to the archive with no other edits. | Delivery Lead (author instruction, 28 Nov) | T-001 | Done 28 Nov. Reviewed 28 Nov: Pass, by mechanical checks; not independent ([brief and review](T-003-replace-roadmap.md)) |
| T-004 | **Retire the old process documents.** Archive the old board, the four old role guides and the old templates. Repoint links, rename the old roles in seven current documents, and place the chapter workflow and the PR template. Simplified on 29 Nov. | Developer | — | Ready: [brief](T-004-two-desk-structure.md) |
| T-015 | **Consolidate the old project documents.** List the old handoffs, reviews and leftover historical pages. Move what still applies into the PRD and decision records, then archive the rest or delete it from an agreed list. Nothing is deleted without the author's approval of the exact list. | Developer; PM extracts, Tech Lead checks | T-014 accepted; T-006, T-002 and T-004 complete. T-010 goes first once it is ready | Blocked until its dependencies are met: [brief](T-015-consolidate-history.md) |
| T-005 | **Product documents.** PRD, vision, project index and Chinese stage summary rewritten, with the old versions archived. | PM | — | Done 28 Nov |
| T-006 | **Rename to the PDR-007 titles and refresh the public pages.** Update site titles and metadata, README and current documents (25 files), leaving the repository slug and URLs unchanged. Keep historical records and the 209-page PDF as they are. Replace the README and reader roadmap from drafts. The cover artwork with the English title is regenerated in the design track. | Developer | T-001; T-014 sent for final acceptance | Paused: T-014 takes priority; resume only after its final-acceptance handoff ([brief](T-006-rename-and-public-pages.md), [drafts](T-006-drafts/)) |
| T-007 | **Admit the Volume I candidates to the site.** Adopt the revised preface, the trimmed Part 8 chapter and the retitled closing: update manifest hashes, search, links and tests. Add part openers and the whole-book map, which need part-introduction support in the reader. | Developer | T-006; part-opener rendering needs the V4 design | Partly ready |
| T-008 | **Bring the production guide into main.** Publish public-safe copies of the guide's concept and through-narrative from the author's preservation branch, with private paths removed. The PM then writes the restructuring plan into three stages (PDR-007). | Developer migrates; PM plans | T-001 | Paused: Phase 2 work. It starts only after Phase 1 closes |
| T-009 | **Measurement.** Integrate Umami with the existing event definitions, add a privacy notice and verify the counts. | Developer | Revised edition public; author creates the Umami account | Later (author, 28 Nov) |
| T-010 | **V4 reader** (the author and works page waits for Phase 3). Eight slices, one PR each, built from the accepted [V4 design in Figma](../decisions/pdr-011-figma-first.md), reusing held V3 code where it already matches. | Developer builds; Designer and PM review | T-006 complete; T-014 final acceptance; author accepts all of V4 in Figma | Blocked: all three dependencies must be met before starting ([brief](T-010-v4-reader.md)) |
| T-011 | **Volume I flagship revision and Part 8.** The five flagship pieces and the eight Part 8 pieces, one round per piece: the Writer drafts, the Tech Lead does the first review, the PM accepts, the panel rehearses, the author does the voice pass. English adaptations wait for Phase 3. | Writer, from the PM's plans | T-007 for admission to the site only | Ready. The F4 and F5 revisions start now; the other pieces follow: [brief](T-011-volume-one-flagship-revision.md) and [per-chapter plans](../../book/planning/phase-one-chapter-plans.md). F4 and F5 r1 reviewed 28 Nov: F4 Fix and recheck, F5 Pass with follow-ups ([reviews](T-011-volume-one-flagship-revision.md#review)) |
| T-012 | **Check the Part 4 PostgreSQL example.** Desk trace of every schedule against the PostgreSQL 18 documentation, instead of a container run (author, 28 Nov). | Delivery Lead | — | Done 28 Nov: [trace](../../book/revisions/zh/volume-one-standard-samples-20261126/evidence/p4-roll-call-desk-trace-20261128.md). A container run is optional later |
| T-013 | **Phase 1 reader trial** with three to five target readers on F1–F3. | Author runs it; PM prepares and records | T-011, deployed | Planned: [plan](../audience/reader-trial-plan.md) |

## Backlog

Ideas that do not belong to the current phase are listed here, not designed or built (roadmap rule 2). Phase 3 items are already listed in the [roadmap](../roadmap.md#phase-3--promotion-and-expansion).

| Idea | Phase | Raised |
| --- | --- | --- |
| Link-preview (Open Graph) images | 3 | Designer, 28 Nov |
