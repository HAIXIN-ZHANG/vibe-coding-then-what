# Collaboration

How the author and the AI roles work together. Which tool holds each role is in the [team file](team.md); what each role does is in its [card](roles/). The earlier four-role process is [archived](archive/collaboration-2026-11-27.md).

## The loop

1. **Goal.** The PM writes a task file from the [template](tasks/TEMPLATE.md): the goal, the scope and what counts as done. For design work, the Designer adds the proposal and references ([how design work runs](decisions/pdr-013-design-split.md)). The task joins the [queue](tasks/README.md).
2. **Plan and claim.** The Tech Lead adds the approach and gives the task, or part of it, to the Developer, Visual Designer or Writer. That person sets the queue status to `In progress · <role> · <branch>` before the first edit. Nobody starts work someone else has claimed.
3. **Work.** The person doing the task works on its branch and keeps the **Handoff** current at every stop: the end of a session, a quota warning or a long wait. It follows the [template](tasks/TEMPLATE.md), including any uncommitted or unpushed work. Whoever continues follows [taking over](#taking-over), because a Handoff can be out of date. Use the [execution handoff details](#execution-handoffs). At the end of a round, open or update the pull request after authorisation.
4. **First review.** The Tech Lead records **Sent back** or **Ready for acceptance** in the Review with [first-review evidence](#stage-reports).
5. **Checkpoint.** When sending a segment or an earlier required [checkpoint](#checkpoints) for acceptance, the Tech Lead sets the status to `In review` and links the [stage report](#stage-reports) in the [mailbox](#shared-mailbox). Raise anything requiring the author in [their chat](#talking-with-the-author).
6. **Acceptance.** The Final Reviewer checks the work and its evidence against the PM's brief. For anything readers see, the Designer first checks it against the design; one session may do both. The verdict in the Review section is Pass, Pass with follow-ups, or Fix and recheck. Fixes go back through the Tech Lead.
7. **Merge.** A pull request is squash-merged after a Pass, the author's go-ahead and green CI on the accepted head. The Tech Lead asks for the go-ahead in its own chat. [Routine work](#checkpoints) needs only Ready for acceptance in place of the Pass. The status then becomes `Done`, or `Done, acceptance pending` for routine work until its stage is accepted. Deployment follows the [release guide](release.md).

A small change, such as a typo or a one-line fix, needs no task file: a pull request with CI and a look at the diff is enough.

## Checkpoints

The Tech Lead proposes segment boundaries in the task approach. Follow the [working rhythm](../AGENTS.md#working-rhythm) and the [Phase 1 milestone gates](roadmap.md#phase-1-milestones). If acceptance finds a problem, correct and recheck the affected step.

Figma deletion, cleanup, recovery and unlocking require direction review of the exact list and code before the author's approval. Preserve explicit dependencies in the brief, including acceptance before the author's manuscript voice pass and the required checks for trial versions and changes to the reader, security, privacy, CI, release or destructive actions. Routine work may be merged with first review, the author's go-ahead and green CI, then accepted with its segment.

## Stage reports

The Tech Lead writes the report in the task file's **Handoff**. If a stage covers several tasks, the report goes in the last one and links to the others. Most reports are two to five pages. A small checkpoint may take one or two, and there is no minimum. Logs, screenshots and diffs are linked and do not count.

1. **First page, for the author:** what was done, the conclusion, the risks, the decisions needed, and whether to involve the direction group now.
2. **The rest, for acceptance:**
   - each acceptance item with its result and evidence;
   - what the first review found, what changed, and the **Ready for acceptance** or **Sent back** conclusion against the exact head;
   - the relevant commit or artifact hashes and the check record required by the [working rhythm](../AGENTS.md#working-rhythm);
   - what was not checked or is uncertain;
   - where the work departed from the plan, and why;
   - how many rounds of rework each task needed.

List everything unchecked or uncertain. Resolve technical issues within Execution. If something needs a direction decision, include your assessment, supporting evidence and recommendation in the stage report.

## Independence

Nobody reviews or accepts their own work, even after changing role. The Tech Lead reviews but does not execute.

- **What counts as independent.** A tool took part if any of its sessions made or changed any part of the work. A brief, references or a review alone do not count. If the Final Reviewer's tool took no part, its Pass is independent. If it took part, a session that did not make or change the work does the final review. Its verdict reads **Pass (not independent)**, even if another tool also checked the work. The Review names that tool and what it checked.
- **High-risk work.** This covers security, privacy, data, CI, releases, deletion and anything hard to undo. If the Final Reviewer's tool took part, a tool that took no part checks the work before the final review. If no such tool is available, tell the author the risks and what was not checked. Only the author can decide whether to wait or continue, and the Review records that. This never skips the final review or the author's other approvals.
- **No final reviewer available.** Other approved work continues. Work that must be accepted first is not merged, and nothing that depends on it starts unless the author agrees. When the reviewer returns, high-risk work and work that others are waiting for come first.
- **Older briefs.** Where a current or older brief says that the PM, or the PM and Designer, accept the work, the Final Reviewer now gives the verdict. The PM's goal, the Designer's checks and the author's approvals all still apply. Past verdicts do not change.

Manuscripts also get the author's voice pass, and the audience panel when the brief asks for it. Simulated readers give hypotheses, never acceptance.

## Who talks where

| Conversation | Where it happens |
| --- | --- |
| The author and a session | That session's chat, in the author's language |
| The two groups | The [shared mailbox](#shared-mailbox) |
| The Tech Lead with the Developer, Visual Designer or Writer | [Execution handoffs](#execution-handoffs) between sessions |
| The formal record | The task file, or the pull request if there is no task file. Status stays in the queue |

### Talking with the author

1. **Say it in the chat, in full.** This covers anything the author needs to know, decide or do. For a decision, give the choices, a recommendation and what is waiting on it. For an action, give the exact steps and what to report back. Links are extra detail: the author should never have to open the mailbox or a task file to find out what is needed.
2. **Ask once, in one place.** The session that will act on the answer asks the question, and the other group does not repeat it:
   - the Tech Lead asks about execution, merges, and anything the author needs to do for a task. A merge request gives the review result, the exact head, the CI result and what is waiting on the merge;
   - the direction group asks about goals, scope, priorities and design, and about pushing its own branches;
   - the Developer, Visual Designer and Writer take their questions to the Tech Lead. If the author writes to one of them directly, that session answers there.
3. **Ask everything together,** then carry on with any work that does not depend on the answers.
4. **Finish the conversation there.** Follow up in the same chat until the question is settled or the author puts it on hold. Record the outcome in the task file or pull request. If the other group needs it, add a pointer to the mailbox.
5. **End each round of work with three short points:** what changed; what the author needs to do, or "nothing"; and any dependency the author needs to know about.

Contact the author when a decision or action is required. Follow the [working rhythm](../AGENTS.md#working-rhythm) when ending a turn to wait. Keep routine progress between the sessions.

### Hand-off rules

- **The record comes first.** Each role writes only its own section. Mailbox entries, relay prompts and chat messages are not the formal record.
- **The groups hand off through the [shared mailbox](#shared-mailbox)** when both tools can reach it. Otherwise, the author pastes a relay prompt.
- **Batch the work.** Send a piece's text, figures and branch clean-up for acceptance together where possible, and group small document changes. Split them only when waiting would block other work. A reviewer lists all findings at once, and leaves non-blocking ones for the next batch.
- **Only the author's own words give approval.** Silence, a delivered message, time passing, a mailbox entry or one group reporting that "the author agreed" approves nothing. For a merge, publication, spending, deletion or anything else that needs the author's authorisation, the author tells the session that will do it.
- **Record approvals.** Right away, the session the author told writes the approval in the task file's **Approvals** section: what was approved, its scope, the exact version if there is one, the date and the session. Record only what the author said to that session. A copy of someone else's report is not an approval.
- **When the tool changes,** a recorded approval for ordinary task work still applies if its goal, scope and version have not changed. **Never reuse an approval for a push, pull request, merge, publication, deployment, spending, installation, external call, CI change, access change or deletion.** Ask the author again, even if the record names the same head. A standing permission covers only the tool it was given to. If a record is missing or unclear, ask.

## Execution handoffs

- **Direct messages.** Confirm that workers can reach the Tech Lead from their session. Where direct messages are unavailable, update the status pointer and task record, and have the Tech Lead check them for updates.
- **Ending a round.** In the status check, compare each worker’s latest Handoff, full head and status. If you must end the round while waiting, record who and what you are waiting for and when you expect it in the status file and the chat.
- **Use the shared status pointer.** In the author's main checkout, `mailbox/execution-status.md` is a git-ignored file for Execution only. Each worker edits only their own row. Record role, task, state (`Working`, `Done`, `Blocked` or `Stopped`), full head, next step and update time. The task file or PR remains the formal record.
- **Stalled work.** Use the [taking-over](#taking-over) procedure to confirm the previous session has stopped and preserve its work. If nobody can continue, tell the author once, with the impact and recommendation.

## Taking over

Use these steps whenever a new session, tool or role continues existing work. **The Handoff is where to start, but it may be out of date. Check it against the pull requests and the real files before changing anything.**

1. **Check that the earlier session has stopped.** The Handoff or the author must say so. A quiet session, an old date or a used-up allowance does not prove it. Until this is clear, only read. **Two sessions never edit the same task.**
2. **Read what was planned.** Read the [roadmap](roadmap.md) for the phase, milestone and order of work. Read the [queue](tasks/README.md) for status, and the task's Brief, Approvals, Handoff and Review. If your role uses the [mailbox](#shared-mailbox), read that too. Also check these records on the task's branch, because they may not be on `main` yet.
3. **Check the pull requests.** Fetch first.
   - For each related open pull request, read its description, full diff, exact head, draft state, reviews, unresolved comments and CI. Check whether it conflicts with `main`, and whether its review and CI are for that head.
   - Also look for related branches without a pull request, and for pull requests closed without being merged.
   - This repository squash-merges. **A branch that Git lists as unmerged may already be finished.** Compare its head with the merged pull request's head before calling it unfinished. If they differ, compare the content too.
   - If pull requests or CI cannot be checked, say so. Do not guess.
4. **Check for unfinished local work.** Look in the author's checkout and every related worktree. Run `git worktree list`. In each one, check:
   - `git status`, and the full staged and unstaged changes;
   - untracked files, and any ignored task files the Handoff names;
   - commits that are not on GitHub, including on branches with no upstream (`git log <branch> --not --remotes`, after fetching). Some may already be in a squash-merged pull request, so check step 3;
   - a merge, rebase, cherry-pick or revert that has not finished;
   - `git stash list`. Read any related stash without applying it.

   If a listed worktree's folder is missing, record it, but do not prune or repair it. Its commits may still be on a branch. Any changes that were not committed cannot be checked from here, so do not say there were none.

   Never open, print or copy credentials, tokens or private transcripts. Work on another computer cannot be seen here. If the records mention any, ask the author.
5. **Match everything to a task.** Make one short list: finished, half-finished, waiting for review, waiting for the author, and no clear owner. Old leftovers covered by [T-002](tasks/T-002-settle-old-work.md) stay with T-002. Give the branch or worktree, head and pull request for each. Git and GitHub show what exists, but not what was intended, approved or tested. If they and the Handoff disagree, record the difference. An old test result counts only for the exact version it ran on. Run the checks again for anything else.
6. **Keep the work, then continue.**
   - Work with no clear owner stays as it is until the author decides. Never reset, clean, restore, discard, stash, overwrite or delete it, and never redo it just because its purpose is unclear. Never abort, finish or skip an unfinished Git operation without the author's decision.
   - If the earlier session has stopped and the changes clearly belong to this task, use its existing branch and worktree. Keep the branch name, even if it names another tool. Never open a second worktree or rewrite the branch. In the author's checkout, change nothing: report what is there and ask.
   - Before adding anything, read the received changes and check them for private material. If they are safe to commit, commit exactly those changes locally, as a separate commit marked as received. This shows who made what, and does not mean they work. If they are not safe to commit, leave them and ask.
   - Continue an existing pull request instead of opening another. Before pushing to it or changing it, get the approval described above. Keep its earlier reviews, but do not treat them as covering new commits.
7. **Record the takeover before adding new work.** In the Handoff, write who had the task, who has it now, the date, and the exact starting head. Include what you received from each place above, what you could not check and the next step. If the task has no file, record this in the pull request when you are allowed to change it; until then, put it in your report to the author. The Tech Lead updates the queue. Tell the author in the chat what is half-finished, what comes next and what they need to decide. Then continue with approved work that is not waiting for an answer.

If a whole role moves, do steps 2 to 5 for **all its active, paused and waiting tasks**. Also check every open pull request, and every worktree with uncommitted, unpushed or interrupted work. Finding something does not give permission to work on it. Continue only queued work or what the author asks for, and list the rest.

**Stopping on purpose?** Stop at a safe point. Commit what is safe, without pushing unless that is allowed. Update the Handoff, list anything that could not be committed, and set its state to `Stopped`. Do this early when an allowance is running low. If a session ends without doing this, the next one starts from the steps above and asks the author if it cannot confirm that work has stopped.

## Shared mailbox

The mailbox is the git-ignored folder `mailbox/` at the root of the author's main checkout. From a task worktree in `.local/worktrees/<task-id>/`, it is `../../../mailbox/`. Never create another one inside a worktree. The two handoff files below are only for messages between the groups. Execution has a [separate local status pointer](#execution-handoffs). When a tool changes, **the PM writes for the direction group, and the Tech Lead writes for the execution group.** If both roles are on the same tool, they still use the mailbox between sessions.

| File | Only this group writes it |
| --- | --- |
| `to-execution.md` | Direction and acceptance, through the PM |
| `to-direction.md` | Execution, through the Tech Lead |

- **Write only to the other group:** requests, results, questions, and changes it needs to know about. Do not add a section for the author, or leave a question or instructions for the author here. If an item depends on the author, first raise it in the chat. Then write only "Waiting for the author; <role> asked in chat".
- **List only open items,** in the [relay prompt](#relay-prompts) format, with the time of the update. Remove an item once its result is in the task file or pull request and the other group no longer needs it.
- **Use it only for pointers.** Never put credentials, tokens or private transcripts in the mailbox.
- **Check before acting.** Read the branch, head and record that an entry names. An entry never widens a task or its authorisation.
- **Read updates directly.** Check the other group's file when starting work, before handing off or when the author asks. Follow the [working rhythm](../AGENTS.md#working-rhythm) for the direction group's reminder and the Tech Lead's inbox check on resuming. After reading it, tell the author anything they need to decide or do, unless it has already been raised. Scheduled checks need the author's agreement.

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
