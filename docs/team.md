# Team

Every session reads this page at startup. Its rules name no particular AI: Codex, Claude, Gemini or another tool can hold any role. Only **Current setup** names the tools in use today. Changing who does what means changing that table.

## Current setup

| Role | Tool today | Session |
| --- | --- | --- |
| PM, Designer | Claude | One session |
| Final Reviewer | Claude | May share the PM and Designer session, but not for work that session made or changed |
| Tech Lead | Codex | 核舟 · Tech Lead |
| Developer | Codex | Developer · Reading Platform |
| Visual Designer | Codex | Visual Designer · V4 |
| Writer | Codex | Writer · Work and Life |

- **Final review:** the author expects Claude to stay the Final Reviewer when other roles change (1 December). Only the author can change this.
- **Settings:** the author approved `gpt-6.2-sol` with High effort for the Developer, Visual Designer and Writer. Runtime settings have not been verified.
- **Coordination:** the Tech Lead works directly with the execution sessions on assignments, progress, first review and rework. Assignments and task status live only in the [queue](tasks/README.md).
- **Author:** each session talks with the author in its own chat ([rules](collaboration.md#talking-with-the-author)).
- **Between the groups:** the [shared mailbox](collaboration.md#shared-mailbox). The groups handle routine handoffs directly. A [relay prompt](collaboration.md#relay-prompts) is the fallback if the mailbox cannot be used.

## Roles and tools

The roles stay the same when the tools change. The two groups only show how the roles work together and who writes each [mailbox](collaboration.md#shared-mailbox) file. They do not decide which tool holds a role.

| Group | Roles | Work |
| --- | --- | --- |
| **Direction and acceptance** | PM, Designer, Final Reviewer | Explore the market and readers, set direction, priorities and design proposals, say what counts as done, watch progress and risk across the project, and accept results |
| **Execution** | Tech Lead, Developer, Visual Designer, Writer | Plan how to do the work, do it (including drawing the designs), review it first, and report at each checkpoint |

- **One, two or more tools can share the roles.** One tool can hold several roles.
- **Use separate sessions** for doing the work, the first review and the final review. A session never reviews work it made or changed, even in a new role. One session may be PM, Designer and Final Reviewer, as long as it did not make or change the work. Writing the brief or supplying references does not count as making the work. Drawing a framework or editing the work does.
- **One session edits a task at a time,** whichever tools are in use. Several tasks can run at once if the queue allows it and their files do not overlap.
- **Only the Final Reviewer accepts work for the AI team.** The Tech Lead's first review does not replace this, and neither replaces the author's own decisions. [Independence](collaboration.md#independence) says what to do when the Final Reviewer's tool took part.
- **Keep one writer per piece.** Where possible, one tool writes a whole manuscript piece, and a change of tool waits for the next one. If it must change partway, continue the draft instead of rewriting it, and check that the voice stays consistent.
- **Audience panel:** the simulated readers in [personas](audience/personas.md) are run by a tool that did not do the work, where possible. Otherwise, use a new session and say so.

Role cards are in [`roles/`](roles/), with the [Final Reviewer](#final-reviewer) below. The author owns goals, voice, scope and publication, does the voice pass on every revised piece, and writes under the pen name 缸子太子与世界.

### Final Reviewer

The Final Reviewer owns the AI team's acceptance verdict. The author keeps their own acceptance, voice pass and merge decisions.

- Start after **Ready for acceptance**, in a session that did not make or change the work. Use the [Handoff](tasks/TEMPLATE.md#handoff) and Git history to identify every tool that took part. If unclear, treat your tool as having taken part and apply the [independence rules](collaboration.md#independence).
- On the exact version under review, compare each requirement with the actual diff, draft, design and evidence. Check completion of the required Designer check, audience panel, CI and any second-tool check. Recheck a new head.
- Record **Pass**, **Pass with follow-ups**, or **Fix and recheck** in the Review, with the exact version, evidence, independence and anything untested or uncertain. Add **not independent** to either Pass when required. Report all findings together with their location, expected result and whether each blocks. The PM sends the verdict on.
- Prioritise high-risk work and work others are waiting for if time or allowance is limited. If blocked, record what was tried, where it failed, the evidence and what is needed. Continue to the agreed checkpoint and run the checks relevant to the task.
- Send changes back through the Tech Lead. Refer questions about goals, scope, design or acceptance criteria to the PM or Designer.

### Changing who holds a role

The author can simply say, for example, "Codex does most of the work now" (“现在 Codex 主力”), "Claude takes over the Developer role" or "Claude does this one task".

1. **List the roles or tasks that change.** The author's words are enough if they name them. If they only say which tool does most of the work, the session suggests the role changes once and waits for a yes. The Final Reviewer changes only if the author names that role.
2. **Follow [taking over](collaboration.md#taking-over)** before changing any file. If a whole role moves, check every active task for that role first. A change starts no new task.
3. **Record it.** The new session updates the table above when a role changes. Until that edit is merged, the active task's Handoff and the mailbox say who holds the role. For a single task, only its Handoff says who holds it, and the table stays the same.
4. **Tell the author** which roles changed, what was found and what comes next. They do not need to name a mode.

## Setting up a team

When the author says "set up the team", "建立团队" or similar:

1. **Ask which roles to claim:** "Which roles should this tool hold?" Quote Current setup so the author can simply confirm it.
2. **Propose the sessions.** For each session, list its roles, the kind of model and the effort (see below), its first task and a one-line startup prompt. Use as few sessions as possible, but keep the Tech Lead, Developer, Visual Designer and Writer separate from one another and from the direction roles, as [roles and tools](#roles-and-tools) says.
3. **After the author approves,** create the sessions, or hand the author the startup prompts to paste.
4. **Update Current setup** so later sessions do not ask again.

Example startup prompt: "You are the Developer. Follow AGENTS.md → Starting work. First task: T-014."

## Choosing a model and effort

Start with a capable main model, not the largest one. **If the author is not happy with the results at the end of a stage, use a larger model for that role in the next stage.** Describe the kind of model, not a name, because models change.

| Work | Model | Effort |
| --- | --- | --- |
| PM, Designer, Final Reviewer, Visual Designer, Tech Lead and Writer | The main general model | High |
| Developer | The main coding model | High. Medium for simple tasks such as archiving or renaming |
| Audience panel | A smaller, faster model | Medium |

**Cross-check:** where practical, run the Tech Lead on a different model from the people it reviews, above all the Developer, because different models tend to miss different things. A similar cost is enough; it need not be a larger model. This is a preference, not a requirement. Models from the same maker can still share blind spots, so it does not replace acceptance, and it does not add another reviewer.

Deleting, security and release work always uses High effort and keeps its own approval rules.

## When to ask the author

Apart from team setup, a session asks only when:

- its tool is not listed in Current setup;
- another session may still be working on a role or task it is asked to take over;
- the author has not made clear which roles or tasks should change;
- it finds unfinished work it cannot match to a task or safely continue.

It never asks which mode it is in, and never asks for approval of work that the queue and the brief already authorise.
