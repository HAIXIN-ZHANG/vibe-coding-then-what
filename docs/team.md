# Team

Every session reads this page at startup. Its rules name no particular AI: Codex, Claude, Gemini or another tool can hold either group. Only **Current setup** names the tools in use today, and the author changes that section to change who does what.

## Current setup

- **Direction and review:** Claude, in one session.
- **Execution:** Codex. Its sessions are not set up yet: the author deletes the old ones and asks for [team setup](#setting-up-a-team). Planned: a Developer starting with T-014, then a Writer starting with the F4 and F5 revisions in T-011.
- **Hand-off:** the author relays short [relay prompts](collaboration.md#relay-prompts) between the tools.

## Two groups

| Group | Roles | Work |
| --- | --- | --- |
| **Direction and review** | PM, Designer, Delivery Lead | Decide what to build, write briefs, plans and designs, and review every task |
| **Execution** | Writer, Developer | Write manuscripts, build the site and tooling, and write hand-offs |

- **Two tools:** each claims one group.
- **One tool:** it claims both, in separate sessions, and its reviews read **Pass (not independent)**.
- **Audience panel:** the simulated readers in [personas](audience/personas.md) are run by whoever did *not* do the work.

Role cards are in [`roles/`](roles/). The author owns goals, voice, scope and publication, does the voice pass on every revised piece, and writes under the pen name 缸子太子与世界.

## Setting up a team

When the author says "set up the team", "建立团队" or similar:

1. **Ask which group to claim:** "Which group should this tool claim: direction and review, execution, or both?" Quote Current setup so the author can simply confirm it.
2. **Propose the sessions.** For each session, list its roles, the kind of model and the effort (see below), its first task and a one-line startup prompt. Use as few sessions as possible while keeping each executor apart from its reviewer.
3. **After the author approves,** create the sessions, or hand the author the startup prompts to paste.
4. **Update Current setup** so later sessions do not ask again.

Example startup prompt: "You are the Developer in the execution group. Follow AGENTS.md → Starting work. First task: T-014."

## Choosing a model and effort

Describe the kind of model, not a name, because models change.

| Work | Model | Effort |
| --- | --- | --- |
| Direction and review | The strongest general model available | High |
| Writer | The strongest general model available, judged on Chinese prose | High |
| Developer | The strongest coding model available | High. Use the highest setting for a hard task, then go back to High |
| Audience panel | A smaller, faster model | Medium. Use High for the technical personas |

## When to ask the author

Apart from team setup, a session asks only when:

- its tool is not listed in Current setup;
- the role it is asked to take belongs to another tool's group;
- the author says something that contradicts Current setup. The session then proposes the one-line change.

It never asks which mode it is in, and never asks for approval of work that the queue and the brief already authorise.
