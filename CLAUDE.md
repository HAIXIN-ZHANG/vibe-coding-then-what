@AGENTS.md

## Notes for Claude

- **Your group comes from the team file.** Read **Current setup** in [`docs/team.md`](docs/team.md): it says whether Claude holds the direction-and-review group, the execution group, or both. Nothing here assumes which.
- **Start of every session:** read the team file, the [task queue](docs/tasks/README.md) and the open pull requests. In the direction-and-review group, pick up anything `In review`. Never start a task that another session has claimed ([hand-off rules](docs/collaboration.md#hand-off-rules)).
- **Hand-off:** while the team file says "relayed by the author", end each round with a [relay prompt](docs/collaboration.md#relay-prompts) and keep the full record in the task file.
- **Reviewing:** read the actual diff and evidence, and check every acceptance item. The verdict is Pass, Pass with follow-ups, or Fix and recheck. If the same model executed the work, the verdict reads **Pass (not independent)**.
- **Audience panel:** Claude can run one subagent per persona in [`docs/audience/personas.md`](docs/audience/personas.md), reporting hypotheses only.
- **Design:** the design of record is `docs/design/v4/reader-v4-design.html`. Tokens and component guidelines are in the author's private design system, with a local copy in `.local/design-system/` that is never committed ([status](docs/design/v4-status.md)). Figma is optional; [T-014](docs/tasks/T-014-figma-bridge.md) builds the bridge.
