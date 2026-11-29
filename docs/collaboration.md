# Collaboration

How the author and the AI roles work together. Who holds which group of roles is in the [team file](team.md); what each role does is in its [card](roles/). The earlier four-role process is [archived](archive/collaboration-2026-11-27.md).

## The loop

1. **Brief.** The Delivery Lead writes a task file from the [template](tasks/TEMPLATE.md) and adds it to the [queue](tasks/README.md).
2. **Claim.** The executor sets the queue status to `In progress · <role> · <branch>` before the first edit. Nobody starts a task someone else has claimed.
3. **Work and hand off.** The executor works on the task branch and keeps the task file's **Handoff** current at every stop. A stop is the end of a session, a quota warning or a long wait. The Handoff says what is done, the branch and head commit, the next step and what was not run, so that anyone can continue from the file alone.
4. **Signal.** The executor ends the round by opening a pull request, setting the status to `In review`, and giving the author a [relay prompt](#relay-prompts).
5. **Review.** The reviewer reads the diff and the evidence, writes the **Review** section and returns a relay prompt. The verdict is Pass, Pass with follow-ups, or Fix and recheck.
6. **Merge.** After a Pass and the author's go-ahead, and once CI is green on the reviewed head, the pull request is squash-merged and the status becomes `Done`. Deployment is a separate step and needs its own go-ahead.

A small change, such as a typo or a one-line fix, needs no task file: a pull request with CI and a look at the diff is enough.

## Independence

Whoever executes a task never reviews it. With two tools, the reviewer and the audience panel come from the tool that did not do the work. With one tool, they run in a fresh session, and the verdict reads **Pass (not independent)** until the author or another tool has looked at it.

Reader-visible changes also get a Designer check. Manuscripts also get the author's voice pass, and the audience panel when the brief asks for it. Simulated readers give hypotheses, never acceptance.

## Hand-off rules

- **The task file is the record.** Each role writes only its own section. Relay prompts and chat messages are pointers, not records.
- **The author relays prompts between tools** for now, as the [team file](team.md) says.
- **No message is approval.** Silence, a delivered message or time passing approves nothing.

## Relay prompts

At most five lines. Point to the file; never paste the content.

```text
Review request · T-014 round 1
Branch <branch> · head <commit> · PR #<n>
Handoff: docs/tasks/T-014-figma-bridge.md#handoff
Not run: <what the brief asked for but was not run, or "none">
```

```text
Review result · T-014 round 1 · Fix and recheck
Findings: docs/tasks/T-014-figma-bridge.md#review
Next: fix on the same branch, update the Handoff, send a new review request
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
