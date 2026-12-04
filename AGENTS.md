# AI Wrote It. It Runs. Then What? · agent entry

This repository holds three works by one author and the website where they are read:

- **Volume I:** 《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*
- **The production guide:** 《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*
- **Volume II, a serial:** 《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*

The repository slug and published URLs keep the old name, `vibe-coding-then-what`.

The [roadmap](docs/roadmap.md) sets the order of work, the [decision records](docs/decisions/README.md) explain the choices, and the [task queue](docs/tasks/README.md) holds the work.

## Roles and groups

The author is the final authority on goals, voice, scope and publication. The AI roles form two groups:

- **Direction and acceptance:** PM, Designer and Final Reviewer;
- **Execution:** Tech Lead, Developer, Visual Designer and Writer.

**Each role is assigned to an AI tool.** One, two or more tools can share the roles ([PDR-008 amendment](docs/decisions/pdr-008-roles-and-modes.md#amendment--assign-tools-by-role-1-december-2026)). These rules name no particular AI. The [team file](docs/team.md) records which tool holds each role today. The [collaboration page](docs/collaboration.md) holds the working rules, and the [role cards](docs/roles/) say what each role does. This file is the one set of instructions for every AI. A tool that reads a different file name gets a one-line file that imports this one. `CLAUDE.md` is that file for Claude Code. If another tool joins, add the same kind of file for it, for example `GEMINI.md` containing only `@AGENTS.md`.

## Starting work

Work follows three phases: Volume I, then the guide and Volume II, then promotion. Read the [order-of-work rules](docs/roadmap.md#order-of-work--rules-for-every-role-and-ai) first. In short: finish the current phase first, put new ideas in the backlog, and when in doubt ask the author.

- **Asked to set up the team?** Follow [team setup](docs/team.md#setting-up-a-team): ask which roles to claim, propose sessions, and wait for approval.
- **Otherwise, in every new session:**
  1. Read **Current setup** in the [team file](docs/team.md) to see which tool holds each role, then take the role the author names.
  2. Say in one line your role, your task, and the branch and base commit you see.
  3. Read your role card, the [task queue](docs/tasks/README.md) and your task file. The PM, Designer, Final Reviewer and Tech Lead also read the other group's file in the [shared mailbox](docs/collaboration.md#shared-mailbox), and read it again when the author says "check the mailbox" or “看信箱”. A mailbox entry or pasted relay prompt is only a pointer, so read the task file or pull request it names. Work only on queued tasks or on the author's explicit request.
  4. Work in `.local/worktrees/<task-id>`, never in the author's checkout. **Before you continue work another session started, follow [taking over](docs/collaboration.md#taking-over).** Check the open pull requests and unfinished local changes too, not only the Handoff.
  5. Claim the task and keep your section of its file current ([the loop](docs/collaboration.md#the-loop)). Follow the [working rhythm](#working-rhythm) and [execution handoff details](docs/collaboration.md#execution-handoffs). The Final Reviewer records the verdict, and the PM replies in the mailbox. Each group tells the author about its own result in the chat.
  6. **Talk with the author in the chat, in full.** Anything they need to know, decide or do goes there, with the steps and a recommendation ([rules](docs/collaboration.md#talking-with-the-author)). The mailbox is only for messages between the two groups.

## Working rhythm

The author set this on 2 December 2026, to cut stops and hand-offs that stall.

- **Report to the Tech Lead yourself.** The Developer, Visual Designer and Writer message the Tech Lead directly when a step is done, when they are blocked and before their allowance runs out. They also update their own line in the local `mailbox/execution-status.md`. A Handoff alone is not a report.
- **The Tech Lead keeps the work moving.** It waits for the result of work it assigns, reviews it, then assigns the next step. Before ending its own turn, it checks every session's status. If a session is stuck or out of allowance, it moves the work to another session. That session first checks the Handoff, the pull requests and any unfinished local changes. It never reviews its own work, and asks the author only for decisions or actions, all at once.
- **Review first, then ask the direction group.** Every request carries the Tech Lead's own verdict and evidence, and its recommendation for any open question. A claim that something was checked says how: commands, files, lines and results. A sample is never described as a full check.
- **Work in segments.** Inside a segment, each step gets the Tech Lead's first review and work continues. At the end of the segment, the Tech Lead sends the direction group one mailbox request covering all of it. The direction group may watch the mailbox, so the author does not need to relay it.
- **Decide low-risk steps yourself.** The Tech Lead does not wait for the direction group before read-only checks, diagnostics, local code changes, local tests or rework inside the agreed scope. It decides them, reviews the results and records them.
- **Low-risk Figma steps the author approved in advance** (2 December 2026): read-only checks and snapshots, reloading the same confirmed file, and saving a named version in it. These need no new approval. Drawing, deletion, clean-up, recovery and unlocking still follow the rules below.
- **Leave a note when you stop to wait.** Before ending a turn that waits for the direction group, the author or an allowance, tell the author in the chat in one line: who you are waiting for, what for, and what the author needs to do. Each time the Tech Lead resumes, it first reads the direction group's mailbox file.
- **The direction group may ping the execution chat.** After replying in the mailbox, the direction group may post one fixed line in the Tech Lead's chat, through the author's own app: “Claude 已回复，请看信箱 HH:MM 版”. It never sends anything else or approves anything there, and it never overwrites a message the author is typing.
- **Stop and wait only for:**
  - deletion, clean-up, recovery or unlocking in Figma or the repository;
  - a push, pull request, merge, publication, deployment, payment, installation, CI change or access change;
  - the author's design reviews;
  - a blocking problem still there after two fixes, or a change to scope, style or new copy.

## Design and private material

- **Figma is always the first source for frontend design** ([PDR-011](docs/decisions/pdr-011-figma-first.md)). Change a design in Figma before changing code, and build only from an accepted Figma design. T-010 waits for the author to accept all of V4 there. The Designer supplies the proposal and references, the Visual Designer draws, and the author accepts ([PDR-013](docs/decisions/pdr-013-design-split.md)). V4 is drawn from [`docs/design/v4/reader-v4-design.html`](docs/design/v4/reader-v4-design.html) ([status](docs/design/v4-status.md)), which is the backup once V4 is accepted.
- The author's design system is private. A git-ignored local copy, never committed, lives in `.local/design-system/` in the **author's main checkout**. Worktrees do not contain it: from `.local/worktrees/<task-id>/`, read it at `../../design-system/`.

## Where documents live

The author's final rule is to keep project information in a few places, and to merge old documents as the work goes on (1 December). **[T-015](docs/tasks/T-015-consolidate-history.md) moves it into four main documents:**

| Document | Holds |
| --- | --- |
| `AGENTS.md` | Agent roles, ways of working, checks and hand-offs |
| The [PRD](docs/product/volume-one-public-edition.md) | Product requirements, design rules and lasting decisions |
| The [roadmap](docs/roadmap.md) | Milestones, stages, task status and what comes next |
| `docs/engineering.md`, created in T-015 batch 4 | Code standards, tests, security and releases |

- **Do not add a Markdown file if one of these can hold the content.** Update the existing text instead of adding another version, and link to it instead of copying it. Until T-015 moves a subject, its current page still applies.
- **Each active task may have one file** for its Brief, Approvals, Handoff and Review. When it is done, move what still applies into a main document, with its source. T-015 then proposes the task file for deletion.
- **These files stay separate:** manuscripts and the book material needed to write them, public files such as `README.md`, licences and the security policy, files a tool needs, and current design references until they are no longer needed. Temporary notes stay in `.local/`.
- **Never delete a tracked document without the author's approval of the exact list.** Git history still holds the old versions.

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
