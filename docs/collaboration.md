# Collaboration

How the author and the AI roles work together. Who holds which group of roles is in the [team file](team.md); what each role does is in its [card](roles/). The earlier four-role process is [archived](archive/collaboration-2026-11-27.md).

## The loop

1. **Goal.** The PM writes a task file from the [template](tasks/TEMPLATE.md): the goal, the scope and what counts as done. For design work, the Designer adds the proposal and references ([how design work runs](decisions/pdr-013-design-split.md)). The task joins the [queue](tasks/README.md).
2. **Plan and claim.** The Tech Lead adds the approach and gives the task, or part of it, to the Developer, Visual Designer or Writer. That person sets the queue status to `In progress · <role> · <branch>` before the first edit. Nobody starts work someone else has claimed.
3. **Work.** The person doing the task works on its branch and keeps the **Handoff** current at every stop: the end of a session, a quota warning or a long wait. It says what is done, the branch and head commit, the next step and what was not run. Anyone can then continue from the file alone. At the end of a round, they open or update the pull request.
4. **First review.** The Tech Lead reads the diff or draft and the evidence, and records **Sent back** or **Ready for acceptance** in the Review section.
5. **Checkpoint.** When a [checkpoint](#checkpoints) is reached, the Tech Lead sets the status to `In review`, writes the [stage report](#stage-reports), puts a request in the [mailbox](#shared-mailbox) and [tells the author in the chat](#talking-with-the-author).
6. **Acceptance.** The PM, with the Designer for anything readers see, checks the evidence itself and not only the report. The verdict in the Review section is Pass, Pass with follow-ups, or Fix and recheck. Fixes go back through the Tech Lead.
7. **Merge.** A pull request is squash-merged after a Pass, the author's go-ahead and green CI on the accepted head. The Tech Lead asks for the go-ahead in its own chat. [Routine work](#checkpoints) needs only Ready for acceptance in place of the Pass. The status then becomes `Done`, or `Done, acceptance pending` for routine work until its stage is accepted. Deployment follows the [release guide](release.md).

A small change, such as a typo or a one-line fix, needs no task file: a pull request with CI and a look at the diff is enough.

## Checkpoints

The direction group is needed at the end of every stage. Some work cannot wait that long, and **must be accepted before it is merged**:

- a trial version that decides whether to continue, such as the first T-014 loop;
- each V4 slice and any other change readers can see;
- each manuscript, before the author's voice pass;
- security, privacy, CI or release changes;
- anything that deletes work or is hard to undo.

A change to the goal, scope, design or acceptance criteria goes to the direction group **before** the work continues.

Other routine work, such as archiving documents, may be merged after the first review, the author's go-ahead and green CI. It is then listed in the next stage report and accepted there. The Tech Lead proposes where each stage ends when it plans the work. If it is unclear whether something can wait, treat it as a checkpoint.

The [milestones and stop points](tasks/stop-points.md) list where each line of work stops for a check before it goes further. They add to the checkpoints above and do not approve a merge.

## Stage reports

The Tech Lead writes the report in the task file's **Handoff**. If a stage covers several tasks, the report goes in the last one and links to the others. Most reports are two to five pages. A small checkpoint may take one or two, and there is no minimum. Logs, screenshots and diffs are linked and do not count.

1. **First page, for the author:** what was done, the conclusion, the risks, the decisions needed, and whether to involve the direction group now.
2. **The rest, for acceptance:**
   - each acceptance item with its result and evidence;
   - what the first review found and what changed;
   - what was not checked or is uncertain;
   - where the work departed from the plan, and why;
   - how many rounds of rework each task needed.

Never leave out something unchecked or uncertain to save space.

## Independence

Nobody reviews or accepts their own work. The Tech Lead reviews but does not execute. With two tools, acceptance and the audience panel come from the tool that did not do the work, including when the direction group makes a change itself. With one tool, they run in a fresh session, and the verdict reads **Pass (not independent)** until the author or another tool has looked at it. The author may also decide not to wait for another tool. The work can then be merged, and its pull request or Review says **Pass (not independent)**.

Manuscripts also get the author's voice pass, and the audience panel when the brief asks for it. Simulated readers give hypotheses, never acceptance.

## Who talks where

| Conversation | Where it happens |
| --- | --- |
| The author and a session | That session's chat, in the author's language |
| The two groups | The [shared mailbox](#shared-mailbox) |
| The Tech Lead with the Developer or Writer | Directly between their sessions |
| The formal record | The task file, or the pull request if there is no task file. Status stays in the queue |

### Talking with the author

1. **Say it in the chat, in full.** This covers anything the author needs to know, decide or do. For a decision, give the choices, a recommendation and what is waiting on it. For an action, give the exact steps and what to report back. Links are extra detail: the author should never have to open the mailbox or a task file to find out what is needed.
2. **Ask once, in one place.** The session that will act on the answer asks the question, and the other group does not repeat it:
   - the Tech Lead asks about execution, merges, and anything the author needs to do for a task. A merge request gives the review result, the exact head, the CI result and what is waiting on the merge;
   - the direction group asks about goals, scope, priorities and design, and about pushing its own branches;
   - the Developer and Writer take their questions to the Tech Lead. If the author writes to one of them directly, that session answers there.
3. **Ask everything together,** then carry on with any work that does not depend on the answers.
4. **Finish the conversation there.** Follow up in the same chat until the question is settled or the author puts it on hold. Record the outcome in the task file or pull request. If the other group needs it, add a pointer to the mailbox.
5. **End each round of work with three short points:** what changed; what the author needs to do, or "nothing"; and whether to tell the other group “看信箱”, and why. Say this only when that group has something to do.

Start a conversation with the author only at a checkpoint, when work is blocked, or for something only the author can decide or do. Keep routine progress out of the chat.

### Hand-off rules

- **The record comes first.** Each role writes only its own section. Mailbox entries, relay prompts and chat messages are not the formal record.
- **The groups hand off through the [shared mailbox](#shared-mailbox)** when both tools can reach it. Otherwise, the author pastes a relay prompt.
- **Batch the work.** Send a piece's text, figures and branch clean-up for acceptance together where possible, and group small document changes. Split them only when waiting would block other work. A reviewer lists all findings at once, and leaves non-blocking ones for the next batch.
- **Only the author's own words give approval.** Silence, a delivered message, time passing, a mailbox entry or one group reporting that "the author agreed" approves nothing. For a merge, publication, spending, deletion or anything else that needs the author's authorisation, the author tells the session that will do it.

## Shared mailbox

The mailbox is the git-ignored folder `mailbox/` at the root of the author's main checkout. From a task worktree in `.local/worktrees/<task-id>/`, it is `../../../mailbox/`. Never create another one inside a worktree. It is only for messages between the two groups.

| File | Only this group writes it |
| --- | --- |
| `to-execution.md` | Direction and acceptance |
| `to-direction.md` | Execution, through the Tech Lead |

- **Write only to the other group:** requests, results, questions, and changes it needs to know about. Do not add a section for the author, or leave a question or instructions for the author here. If an item depends on the author, first raise it in the chat. Then write only "Waiting for the author; <role> asked in chat".
- **List only open items,** in the [relay prompt](#relay-prompts) format, with the time of the update. Remove an item once its result is in the task file or pull request and the other group no longer needs it.
- **Use it only for pointers.** Never put credentials, tokens or private transcripts in the mailbox.
- **Check before acting.** Read the branch, head and record that an entry names. An entry never widens a task or its authorisation.
- **Nothing sends an alert.** Each group reads the other's file when it starts work, before it hands off, and when the author says "check the mailbox" or “看信箱”. After reading it, the session tells the author in the chat anything they need to know, decide or do, unless the other group has already asked. Scheduled checks need the author's agreement, because they use up the tool's allowance.

## Relay prompts

Use this format for mailbox entries, and for prompts the author pastes when the mailbox cannot be used. At most five lines for each item. Point to the file; never paste the content. Include the branch: the other tool may need to read the file there, because it may not be on `main` yet.

```text
Acceptance request · T-014 checkpoint 1 · Ready for acceptance
Branch <branch> · head <commit> · PR #<n>
Report: docs/tasks/T-014-figma-bridge.md#handoff
Not run: <what the brief asked for but was not run, or "none">
```

```text
Acceptance result · T-014 checkpoint 1 · Fix and recheck
Findings: docs/tasks/T-014-figma-bridge.md#review
Next: the Tech Lead assigns the fixes on the same branch, reviews them and sends a new request
```

## Workspace and main checkout

- The author's checkout stays clean on `main`.
- Each task works in `.local/worktrees/<task-id>` on its own branch.
- Unpublished drafts and private copies stay out of the public repository. A stash is never their only copy.
- `main` moves only by a reviewed merge, and never by weakening branch protection.

## Product desk check

At a phase close, or when a change affects edition switching, saved position or access to the text, the PM walks the main reading journeys on the exact revision and records Pass, Pass with follow-ups, or Fix and recheck. Real-reader sessions are recorded separately and outrank both the PM and the audience panel.

## Records

- Status lives only in the [queue](tasks/README.md). Decisions live in [decision records](decisions/README.md).
- Dated history goes to `docs/archive/`. Current pages say what is true now.
- Keep credentials, private transcripts and private paths out of the public repository ([notes policy](agent-notes-policy.md)).
