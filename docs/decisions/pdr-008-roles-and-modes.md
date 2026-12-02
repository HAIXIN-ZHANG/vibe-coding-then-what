# PDR-008 · Roles as hats, bound to AI tools by mode

Status: **Accepted.** On 28 November 2026 the author asked for these roles: a PM for product and market, a Designer, a Delivery Lead for tasks and stage reviews, a Developer and a Writer for front-line work, and a set of audience-test roles. The project must work with one AI (Codex only) or two (Codex and Claude). The author asked the reviewer to fix the design where needed, and accepted the result. Decision-maker: author. Recorded: 28 November 2026 against main `9acaa05`. This record amends [PDR-006](pdr-006-two-desk-workflow.md); the parts it does not change still apply.

## Context

PDR-006 split the work into two tool desks: Claude for judgment, Codex for execution. The author now wants recognisable roles again. The earlier experience with standing role chats in one tool showed two costs: process documents grew to about 260,000 words, and same-model peer review was not independent ([PDR-006](pdr-006-two-desk-workflow.md#context)).

## Decision

**A role is a hat, not a standing chat.** Roles say what work is done and how it is accepted. A [team file](../team.md) says which AI wears each hat in the current mode. Switching between one and two AIs changes only that file.

| Role | Owns | Reviews | Card |
| --- | --- | --- | --- |
| **PM**, product and market | Direction, PRD, priorities, market and reader research, decision records | Stage acceptance: is this the right thing for readers? It does not review every task | [pm](../roles/pm.md) |
| **Designer** | Reading experience, design system, Figma | Design fidelity on reader-visible tasks | [designer](../roles/designer.md) |
| **Delivery Lead** | Task breakdown, briefs, sequencing, integration decisions | Task review: was the brief done correctly, with evidence? | [replaced by the Tech Lead](../roles/tech-lead.md) |
| **Writer** | Manuscript drafts and adaptations against a revision plan | None | [writer](../roles/writer.md) |
| **Developer** | Site, tests, tooling, migrations; Git operations after approval | None | [developer](../roles/developer.md) |
| **Audience panel** | Simulated reader runs from five persona cards | Hypotheses only, never acceptance | [audience-panel](../roles/audience-panel.md) |
| **Author** | Goals, voice, scope, publication | The voice pass, the final reader verdict with real readers, and authorising publication | — |

**Layered review, by risk.**

- Every task gets a Delivery Lead review.
- Reader-visible tasks also get a Designer check and an audience-panel run.
- Stage checkpoints add the PM's acceptance.
- Prose and publication always end with the author.

No task passes through every layer by default.

**Independence.**

- Whoever executes a task never reviews it.
- With two AIs, the reviewer and the audience panel use the model that did not produce the work.
- With one AI, review happens in a fresh session that works from the review checklist, and the record says plainly that the reviewer is the same model.

**Modes** (set in the [team file](../team.md)):

| Role | Dual: Codex + Claude | Codex only | Claude only |
| --- | --- | --- | --- |
| PM, Designer, Delivery Lead | Claude | Codex, each in its own session | Claude |
| Writer | Codex. Claude writes only revision plans and reference samples | Codex | Claude |
| Developer | Codex | Codex | Claude |
| Audience panel | The model that did not write the piece | A fresh Codex session | A fresh Claude session |

**Communication in dual mode.**

- **Claude orchestrates in one direction.** The Delivery Lead dispatches a task from the task's worktree with `/codex:rescue --background`, then collects it with `/codex:result`. It reviews the actual diff and sends fixes with `--resume`.
- **Codex does not call Claude back.** When the author opens Codex directly, it reads the [task queue](../tasks/README.md) and the task file.
- **The task file holds the record;** no chat relay is needed. Each role writes only its own section.

**Efficiency rules.**

- At most two writing streams and one engineering stream run at a time.
- Acceptance commands are written in the brief.
- Parallel tasks touch disjoint files.
- Status lives only in the queue, and decisions live only in decision records.

## Consequences

- **New documents:** [team file](../team.md), six [role cards](../roles/), the [audience personas](../audience/personas.md) and the [task template](../tasks/TEMPLATE.md). The four 26 November role guides are archived by T-004.
- **Rewritten:** `AGENTS.md`, `CLAUDE.md`, the collaboration page, the chapter workflow and the PR template. Drafts are in [T-004-drafts](../tasks/T-004-drafts/). Older references to the "Claude desk" and "Codex desk" now mean the roles that each tool holds in dual mode.
- **Shared skills:** six instead of four, adding `audience-panel` and `product-review`.
- **Evidence status:** simulated readers stay labelled as simulated. A panel report can trigger a revision but can never accept one.

## Amendment · relay hand-off and team setup (29 November 2026)

Decided by the author on 29 November 2026.

- **The author relays.** For now, hand-offs between Codex and Claude go through the author, who pastes a short relay prompt from one tool into the other ([format](../collaboration.md#relay-prompts)). The task file stays the record, and the prompt only points to it. Direct dispatch through the Codex plugin remains optional. This amends "Claude orchestrates in one direction" and "no chat relay is needed" above.
- **Team setup is a procedure.** When the author sets up or rebuilds a team, the tool asks one question: which role group it should hold, the direction-and-review group, the execution group, or all roles. It then proposes sessions with the kind of model and the reasoning effort for each, and creates them after the author approves. The answer is recorded in the [team file](../team.md), so later sessions read it and do not ask again ([procedure](../team.md#setting-up-a-team)).
- **No model names are fixed in documents.** The team file describes the kind of model and the effort for each role, because models change.
- **Two groups, no fixed tools** (author, 29 November 2026). The roles form two groups: direction and review (PM, Designer, Delivery Lead) and execution (Writer, Developer). With two AI tools, each claims one group. With one tool, it claims both. The rules name no particular AI, so Codex, Claude, Gemini or another tool can hold either group. Only the team file's **Current setup** names the tools in use. At team setup, a tool asks the author which group to claim and confirms the answer. This replaces the "Codex only" and "Claude only" modes above. `AGENTS.md` is the single instruction file for all tools. Tools that read another file name get a one-line file importing it; today that is only `CLAUDE.md`.

## Amendment · Tech Lead in the execution group (29 November 2026)

Decided by the author on 29 November 2026, so that the author relays stages instead of every small task. Where this differs from the text above, this amendment applies.

- **Groups.** Direction and acceptance holds the PM and Designer. Execution holds the Tech Lead, Developer and Writer. The Tech Lead replaces the Delivery Lead's planning, coordination and first review. The PM sets goals and acceptance criteria, and gives the final verdict.
- **Two levels of review.** The Tech Lead's first review does not replace acceptance. Work is accepted at [checkpoints](../collaboration.md#checkpoints). Some kinds of work must be accepted before they are merged. Other routine work may be merged after the first review, the author's go-ahead and green CI, and is accepted with its stage.
- **Reports** are usually two to five pages, with a first page for the author.
- **Models.** Start with a capable main model. If the author is not happy with a stage's results, use a larger model for that role in the next one. Where practical, the Tech Lead runs on a different model from the people it reviews.

## Amendment · shared mailbox (29 November 2026)

The author found the relayed messages too frequent, asked for one shared place, and agreed to this approach on 29 November 2026. This replaces "The author relays" above for everyday hand-offs. Relay prompts remain the fallback.

- **How it works.** The groups exchange short pointers in `mailbox/`, a git-ignored folder at the root of the author's main checkout. It started in `.local/handoff/`, and the author asked to move it out of `.local/`. Each group writes one file and reads the other's ([rules](../collaboration.md#shared-mailbox)). The queue, task files and pull requests stay the record. Both tools work on the same computer and in the same Git repository.
- **Fewer interruptions.** Work is sent in batches, and reviewers list all findings at once. The author is contacted only at a checkpoint, when work is blocked, or for something only the author can decide or do.
- **The author stays in the chat.** In the first trial, both mailbox files had a section for the author, and the Tech Lead put decisions and Figma steps there without raising them in the chat. The author then asked for every necessary exchange with them to be completed in the chat, and for the mailbox to hold only what the groups say to each other. Each question is asked once, by the session that will act on the answer ([rules](../collaboration.md#talking-with-the-author)).
- **Approval does not change.** Nothing written in the mailbox is the author's approval. The author gives it directly to the session that will act.
- **Alternatives.** Pasting every message was the cause of the problem. GitHub comments are public, and one tool has no command-line access to them. Scheduled checks would run without the author, but would use up the tools' allowance, so they are not set up.
- **Limits.** The mailbox sends no alerts, so the author still prompts each group. It works only while both tools can reach the same folder. It is not backed up or versioned, which is why it holds only pointers.
- **Review this** if entries are missed, if the two groups no longer share a computer, or if the author still has to pass on routine messages.

## Amendment · assign tools by role (1 December 2026)

The author agreed on 1 December 2026 to assign tools by role and to check the real repository when handing work over. The PM's detailed rules take effect once the author approves their merge. This replaces the fixed modes and group assignments above. It amends who gives the verdict in this record and [PDR-013](pdr-013-design-split.md).

- **One, two or more tools may share the roles.** The [team table](../team.md#current-setup) records each assignment. The author can assign one task to a different tool and keeps the Final Reviewer in place unless they explicitly change that role.
- **The [Final Reviewer](../team.md#final-reviewer) gives the AI team's verdict.** The PM still sets the goal and acceptance criteria. The Designer checks before the verdict, which precedes the author's acceptance. One session can perform both AI checks if it did not make or change the work. Older briefs keep their original requirements and checks and past verdicts keep their attribution.
- **Separate sessions do the work, first review and final review.** If the Final Reviewer's tool took part, the verdict is marked **not independent**. In that case, high-risk work requires another tool's check, or the author's decision if no other tool is available. See [independence](../collaboration.md#independence).
- **Takeover uses the existing records and checks the repository.** Read the roadmap, milestones, queue and task file, then check pull requests, uncommitted and unpushed work, stashes and unfinished Git operations. Preserve everything, match it to a task and confirm the earlier session has stopped. Only one session edits a task. See [taking over](../collaboration.md#taking-over).
- **Record approvals in the task file.** Ordinary approvals carry over for the same goal, scope and version. Roles changing tools need new approval for the actions listed in the [hand-off rules](../collaboration.md#hand-off-rules). Standing permission applies only to the tool that received it.
- **Alternatives considered.** Fixed modes and group assignments could not cover several tools sharing roles. Having the PM or Designer give every verdict would move final review with that role. A Handoff alone could miss unfinished work. A separate limit on work awaiting final review was considered and left out.
- **Revisit** if takeovers still miss work, two sessions edit the same task, reviews hold up work or the author wants another Final Reviewer.
