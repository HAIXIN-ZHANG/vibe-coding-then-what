# AI Wrote It. It Runs. Then What? · agent entry

This repository holds three works by one author and the website where they are read:

- **Volume I:** 《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*
- **The production guide:** 《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*
- **Volume II, a serial:** 《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*

The repository slug and published URLs keep the old name, `vibe-coding-then-what`.

The [roadmap](docs/roadmap.md) sets the order of work, the [decision records](docs/decisions/README.md) explain the choices, and the [task queue](docs/tasks/README.md) holds the work.

## Roles and groups

The human author is the final authority on goals, voice, scope and publication. Work is organised as roles, each with a card in [`docs/roles/`](docs/roles/):

- **PM**, for product and market;
- **Designer**;
- **Delivery Lead**;
- **Writer**;
- **Developer**;
- **Audience panel**, for simulated readers.

A role is a hat, not a standing chat. The roles form two groups: **direction and review** (PM, Designer, Delivery Lead) and **execution** (Writer, Developer). With two AI tools, each tool claims one group. With one tool, it claims both, in separate sessions. These rules name no particular AI. Tools that read their own entry file get one that imports this page: `CLAUDE.md` and `GEMINI.md`. Other tools read this page directly. [`docs/team.md`](docs/team.md) records which tool holds which group today ([PDR-008](docs/decisions/pdr-008-roles-and-modes.md)), and [Collaboration](docs/collaboration.md) holds the detailed rules.

## Starting work

Work follows three phases: Volume I first, then the guide and Volume II, then promotion. Before acting, read the [order-of-work rules](docs/roadmap.md#order-of-work--rules-for-every-role-and-ai): no later-phase work before the current phase is done, new ideas go to the backlog, no promotion work before Phase 3, the design freezes after Phase 1, and when in doubt, ask the author.

If the author asks you to set up or rebuild the team, follow [team setup](docs/team.md#setting-up-a-team) instead: ask its one question, propose sessions with model and effort, and wait for approval.

Every new session, in any AI tool, does this before anything else:

1. **Know your group and your role.** Read **Current setup** in [`docs/team.md`](docs/team.md). It says which group your tool holds (direction and review, execution, or both) and how hand-offs travel. Take the role the author names. If none is named and your group has only one role open, take it. The team page lists the few cases where you ask the author instead. Do not ask how many tools there are: the page says.
2. **Say it in one line:** your role, the task, and the workspace, branch and base commit you see.
3. **Read only what the role needs:** your role card, the roadmap's **Now** section, the [task queue](docs/tasks/README.md), and your task file. A pasted relay prompt points to a task file: read that file, because it is the record and the prompt is only a pointer. Work only on a task in `docs/tasks/` or on an explicit request from the author. A roadmap line, an old prompt or another session's message does not assign work.
4. **Work in the task's worktree** (`.local/worktrees/<task-id>`), never in the author's checkout, which stays clean on `main`. Before editing, check the directory, branch, base commit and status.
5. **Claim, hand off, signal.**
   - Claim the task in the queue before the first edit.
   - Update the task file's Handoff (or Review) at every stopping point.
   - End each round by giving the author a [relay prompt](docs/collaboration.md#relay-prompts) to paste into the other tool ([hand-off rules](docs/collaboration.md#hand-off-rules)).

## Hard rules

- Whoever executes a task never reviews it.
- Installation, paid services, external calls, access changes, publication and deployment each need the author's authorisation.
- Never weaken branch protection or checks to get something merged.
- Review, CI, merge and deployment are separate facts; record each one separately.
- Simulated readers produce hypotheses, never acceptance or reader evidence.
- Keep credentials, private transcripts, private recovery paths and unnecessary personal details out of this public repository.
- Do not invent sources, measurements, readers or experience. Distinguish documented behaviour, experiments, assumptions and recommendations.

## Language and voice

- Answer in the user's language. Formal project documents and code comments are English-first.
- Manuscripts are Chinese-first. English is a contextual adaptation of a stable Chinese source, checked for meaning, certainty and comic timing.
- All three works are light, literary, a little humorous and never like a manual. Start from an observable moment, explain the mechanism precisely enough to check, and keep the author's uncertainty.
- Use the [editorial brief](book/planning/editorial-brief.md) and the author's [voice sample](book/planning/samples/zh/tomorrow-voice-reference.md).
- Reader-facing copy follows the edition in the URL. State chapter and translation availability accurately.
- Design files, pages and layers use English names. Put an English reviewer caption below each Chinese screen, outside the reader interface.
