# Milestones and stop points

*PM and Designer, 1 December 2026. The author asked for both groups to check each other's design work early, and for stops in each milestone so that the direction group can check the work before it goes further. This page says **where to stop**. Task status stays in the [queue](README.md), and the details of each task stay in its brief. If a task already has more or stricter checks, they still apply.*

## How a stop point works

1. **Only that line of work stops.** Commit the work locally or export the drawing. Update the task's Handoff, then get the Tech Lead's first review. Each group updates only its own records.
2. **Ask for the check.** The Tech Lead puts the request in the [mailbox](../collaboration.md#shared-mailbox): the stop point's number, the full head or export folder, the evidence and what was not checked. They then ask the author in the chat to tell the direction group “看信箱”.
3. **Wait for the result.** The next step on that line starts only after Pass or Pass with follow-ups, and after any author step in the table. **No reply is not a pass.** Follow-ups say when they must be done. The direction group checks the evidence itself and lists everything together. After Fix and recheck, it checks the fixes and anything they affect.
4. **Other approved work continues** if it does not depend on this result. One request may cover several stop points that are ready at the same time, but none may be skipped.
5. **If the same blocking problem returns after two fixes, stop and find the cause.** It may be the reference, the plugin, the tool or the work itself. The Tech Lead and the direction group suggest one solution. Any change to the scope or style goes to the author.
6. **If the direction group is out of allowance, that line waits.** Safety checks, and checks that other work is waiting for, come first when it returns.

Passing a stop point does not approve a push, pull request, merge, publication or anything else that needs the author's approval. Work already past a stop point is not redone. It stops where it is now, and the missed check comes next.

## Stop points

| # | Stop when | The direction group checks | Before this can start |
| --- | --- | --- | --- |
| **M1 · The plugin is safe to use** | | | |
| **1.1** | T-014's candidate has passed the first review | The code's network access, file and mode checks, protection of edits, failure handling and shared resources, plus the test results | The author creates or confirms the V4 file and starts the plugin |
| **1.2** | The batch 0 list and the five [sample frame](../design/v4/figma-plan.md#early-checks) descriptions are ready for the same T-014 version. Can be checked with 1.1 | Values, names, fonts, icons, real text and approved fixes against the references | The first drawing |
| **M2 · The Figma drawings match V4** | | | |
| **2.1** | **The first sample frame** is drawn | Side-by-side pictures, text, spacing, type, colour, glass effect, layers and variables, plus the first live checks of the plugin | The other four sample frames |
| **2.2** | **All five sample frames** are drawn | The same checks, plus English, desktop, the cover, a dark theme and shared resources. T-014's final acceptance follows. **Then the author looks at the five frames** | The rest of batch 1. T-014's final acceptance must also have passed |
| **2.3** | All of batch 1 is drawn | Every frame. **Then the author looks at batch 1** | Batch 2 and the first motion board |
| **2.4** | All of batch 2 is drawn | Every frame, and whether earlier problems have come back | Batch 3 |
| **2.5** | **The first motion board** (effect 6) is drawn | The frames, trigger, timing and reduced-motion result against the motion page and reference | The other 11 motion boards |
| **2.6** | Each later batch is drawn, including the motion boards | Every frame or board | The batch after next. The next batch may be drawn while this one is checked, but only while no blocking difference is open |
| **2.7** | All 45 screens and 12 motion boards are drawn | The whole design, current shared resources and listed differences. **Then the author accepts all of V4 in Figma** | The final snapshot and T-010 |
| **M3 · The revised writing is ready** | | | |
| **3.1** | F4's figures are ready; separately, F5's figures are ready | Accuracy, text descriptions, numbers and the figure rules. F4's item D is rechecked too | More figures for that piece, its panel and its voice pass |
| **3.2** | F5's timing evidence is ready | The old and new wording against the exact PostgreSQL sources | Any change to F5's text |
| **3.3** | Once the author approves writing it, a new piece or case has its outline and opening scene | The scene, mechanism, reader's question, boundaries and voice | Its full draft |
| **3.4** | A full draft has passed the first review | The PRD content standard, sources, continuity and voice | The panel, if the brief asks for one, then the author's voice pass |
| **M4 · The site is ready for the new content** | | | |
| **4.1** | T-006 is finished and has passed the first review | Titles, links, public text and screenshots. URLs and the PDF are unchanged | The merge |
| **4.2** | T-016's approach has been written and checked against the latest `main` | How the content safety checks stay in place, the tests, and how unchanged pages will be compared | Any T-016 code |
| **4.3** | T-016 is finished and has passed the first review. Its image part may be checked separately after PR #68 is merged | Every acceptance item, above all the unchanged safety checks and public pages | The merge |
| **4.4** | Each T-007 content change is ready | The text, status labels, search, links and any English notice | The merge |
| **M5 · The V4 reader is built** | | | |
| **5.1** | The technical check of motion effects 2, 7 and 9 is ready | The evidence, risks and fallbacks | T-010 slice 3 |
| **5.2** | **The first working screen** of T-010 slices 1, 5 and 6 is ready. These are the chapter, the sheet, and the phone home page with its cover | Screenshots beside the slice's Figma snapshot, a recording of any motion, and the code's structure | The rest of that slice |
| **5.3** | Each T-010 slice is finished and has passed the first review | Every acceptance item, its Figma snapshot, motion, access and real-device gaps | The merge, and the next slice unless the brief allows overlap |
| **M6 · Old work is tidied** | | | |
| **6.1** | T-002's list is ready | Whether the list is complete and the suggestions are safe. **Then the author decides from the exact list** | Any removal |
| **6.2** | T-004 is finished and has passed the first review | The moves, links and current rules | The merge |
| **6.3** | Each of T-015's three stops is reached | As its brief says, including the author's decisions | The next T-015 step |
| **M7 · Phase 1 is ready to close** | | | |
| **7.1** | All work that must be live before the reader trial has been released | The main reader journeys on the exact live version, and the known problems. **Then the author decides whether to begin** | The reader trial |
| **7.2** | Every Phase 1 condition in the [roadmap](../roadmap.md#phase-1--volume-i-v1-the-book-settles-and-the-design-stops-changing) has its evidence | Each condition, the reader-trial record and the remaining risks. **Then the author decides whether to close the phase** | The design freeze and Phase 2 |
