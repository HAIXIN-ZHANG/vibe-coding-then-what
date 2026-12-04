# PDR-013 · The Designer proposes and the Visual Designer draws

Status: **Split set by the author; details proposed.** On 30 November 2026 the author decided how the two groups share design work. The Designer wrote the role name, the order of checks and the other details below. They take effect when the author approves the merge. This amends the roles in [PDR-008](pdr-008-roles-and-modes.md) and who draws and checks V4 in [PDR-011](pdr-011-figma-first.md).

**V4 update, 3 December 2026.** The Visual Designer still owns drawing and the Designer still checks fidelity. Decisions 5 and 6 preserve the original Bridge trial and early V4 review schedule. The [current route and acceptance entry](../design/v4/figma-plan.md#current-route) supersedes those V4-specific instructions.

## Context

On 29 November, the direction group was going to draw V4 and test the plugin while drawing. On 30 November the author decided that both groups should work on the design, because the direction group's tool has too little token budget. The direction group supplies a proposal and references, such as HTML, images or motion. The execution group's tool then completes and draws the designs. The author also allowed another option: the direction group draws the framework, and the execution group's tool completes it.

## Decisions

1. **The Designer proposes.** The [Designer](../roles/designer.md) writes a short proposal, supplies references that can be opened, and says what must match exactly. By default, the Designer does not draw. They draw a framework only when the references are not enough.
2. **The Visual Designer completes and draws.** This is a new [role](../roles/visual-designer.md) in the execution group. Its session is separate from the Developer and Tech Lead. The Visual Designer completes the states, components and variants the proposal asks for. They do not change the style or scope.
3. **Checks run in this order.**
   1. The Visual Designer checks their own work and lists the differences.
   2. The Tech Lead checks the exports and reports against the references.
   3. The Designer checks them against the proposal.
   4. The author accepts the design in Figma.

   If the Designer drew a framework, the Tech Lead checks that framework. The Designer's own check of it does not count as independent.
4. **V4 does not need a new proposal.** Its references are the accepted [design file](../design/v4/reader-v4-design.html), the [motion page](../design/v4/motion.md) with its local reference, and the [drawing plan](../design/v4/figma-plan.md). V4 keeps its look ([PDR-012](pdr-012-v4-motion.md)).
5. **The first V4 drawing is still T-014's live check.** The Visual Designer now does it. Everything else in T-014 stays the same, including its safety rules and the author's steps. There are no separate test files.
6. **Show the author a small part first.** For a new direction, agree the proposal, then show a few finished screens before drawing the rest. For V4, draw and check one frame, then four more. Both groups check these five sample frames, then the author looks at them. Batch 1 is checked and shown next. Every check compares side-by-side pictures, and each side can question the other's references or findings with evidence ([early checks](../design/v4/figma-plan.md#early-checks); author, 1 December).

The [1 December PDR-008 amendment](pdr-008-roles-and-modes.md#amendment--assign-tools-by-role-1-december-2026) adds the Final Reviewer's verdict after the Designer's check.

## Alternatives

- **The Designer draws everything.** This was the earlier plan. It uses too much of the direction group's budget.
- **The Designer draws a framework for every screen.** V4 already has complete references, so this would repeat work. It remains an option for new screens.
- **The Developer or Tech Lead draws.** This adds no session. But a separate session draws more independently of the plugin's Developer, and the Tech Lead cannot review their own drawing.

## Consequences

- The execution group needs one more session, which the author must approve.
- Each proposal must be clear enough for another tool to draw from without seeing the direction group's chat.
- The Designer checks the drawings but did not make them.

## Review this if

The drawings keep missing the references, the checks take more effort than drawing, or the budgets change.
