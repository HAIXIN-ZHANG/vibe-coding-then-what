# Tasks

The [roadmap](../roadmap.md#now) sets the order. This queue assigns work. Each named deliverable has at most one writer at a time. Record the owner, branch and scope before editing. The Tech Lead coordinates one engineering task at a time alongside writing and design.

## Progress

Use four separate facts per **revision and scope**. Mark only the facts supported by the [task record](TEMPLATE.md). A blank means no claim. Keep dependencies, holds and retirement in the action column. Older labels are historical.

| In production | First reviewed | Accepted | Released |
| --- | --- | --- | --- |
| Active owner and branch | Tech Lead checked this revision | Final Reviewer passed this revision | Verified public release ID |

Record findings and rework in Review. Show author decisions separately. A partial review applies only to that part. A merge, a green check or a trial URL alone proves no release. Follow the [review rules](../../AGENTS.md#working-rhythm).

<a id="queue--prepared-28-november-2026"></a>

## Queue

| ID | Deliverable | Owner | Recorded progress | Next action or dependency |
| --- | --- | --- | --- | --- |
| T-010 | [Two-chapter trial and V4](T-010-v4-reader.md) | Developer | Accepted · R1 source edits at `98d4e84` only | Review the trial polish separately before requesting an update to [draft #78](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/pull/78). Keep full integration private pending [platform gates](../roadmap.md#platform). |
| T-011 | [Volume I revisions](T-011-volume-one-flagship-revision.md) | Writer | First reviewed · earlier local samples only | Write the [two Chinese O1 pilots](../roadmap.md#manuscript-depth) and submit both for review. Hold renumbering, other expansion and admission. |
| T-013 | [Reader trial](../audience/reader-trial-plan.md) | PM and author | | Three to five readers on F1–F3 after T-011 and deployment. Beta 1 alone cannot complete this. |
| T-006 | [Titles and public metadata](T-006-rename-and-public-pages.md) | Developer | | Review titles separately. Revise the three assigned cover concepts for author selection. Keep the current covers in place. Preserve old URLs and the 209-page PDF. |
| T-016 | [Content foundations](T-016-content-foundations.md) | Developer | | Local non-image candidate only. T-006 before integration. Keep stale English blocked. General image admission is separate. |
| T-007 | Preface, Part 8, closing, part openers and map | Developer | | T-006 and exact source approvals before admission. Openers and map also need the reader design. |
| T-015 | [Document consolidation](T-015-consolidate-history.md) including [T-004](T-004-two-desk-structure.md) | Developer and PM | Accepted · P1 at `20a900f` only | The seven P1 documents are in [draft #79](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/pull/79). Keep subsequent changes local pending review and push approval. [Consolidate after Beta 1](../roadmap.md#document-consolidation). |
| T-002 | [Old branches and worktrees](T-002-settle-old-work.md) | Developer | | Inventory only. Preserve local work. Author decides from exact paths. |
| T-008 | Production guide | Developer and PM | | Revise the G1 outline and samples 03 and 01 locally. Keep the three-way comparison hypothetical. |
| T-009 | Measurement | Developer | | After the revised edition is public, only with author approval and an author-created account. |

### Historical references

- [T-014](T-014-figma-bridge.md) was retired by the author. Use the [official Figma connection](../design/v4/figma-plan.md#current-route). Preserve evidence without restarting the Bridge.
- [T-017](T-017-typescript-source.md) merged in [#76](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/pull/76) at `9a821b9`.
- [T-012](T-012-postgresql-example.md) was [desk-traced](../../book/revisions/zh/volume-one-standard-samples-20261126/evidence/p4-roll-call-desk-trace-20261128.md) on 28 November. No database run is claimed.
- T-001 integrated the November work. [T-003](T-003-replace-roadmap.md) replaced the roadmap on 28 November with a non-independent check. T-005 updated the product documents. See the [original queue](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/blob/f72d9a7ff0497ef2899c73c36f49c14ff857b55a/docs/tasks/README.md) for the detailed record.

## Backlog

Ideas that do not belong to the current phase are listed here, not designed or built (roadmap rule 2). Phase 3 items are already listed in the [roadmap](../roadmap.md#phase-3--promotion-and-expansion).

| Idea | Phase | Raised |
| --- | --- | --- |
| Link-preview (Open Graph) images | 3 | Designer, 28 Nov |
