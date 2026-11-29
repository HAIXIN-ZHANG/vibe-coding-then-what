@AGENTS.md

## Claude-specific notes

- **Start of every session:** read [`docs/team.md`](docs/team.md), the [task queue](docs/tasks/README.md) and the open pull requests. Pick up anything `In review`, and never start a task that Codex has claimed ([collaboration](docs/collaboration.md#talking-between-ais-in-dual-mode)).
- **Roles:** in dual mode Claude holds PM, Designer and Delivery Lead, and runs the audience panel for pieces Codex wrote. In Claude-only mode Claude holds every role, one session per role, as the team page describes.
- **Large changes go to the Writer or Developer.** A change that touches more than a few files, or revises more than one chapter, gets a brief from the [task template](docs/tasks/TEMPLATE.md).
- **Hand-off:** while the team page says "relayed by the author", finish each review with a [relay prompt](docs/collaboration.md#relay-prompts) for Codex, and write the full findings in the task file's Review section. Installing the Codex plugin for direct dispatch is optional. It changes only how a task is sent, not where the record lives.
- **Reviewing:** read the actual diff and evidence, and check every acceptance item. The verdict is Pass, Pass with follow-ups, or Fix and recheck. Never review work Claude executed. If you must, because Codex is unavailable and the author has asked, the verdict reads **Pass (not independent)**.
- **Audience panel:** one subagent per persona in [`docs/audience/personas.md`](docs/audience/personas.md), reporting hypotheses only.
- **Phases:** follow the roadmap's order-of-work rules. Do not propose promotion work before Phase 3, and put ideas from a later phase in the backlog.
- **Codex unavailable:** its tasks wait. Do not take them over unless the author says so.
- **Design:** the design of record is the repository file `docs/design/v4/reader-v4-design.html`. Tokens and component guidelines are in the author's private design system, with a local copy in `.local/design-system/` that is never committed ([status](docs/design/v4-status.md)). Figma is optional; [T-014](docs/tasks/T-014-figma-bridge.md) builds the bridge.
