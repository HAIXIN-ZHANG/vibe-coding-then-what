# T-xxx · <task name>

Four sections, each written by the role named. A rework round adds to the same section.

## Brief

*PM, <date>. Base: <commit or "main after T-yyy">. The Tech Lead adds the approach.*

- **Goal:** what is true when this is done, for a reader or for the repository.
- **Executor:** Developer, Visual Designer or Writer. Name the tool only if the author chose one for this task that differs from the [team file](../team.md).
- **Inputs:** plans, design frames and decisions to follow.
- **Approach** (Tech Lead): the steps, who does what, and where the stage and its [checkpoints](../collaboration.md#checkpoints) fall.
- **Must not change:**
- **Acceptance:** the exact commands and checks, and the evidence to record.
- **Also needs** (only if it applies): a Designer check, an audience-panel run, or the author's voice pass.

## Approvals

*Written by the session the author told. Record only what the author said to that session ([rules](../collaboration.md#hand-off-rules)). Leave the table empty if there are none.*

| Date | Approved | Scope and exact version | Told to (role · tool · session) |
| --- | --- | --- | --- |

## Handoff

*The role doing the task, with the Tech Lead's [stage report](../collaboration.md#stage-reports) first at a checkpoint.* Keep this current at every stop, not only at the end. It records:

- **who has the task:** role · tool · session, and `Working` or `Stopped`, with the date and time. For a [takeover](../collaboration.md#taking-over), also record who had it before, the starting head and what was received;
- **which tools made or changed the work,** and what each one did, so that the reviewer can judge independence;
- what changed;
- what was checked and how, with real output;
- what was not run;
- the worktree, the branch, its full head commit, and the pull request if there is one;
- **unfinished work:** uncommitted, untracked or ignored task files, stashes, unpushed commits, and any merge or rebase that has not finished. Write "none" only after checking. Never include private content or paths;
- what is half-finished, what is waiting and for whom, and the next step;
- open questions.

## Review

**First review** (Tech Lead): Sent back or Ready for acceptance.

**Acceptance** (Final Reviewer, after any Designer check or audience panel): Pass, Pass with follow-ups, or Fix and recheck. Each finding gives its location, what was expected, and whether it blocks. Record the exact version, the reviewer's role · tool · session, and whether the review is independent. If it is not, write **Pass (not independent)** or **Pass with follow-ups (not independent)**. For high-risk work, also record the other tool's check or the author's decision ([rules](../collaboration.md#independence)).
