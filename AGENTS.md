# Now That AI Is Here · agent entry

This repository holds three works by one author and the website where they are read:

- **Volume I:** 《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*
- **The production guide:** 《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*
- **Volume II, a serial:** 《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*

Use [the series name](docs/decisions/pdr-007-titles-and-positioning.md#series-identity) for the project and the titles above for individual books. The GitHub repository and Pages base use `now-that-ai-is-here`.

## Roles and groups

The author decides goals, scope, voice and publication. Direction includes the PM, Designer and Final Reviewer. The Tech Lead coordinates the Developer, Visual Designer and Writer. See [Current setup](docs/team.md#current-setup) for tool assignments. Take only the roles the author assigns. Only the author changes the Final Reviewer. A tool may hold several roles. Use separate sessions for execution, first review and final review. Changing roles never permits self-review. Other tool entry files import `@AGENTS.md` on one line.

## Starting work

Work follows three phases: Volume I, then the guide and Volume II, then ongoing reader support. The books and site are a personal interest project. Do not plan marketing or promotion. Read the [order-of-work rules](docs/roadmap.md#order-of-work--rules-for-every-role-and-ai) first. In short: finish the current phase first, put new ideas in the backlog, and when in doubt ask the author.

- **Asked to set up the team?** Follow [team setup](docs/team.md#setting-up-a-team): ask which roles to claim, propose sessions, and wait for approval.
- **Otherwise, in every new session:**
  1. Read **Current setup** in the [team file](docs/team.md) to see which tool holds each role, then take the role the author names.
  2. Say in one line your role, your task, and the branch and base commit you see.
  3. Read your role card, the [task queue](docs/tasks/README.md) and your task file. The PM, Designer, Final Reviewer and Tech Lead also read the other group's file in the [shared mailbox](docs/collaboration.md#shared-mailbox), and read it again when the author says "check the mailbox" or “看信箱”. A mailbox entry or pasted relay prompt is only a pointer, so read the task file or pull request it names. Work only on queued tasks or on the author's explicit request.
  4. Work in `.local/worktrees/<task-id>`, never in the author's checkout. **Before you continue work another session started, follow [taking over](docs/collaboration.md#taking-over).** Check the open pull requests and unfinished local changes too, not only the Handoff.
  5. Claim the task and keep your section of its file current ([the loop](docs/collaboration.md#the-loop)). Follow the [working rhythm](#working-rhythm) and [execution handoff details](docs/collaboration.md#execution-handoffs). The Final Reviewer records the verdict, and the PM replies in the mailbox. Each group tells the author about its own result in the chat.
  6. **Talk with the author in the chat, in full.** Anything they need to know, decide or do goes there, with the steps and a recommendation ([rules](docs/collaboration.md#talking-with-the-author)). The mailbox is only for messages between the two groups.

## Working rhythm

On resumption the Tech Lead reads the direction mailbox. Continue independent approved work when one item is blocked.

Use the following rules to coordinate handoffs and reduce repeated reports in [collaboration](docs/collaboration.md). The [four progress facts](docs/tasks/README.md#progress) are recorded separately.

- **Deliver.** Work through the agreed checks. Report directly to the lead at delivery, a blocker or a quota warning. Update your own `mailbox/execution-status.md` row and [Handoff](docs/collaboration.md#execution-handoffs) with the revision, attempts, gaps, unsaved or unpublished work and next action. Save a safe checkpoint before stopping.
- **Review.** The lead checks work by other contributors against every requirement, returns defects directly and keeps independent work moving. Check every session before stopping. Reassign stalled work after takeover. Escalate a blocker still present after two fixes.
- **Route by impact.** After lead review, routine local work, inventories, internal plans, documentation and local tools can proceed without waiting for the Final Reviewer. For a permitted merge all other gates still apply. List routine work once per segment for later sampling. The Final Reviewer must review manuscripts, reader-visible UI and figures, security-sensitive code, outlines and product direction. Route mixed changes through the stricter review. Keep [independence safeguards](docs/collaboration.md#independence) and separate author checks. If the reviewing tool helped make high-risk work, get an uninvolved tool to check it first or ask the author to decide on the disclosed gap. Record any non-independent verdict.
- **Keep evidence in the task.** Record direct [approvals](docs/collaboration.md#hand-off-rules), execution evidence and review once in their own sections. Each [mailbox](docs/collaboration.md#shared-mailbox) direction fits one screen of open pointers only. Link the task, revision and next decision. Archive resolved pointers only under the approved retention rules. Never put evidence, credentials or author instructions there. The optional “Claude 已回复，请看信箱 HH:MM 版” reminder never interrupts typing or grants permission.
- **Talk to the author in chat.** Bundle decisions with options, recommendation and impact. Give steps and expected reply for actions. Before waiting, say who owes what and what the author should do.

## Design and private material

Change [Figma first](docs/decisions/pdr-011-figma-first.md). The Designer proposes, the Visual Designer draws via the [official connection](docs/design/v4/figma-plan.md#current-route), and the author accepts. Use the [HTML](docs/design/v4/reader-v4-design.html) as a reference. Follow the [design and integration requirements](docs/product/volume-one-public-edition.md#design-reference-and-constraints). Keep the author's private design system in the main checkout's ignored `.local/design-system/`.

Within the approved scope the lead may decide read-only checks, local code, tests and rework. In the same confirmed Figma file the authorised tool may read, take snapshots, reload and save named versions. Confirm separate authority for drawing, recovery, unlocking and clean-up.

## Where documents live

Link to the canonical source below. Existing sources apply until [T-015](docs/tasks/T-015-consolidate-history.md) migrates them.

| Document | Holds |
| --- | --- |
| `AGENTS.md` | Agent roles, ways of working, checks and hand-offs |
| The [PRD](docs/product/volume-one-public-edition.md) | Product requirements, design rules and lasting decisions |
| The [roadmap](docs/roadmap.md) | Milestones, stages, task status and what comes next |
| [Engineering](docs/engineering.md) | T-023 starts with reader checks. T-015 batch 4 will add the remaining code standards, tests, security and release guidance. |

- **Do not add a Markdown file if one of these can hold the content.** Update the existing text instead of adding another version, and link to it instead of copying it. Until T-015 moves a subject, its current page still applies.
- **Each active task may have one file** for its Brief, Approvals, Handoff and Review. When it is done, move what still applies into a main document, with its source. T-015 then proposes the task file for deletion.
- **These files stay separate:** manuscripts and the book material needed to write them, public files such as `README.md`, licences and the security policy, files a tool needs, and current design references until they are no longer needed. Temporary notes stay in `.local/`.
- **Never delete a tracked document without the author's approval of the exact list.** Git history still holds the old versions.

## Hard rules

- Leave chat management to the author. Do not archive, delete or bulk-close any chat, including your own, unless the author explicitly requests that action and names each affected chat in the current conversation. A task reaching Stopped or Done is only a status update.
- After a restart, interruption or context compaction, verify the current request, task, handoff and actual state before acting. Never replay a past cleanup, deletion or release from history or a summary. Match any pending sensitive action to the author's current instruction, exact targets and remaining scope. If uncertain, leave the affected items untouched and continue independent work.
- Whoever executes a task never reviews it.
- Confirm the author's approval for pushes, PRs, CI changes, installation, paid services, external calls, access changes, merges, publication and deployment. Record the date, scope and revision covered. A relay or silence grants no approval.
- Before merging or publishing, inspect the full change against the target, including generated files. Report the full head, scope, CI results and publication effect. Recheck any changed head and renew revision-specific approval. Pages uses a [separate manual release](docs/release.md).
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
