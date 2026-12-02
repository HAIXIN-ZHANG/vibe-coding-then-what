# T-002 · Settle the old branches and worktrees

## Brief

*PM, 29 November 2026. Base: main. Starts after T-014 is accepted. The Tech Lead adds the approach.*

- **Goal.** Nothing unfinished can be lost, and the author has one clear list to decide what to keep and what to remove. **This task removes nothing until the author approves that list.**
- **Executor.** Developer.
- **Inputs.** The disposition table in [PDR-005](../decisions/pdr-005-project-purpose.md), and the [T-010 reuse map](T-010-v4-reader.md#reuse-map-what-to-keep-from-the-earlier-reader), which still needs commit `87a3483`.
- **Counts on 29 November.** Recount all of them first:
  - nine worktrees under `.local/worktrees/` with uncommitted changes, three of them on a detached HEAD;
  - 13 local `codex/` branches with commits on no remote;
  - four stashes;
  - 18 worktrees under `/tmp` that Git can prune.
- **Scope.**
  1. Before changing anything, record every worktree, local branch and stash, with its commit and status.
     Also record every other folder in `.local/` except `design-system/`, with its size, date and contents. On 29 November these folders took up about 1.4 GB, and the worktrees 4.8 GB. Do not open credentials.
  2. Save each worktree's uncommitted changes, including untracked files, on a **local** `preserve/<worktree>` branch. Do not commit credentials, dependencies or build output: list any you find. List ignored files that may hold unique work too. Check that each preserved branch holds the same content as its worktree.
  3. Give the author one table. For each item, say what it holds, whether `main` already has it, and whether you suggest keeping or removing it, with the reason. Include the items in the PDR-005 table.
  4. Stop for acceptance. After that and the author's approval, remove only the approved items. Recheck each one just before removing it.
- **Must not change.**
  - **Never push a `preserve/` branch or any other local-only branch.** The repository is public.
  - Do not drop or apply stashes, use `git clean` or `git reset --hard`, or force a deletion.
  - Do not merge anything from V3.
  - Do not touch the author's main checkout, `.local/design-system/`, or any worktree used by a current session.
- **Acceptance.** There are two [checkpoints](../collaboration.md#checkpoints): the table, before anything is removed, and the final result.
  - Every item counted in step 1 is in the table, and nothing is missing.
  - Each preserved branch matches its worktree; show the check.
  - `git ls-remote` shows that no `preserve/` branch was pushed.
  - The final record lists each removed item, its last commit and the author's approval.

## Handoff

## Review
