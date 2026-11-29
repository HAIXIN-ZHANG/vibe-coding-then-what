# Team

Every session reads this page at startup. Its rules name no particular AI: Codex, Claude, Gemini or another tool can hold either group. Only **Current setup** names the tools in use today, and the author changes that section to change who does what.

## Current setup

- **Direction and acceptance:** Claude, in one session.
- **Execution:** Codex. Three separate local sessions were confirmed active on 29 November 2026: the Tech Lead in the team-setup session, the reused **Developer · Reading Platform**, and the reused **Writer · Work and Life**. The author approved `gpt-6.2-sol` with High effort for the Developer and Writer; the Tech Lead keeps its current session configuration. T-014 step 1 and the T-011 F4 revision have been claimed on separate branches and are in progress. The Tech Lead coordinates assignments, progress, first review and rework directly with the two execution sessions.
- **Earlier sessions:** the previous Delivery Lead and the earlier **beyond-the-frontend · Developer** and **beyond-the-frontend · Writer** sessions remain archived. The two reused sessions were restored from the archive. This setup deleted no conversations, files, branches or worktrees. Archival does not establish that all historical work has been settled; T-002 still owns that inventory. Private session identifiers stay outside the public repository.
- **Hand-off:** the author relays short [relay prompts](collaboration.md#relay-prompts) between the tools.

## Two groups

| Group | Roles | Work |
| --- | --- | --- |
| **Direction and acceptance** | PM, Designer | Explore the market and readers, set direction, priorities and designs, say what counts as done, watch progress and risk across the project, and accept results |
| **Execution** | Tech Lead, Developer, Writer | Plan how to do the work, do it, review it first, and report at each checkpoint |

- **Two tools:** each claims one group.
- **One tool:** it claims both, in separate sessions, and its acceptance reads **Pass (not independent)**.
- **Only the direction group accepts work.** The Tech Lead's first review does not replace acceptance, because it usually uses the same model family as the people doing the work.
- **Audience panel:** the simulated readers in [personas](audience/personas.md) are run by whoever did *not* do the work.

Role cards are in [`roles/`](roles/). The author owns goals, voice, scope and publication, does the voice pass on every revised piece, and writes under the pen name 缸子太子与世界.

## Setting up a team

When the author says "set up the team", "建立团队" or similar:

1. **Ask which group to claim:** "Which group should this tool claim: direction and acceptance, execution, or both?" Quote Current setup so the author can simply confirm it.
2. **Propose the sessions.** For each session, list its roles, the kind of model and the effort (see below), its first task and a one-line startup prompt. Use as few sessions as possible, but keep the Tech Lead, Developer and Writer separate from one another and from the direction group.
3. **After the author approves,** create the sessions, or hand the author the startup prompts to paste.
4. **Update Current setup** so later sessions do not ask again.

Example startup prompt: "You are the Developer in the execution group. Follow AGENTS.md → Starting work. First task: T-014."

## Choosing a model and effort

Start with a capable main model, not the largest one. **If the author is not happy with the results at the end of a stage, use a larger model for that role in the next stage.** Describe the kind of model, not a name, because models change.

| Work | Model | Effort |
| --- | --- | --- |
| PM, Designer, Tech Lead and Writer | The main general model | High |
| Developer | The main coding model | High. Medium for simple tasks such as archiving or renaming |
| Audience panel | A smaller, faster model | Medium |

**Cross-check:** where practical, run the Tech Lead on a different model from the people it reviews, above all the Developer, because different models tend to miss different things. A similar cost is enough; it need not be a larger model. This is a preference, not a requirement. Models from the same maker can still share blind spots, so it does not replace acceptance, and it does not add another reviewer.

Deleting, security and release work always uses High effort and keeps its own approval rules.

## When to ask the author

Apart from team setup, a session asks only when:

- its tool is not listed in Current setup;
- the role it is asked to take belongs to another tool's group;
- the author says something that contradicts Current setup. The session then proposes the one-line change.

It never asks which mode it is in, and never asks for approval of work that the queue and the brief already authorise.
