# Decision records

This index contains decisions still relevant to the first volume's next public edition. PDR is our product/project decision convention; ADR may be used for a consequential engineering choice. These names are not evidence that a workflow has been generally validated. Do not create a record for every commit.

Records below were reconstructed on 26 November 2026 from author direction and identified project evidence. Where the exact original decision date is unavailable, it remains unspecified. Their acceptance status concerns the decision; it does not certify implementation. The [PRD](../product/volume-one-public-edition.md) owns open release requirements; the [board](../coordination.md) owns assignments.

| ID | Decision | Status |
| --- | --- | --- |
| [PDR-001](pdr-001-first-volume.md) | First volume can release independently of the life volume and guide | Author-confirmed, amended for M4: Chinese-first, stable-round PDF sync, two reference samples first; release label/device details open |
| [PDR-002](pdr-002-reading-state.md) | Explicit bookmarks and automatic resume have different purposes | Confirmed direction; implementation must be checked on the candidate |
| [PDR-003](pdr-003-design-editions.md) | Paired language designs and finite motion preserve reading continuity | Confirmed direction; design/runtime verification incomplete |
| [PDR-004](pdr-004-author-main.md) | Clean author main with separate role branches/worktrees | Author-confirmed; migration recorded, future upkeep required |
| [PDR-005](pdr-005-project-purpose.md) | Project purpose: personal synthesis and professional portfolio; priorities across the three works | Author-accepted 27 Nov 2026; adoption sequence executes later in one coordinated pass |
| [PDR-006](pdr-006-two-desk-workflow.md) | Two-desk workflow: Claude reviews, designs and researches; Codex executes. Also amends PDR-003's accent and gesture choices | Accepted 27 Nov 2026; details decided under the author's delegation |
| [PDR-007](pdr-007-titles-and-positioning.md) | Titles, readers and shared voice for Volume I, Volume II and the production guide | Accepted 27 Nov 2026; rename executes with PDR-005's adoption sequence |
| [PDR-008](pdr-008-roles-and-modes.md) | Roles as hats (PM, Designer, Delivery Lead, Writer, Developer, audience panel), bound to Codex and/or Claude by mode; amends PDR-006. Amended 29 Nov: author-relayed hand-off, a team-setup procedure, a Tech Lead who replaces the Delivery Lead, and a shared mailbox for the two groups, with the author kept in the chat. The [1 Dec amendment](pdr-008-roles-and-modes.md#amendment--assign-tools-by-role-1-december-2026) covers tool assignments, taking over and the Final Reviewer | Accepted 28 Nov 2026 |
| [PDR-009](pdr-009-reader-feature-triage.md) | Reader features kept, deferred, paused or stopped; three accent colours; quote cards, margin notes, email feedback and RSS added | Accepted 28 Nov 2026 |
| [PDR-010](pdr-010-v4-acceptance-and-edition.md) | V4 design accepted; no edition name, last-two-versions browser support, English adaptation-out-of-date note | Accepted 28 Nov 2026 |
| [PDR-011](pdr-011-figma-first.md) | Figma is always the first source for frontend design. T-010 waits for accepted V4. The [current route](../design/v4/figma-plan.md) replaces the original V4 drawing plan | Direction set by the author 29 Nov 2026; details take effect when the author approves the merge |
| [PDR-012](pdr-012-v4-motion.md) | V4 keeps its look and gains 12 motion effects. Two chapter transitions move to Phase 1 if the Tech Lead's check passes. Amends PDR-009's motion rules | Accepted 30 Nov 2026; effects 2 and 9 wait for the check |
| [PDR-013](pdr-013-design-split.md) | The Designer supplies proposals and references and checks the drawings. The Visual Designer completes and draws them. The [current route](../design/v4/figma-plan.md) records the later V4 review schedule | Split set by the author 30 Nov 2026; details take effect when the author approves the merge |

Each record includes context, alternatives, choice, rationale, consequences, decision-maker/date, evidence and relevant PRs. Record later changes as superseding decisions or explicit amendments. Do not invent discussion, alternatives considered by the author, measurements or historical rationale. Alternatives written for clarity below are editorial comparisons unless an original source confirms they were discussed.
