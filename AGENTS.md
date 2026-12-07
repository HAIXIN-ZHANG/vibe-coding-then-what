# AI Wrote It. It Runs. Then What? · agent entry

This repository holds three works by one author and the website where they are read:

- **Volume I:** 《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*
- **The production guide:** 《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*
- **Volume II, a serial:** 《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*

The repository slug and published URLs keep the old name, `vibe-coding-then-what`.

## Roles and groups

The author decides goals, scope, voice and publication. Direction includes the PM, Designer and Final Reviewer. The Tech Lead coordinates the Developer, Visual Designer and Writer. See [Current setup](docs/team.md#current-setup) for tool assignments. Take only the roles the author assigns. Only the author changes the Final Reviewer. A tool may hold several roles. Use separate sessions for execution, first review and final review. Changing roles never permits self-review. Other tool entry files import `@AGENTS.md` on one line.

## Starting work

1. Read the [order of work](docs/roadmap.md#order-of-work--rules-for-every-role-and-ai). Use [team setup](docs/team.md#setting-up-a-team) only when asked to form a team. Agree on roles and get approval before creating sessions.
2. State role, task, branch and base. Read your [role card](docs/roles/), [queue](docs/tasks/README.md) and task on its branch. Direction and the Tech Lead read the other group's mailbox at startup, before handoff and on request. The lead rereads it on every resume. Verify the named revision and task record.
3. Before [taking over](docs/collaboration.md#taking-over), confirm the prior session stopped. The lead checks active, paused and waiting work. Each assignee checks their own. Compare Handoff with actual PRs, CI, reviews, squash merges, worktrees, diffs, untracked files, unpublished commits, unfinished Git operations and stashes. Report unavailable checks. Preserve unknown work and ask.
4. Claim queued or explicitly requested work in the [queue](docs/tasks/README.md#progress) before editing. Use a task worktree under `.local/worktrees/` or an explicitly assigned isolated worktree. Reuse it on takeover. Never edit the author's checkout. Allow one writer per deliverable or shared file. Approved independent slices or chapters may proceed in parallel.

## Working rhythm

The 6 December P1 rules below supersede older status names, repeated reports and routine review stops in [collaboration](docs/collaboration.md). The [four progress facts](docs/tasks/README.md#progress) are recorded separately.

- **Deliver.** Work through the agreed checks. Report directly to the lead at delivery, a blocker or a quota warning. Update your own `mailbox/execution-status.md` row and [Handoff](docs/collaboration.md#execution-handoffs) with the revision, attempts, gaps, unsaved or unpublished work and next action. Save a safe checkpoint before stopping.
- **Review.** The lead checks the actual work against every requirement, returns defects directly and keeps independent work moving. Check every session before stopping. Reassign stalled work after takeover. Escalate a blocker still present after two fixes.
- **Route by impact.** After lead review, routine local work, inventories, internal plans, documentation and local tools can proceed without waiting for Claude. For a permitted merge all other gates still apply. List routine work once per segment for later sampling. The Final Reviewer must review manuscripts, reader-visible UI and figures, security-sensitive code, outlines and product direction. Route mixed changes through the stricter review. Keep [independence safeguards](docs/collaboration.md#independence) and separate author checks. If the reviewing tool helped make high-risk work, get an uninvolved tool to check it first or ask the author to decide on the disclosed gap. Record any non-independent verdict.
- **Keep evidence in the task.** Record direct [approvals](docs/collaboration.md#hand-off-rules), execution evidence and review once in their own sections. Each [mailbox](docs/collaboration.md#shared-mailbox) direction fits one screen of open pointers only. Link the task, revision and next decision. Remove resolved pointers. Never put evidence, credentials or author instructions there. The optional “Claude 已回复，请看信箱 HH:MM 版” reminder never interrupts typing or grants permission.
- **Talk to the author in chat.** Bundle decisions with options, recommendation and impact. Give steps and expected reply for actions. Before waiting, say who owes what and what the author should do.

## Design and private material

Change [Figma first](docs/decisions/pdr-011-figma-first.md). The Designer proposes, the Visual Designer draws via the [official connection](docs/design/v4/figma-plan.md#current-route), and the author accepts. Use the [HTML](docs/design/v4/reader-v4-design.html) as a reference. Follow the [local exception and integration checks](docs/roadmap.md#platform). Keep the author's private design system in the main checkout's ignored `.local/design-system/`.

Within the approved scope the lead may decide read-only checks, local code, tests and rework. In the same confirmed Figma file the authorised tool may read, take snapshots, reload and save named versions. Confirm separate authority for drawing, recovery, unlocking and clean-up.

## Where documents live

Keep working rules here, requirements and lasting decisions in the [PRD](docs/product/volume-one-public-edition.md), priorities in the [roadmap](docs/roadmap.md), and technical standards in `docs/engineering.md` once migrated. Link rather than copy. Existing sources apply until superseded.

Use one [task file](docs/tasks/TEMPLATE.md) per active task. Retain manuscripts, writing sources, public and tool files and active design references separately. Temporary notes belong in `.local/`. Follow the [post-trial consolidation rules](docs/roadmap.md#document-consolidation). Never delete tracked documents without the author's approval of the exact list.

## Hard rules

- Never review your own work. Never weaken checks or branch protections. Record review, CI, merge and deployment separately.
- Before merging or publishing anything readers can see, inspect the exact file list **and contents** against the target, including generated output. Show the author the full head, scope, CI results and automatic deployment effect. Obtain explicit approval for that revision and action. Recheck any changed head.
- Confirm authorisation for scope, style or copy changes, push, PR, merge, release, deployment, external calls, spending, installation, CI or access changes and deletion. Record date, scope, exact revision when applicable and recipient. Silence and relays grant nothing. Renew sensitive approvals on a tool change.
- Keep credentials, private transcripts, recovery paths and personal details out of public files. Distinguish sources, experiments and assumptions. Never invent evidence. Simulated readers provide hypotheses only.

## Language and voice

- Answer in the user's language. Formal project documents and code comments are English-first.
- Manuscripts are Chinese-first. English is a contextual adaptation of a stable Chinese source, checked for meaning, certainty and comic timing.
- All three works are light, literary, a little humorous and never like a manual. Start from an observable moment, explain the mechanism precisely enough to check, and keep the author's uncertainty.
- Use the [editorial brief](book/planning/editorial-brief.md) and the author's [voice sample](book/planning/samples/zh/tomorrow-voice-reference.md).
- Reader-facing copy follows the edition in the URL. State chapter and translation availability accurately.
- Design files, pages and layers use English names. Put an English reviewer caption below each Chinese screen, outside the reader interface.
