# Team

This page is the switchboard. It says which AI tools work on the project now, which group of roles each one holds, and how work passes between them. Every session reads it at startup ([AGENTS.md](../AGENTS.md#starting-work)). The rules on this page name no particular AI. Any tool can hold either group: Codex, Claude, Gemini or another. Only **Current setup** names the tools in use today. To change who does what, the author edits that section or asks a session to edit it.

## Current setup

- **Tools: two.** The **direction-and-review group** is held by **Claude**. The **execution group** is held by **Codex**.
- **Hand-off: relayed by the author.** Each round ends with a short relay prompt, which the author pastes into the other tool ([format](collaboration.md#relay-prompts)). Neither tool calls the other directly.
- **Execution group sessions (Codex):** not set up yet. The author deletes the old sessions and asks for [team setup](#setting-up-a-team). Planned: a Developer session first, with T-014. Then a Writer session; its F4 and F5 revisions can start at once.
- **Direction-and-review group sessions (Claude):** one session holding PM, Designer and Delivery Lead.

## Role groups

| Group | Roles | Work |
| --- | --- | --- |
| **Direction and review** | PM, Designer, Delivery Lead | Decide what to build, write briefs and designs, and review every task |
| **Execution** | Writer, Developer | Draft manuscripts, build the site and tooling, and write hand-offs |

- **Two tools:** each claims one group.
- **One tool:** it claims both groups, in separate sessions.
- **The audience panel** of simulated readers P1–P5 is always run by whoever did *not* produce the work. With two tools, that is the other tool. With one tool, it is a fresh session.

Role cards: [pm](roles/pm.md), [designer](roles/designer.md), [delivery-lead](roles/delivery-lead.md), [writer](roles/writer.md), [developer](roles/developer.md), [audience-panel](roles/audience-panel.md). The direction-and-review group writes revision plans and reference samples, but not full manuscripts; manuscripts belong to the Writer. The author owns goals, voice, scope and publication, and does the voice pass on every revised piece. The author writes under the pen name 缸子太子与世界.

## Setting up a team

Use this when the author asks a tool to set up or rebuild its team, for example "set up the team" or "建立团队". It runs once per setup, not at every session start.

1. **Ask which group to claim.** "Which group should this tool claim: direction and review, execution, or both?" Quote what **Current setup** says, so the author can simply confirm it. Do not ask about individual roles: claiming a group means taking all of its roles.
2. **Propose the sessions.** Give a table. For each session, list its roles, the kind of model and the reasoning effort (see below), its first task from the queue, and the one-line startup prompt it will receive. Keep to the fewest sessions that still keep each executor apart from its reviewer.
3. **Wait for the author's approval.** The author may change any row.
4. **Create the sessions.** If the tool cannot create sessions itself, give the author each startup prompt, ready to paste.
5. **Record the result in Current setup:** which tool holds which group, the hand-off method and the session list. Later sessions read it and do not ask again.

A startup prompt names the role and points to files. It does not repeat the rules. For example: "You are the Developer in the execution group. Follow AGENTS.md → Starting work. Your first task is T-014."

## Sessions

A role is a hat. A session is one conversation wearing one or more hats.

- **One task per session at a time.** A session claims its task in the [queue](tasks/README.md) before the first edit.
- **Executor and reviewer are always different sessions.** With two tools they are different tools. With one tool the review is recorded as **Pass (not independent)** until the author or another tool reviews it ([rules](collaboration.md#hand-off-rules)).
- **With one tool:** open one session for the direction-and-review group, one for the Writer and one for the Developer, and a fresh session for each review or audience-panel run. A tool that supports subagents may run the panel personas as subagents.
- **Several sessions of the same tool** work like separate people. Each claims its own task, and parallel tasks touch different files.

## Choosing a model and effort

Use the tool's current models, not names fixed here, because models change.

| Work | Model | Reasoning effort |
| --- | --- | --- |
| Direction and review: reviews, briefs, design | The strongest general model available | High |
| Writer: manuscripts | The strongest general model available, judged on Chinese prose | High |
| Developer: site and tooling | The strongest coding model available | High. Use the highest setting for a hard slice, then return to High |
| Audience panel: simulated readers | A smaller, faster model | Medium. Use High for the technical personas (P3, P4) |

If a cheaper model's output needs a second review round, switch back to the stronger one: the rework costs more than the saving.

## When to ask the author

A session does not ask how many tools there are or which group it holds: **Current setup** says. Apart from [team setup](#setting-up-a-team), it asks the author only in these cases:

- its tool is not listed in Current setup;
- the role it is asked to take belongs to the other group's tool;
- the author's message contradicts Current setup, for example "only one AI today". In that case it proposes the one-line change and waits for the author's yes;
- no role was given and its group has more than one.

It does not ask in any other case. It also does not ask the author to confirm work that the queue and the brief already authorise.
