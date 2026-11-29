# Team

This page is the switchboard. It says which AI tools are working on the project now, which role each one holds, and how work passes between them. Every session reads it at startup ([AGENTS.md](../AGENTS.md#starting-work)). To change how the project runs, the author changes this page or asks a session to change it. Nothing else needs editing.

## Current setup

- **Mode: dual**, Codex and Claude.
- **Hand-off: relayed by the author.** Each round ends with a short relay prompt, which the author pastes into the other tool ([format](collaboration.md#relay-prompts)). Neither tool calls the other directly.
- **Codex sessions:** not set up yet. The old Codex sessions are to be deleted. When Codex has quota, the author asks it to set up the team ([procedure](#setting-up-a-team)). Planned: a Developer session first, with T-014; a Writer session when T-007 is integrated, or earlier if the author asks; and an audience-panel session only when Claude's own work needs simulated readers.
- **Claude sessions now:** one session that holds PM, Designer and Delivery Lead.

## Role groups

The roles fall into two groups, so a team can be split cleanly between two tools:

| Group | Roles | Work |
| --- | --- | --- |
| **Direction and review** | PM, Designer, Delivery Lead | Decide what to build, write briefs and designs, and review every task |
| **Execution** | Writer, Developer | Draft manuscripts, build the site and tooling, and write hand-offs |
| **Audience panel** | Simulated readers P1–P5 | Read work produced by the *other* group's tool and report hypotheses |

With two tools, one takes each group. With one tool, it takes both groups, in separate sessions.

## Setting up a team

Use this when the author asks a tool to set up or rebuild its team. Examples: "set up the team", "建立团队", or after deleting old sessions. It runs once per setup, not at every session start.

1. **Ask one question.** "In this tool, should I set up all roles, the direction-and-review group, the execution group, or specific roles?" Mention what this page currently says, so the author can simply confirm it.
2. **Propose the sessions.** Give a table with, for each session, its roles, the kind of model and the reasoning effort (see below), its first task from the queue, and the one-line startup prompt it will receive. Keep to the fewest sessions that keep executor and reviewer apart.
3. **Wait for the author's approval.** The author may change any row.
4. **Create the sessions,** or, if the tool cannot create sessions itself, give the author each startup prompt ready to paste.
5. **Record the result here.** Update the mode, the hand-off method and the session list in **Current setup**, in the same change as any queue claim. Later sessions read this page and do not ask again.

A startup prompt names the role and points to files. It does not repeat the rules. For example: "You are the Developer (Codex). Follow AGENTS.md → Starting work. Your first task is T-014."

## Roles by mode

| Role | Dual: Codex + Claude | Codex only | Claude only |
| --- | --- | --- | --- |
| PM, Designer, Delivery Lead | Claude | Codex | Claude |
| Writer | Codex. Claude writes only revision plans and reference samples | Codex | Claude |
| Developer | Codex | Codex | Claude |
| Audience panel | The tool that did not write the piece | Codex, in a fresh session | Claude, in a fresh session |

Role cards: [pm](roles/pm.md), [designer](roles/designer.md), [delivery-lead](roles/delivery-lead.md), [writer](roles/writer.md), [developer](roles/developer.md), [audience-panel](roles/audience-panel.md). The author owns goals, voice, scope and publication, and does the voice pass on every revised piece. The author writes under the pen name 缸子太子与世界.

## Sessions

A role is a hat. A session is one conversation wearing one or more hats.

- **One task per session at a time.** A session claims its task in the [queue](tasks/README.md) before the first edit.
- **The executor and the reviewer are always different sessions.** In dual mode they are different tools. With one tool they are different sessions, and the review is recorded as **Pass (not independent)** until the author or the other tool reviews it ([rules](collaboration.md#talking-between-ais-in-dual-mode)).
- **Single-tool modes:**
  - Open one session for Delivery Lead, PM and Designer together.
  - Open one for the Writer and one for the Developer.
  - Open a fresh session for any review or audience-panel run.
  - Claude may use subagents for audience-panel personas. Codex uses a separate chat.
- **Several sessions of the same tool** work like separate people. Each claims its own task, and parallel tasks touch different files.

## Choosing a model and effort

Use the tool's current models, not names fixed here, because models change.

| Work | Model | Reasoning effort |
| --- | --- | --- |
| Delivery Lead, PM and Designer: reviews, briefs, design | The strongest general model available | High |
| Writer: manuscripts | The strongest general model available, judged on Chinese prose | High |
| Developer: site and tooling | The strongest coding model available | High. Use the highest setting for a hard slice, then return to High |
| Audience panel: simulated readers | A smaller, faster model | Medium. Use High for the technical personas (P3, P4) |

If a cheaper model's output needs a second review round, switch back to the stronger one: the rework costs more than the saving.

## When to ask the author

A session does not ask which mode it is in. It reads this page. Apart from [team setup](#setting-up-a-team), it asks the author only in these cases:

- the role it is asked to take is not held by its tool in the current mode;
- the author's message contradicts this page, for example "Claude is unavailable today" while the mode says dual. In that case it proposes the one-line change to this page and waits for the author's yes;
- no role was given and more than one is possible for its tool.

It does not ask in any other case. It also does not ask the author to confirm work that the queue and the brief already authorise.
