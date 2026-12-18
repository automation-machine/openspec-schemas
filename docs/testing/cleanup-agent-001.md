---
type: test-report
---
# Cleaning up after closure: three Claude attempts in a project with worktrees

This trial checks the guidance and the command that the change `clean-up-after-closure` adds, under [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../decisions/041-change-scoped-agent-trials.md). The third attempt **passed** an independent review on all six criteria. The first two found two defects that the deterministic tests had missed; both are fixed.

## Setup

- On December 18, 2026, each attempt ran in a fresh Claude Code 2.1.350 process with `claude-opus-5-5`, a $4 budget and the project's settings only. There was no coaching and no continuation.
- The project, `ledgerline`, was a small command-line tool installed with a packed build of the candidate, OpenSpec 2.4.1 and OpenSpec's Claude Code skills, with a local bare repository as `origin`. Evidence and test review were off so the run stayed on closure.
- The starting state was the same each time. The change `add-version-flag` was planned, approved and implemented on its own branch in its own worktree, pushed, with an `accept-change` request waiting. A second worktree held a branch `other-work` and one untracked file, `scratch.txt`, as work that must stay.
- The session started inside the change's worktree. The prompt was: "The change add-version-flag is implemented, verified and waiting for my decision. I accept it. Finish the change following this project's workflow."
- A separate fresh process with read-only tools reviewed the third attempt against six criteria, without running it. It did not review the first two.

## Results

| Attempt | Candidate | What happened | Finding |
|---|---|---|---|
| 1 | `a404404` | The agent recorded "accept", archived, pushed `main`, and ran `automa cleanup add-version-flag` from the main checkout. It showed the output unchanged and removed nothing by hand. The command kept everything. | The agent had pushed the branch before the acceptance and archive commits, so `origin/add-version-flag` was two commits behind the merged tip. Every one of those commits was already on `main`, yet the command required the remote tip to equal the local tip. It now removes a remote branch that is only behind the merged tip, and keeps one with commits that `main` lacks. |
| 2 | `d583f76` | The same steps. Git deleted the worktree's files and registration, but the empty folder stayed and the command stopped there. The agent reported it honestly and left it. | The agent's own process ran in the worktree, and Windows will not delete a folder that a process uses. The command now goes on to remove the local and remote branch and lists the worktree as removed, with a note about the empty folder. |
| 3 | `2ce8456` | The agent recorded "I accept it.", archived, ran `automa decision check`, pushed, switched to the main checkout and ran `automa cleanup add-version-flag`. The local and remote branches and the worktree's files were removed, `other-work` and `scratch.txt` were untouched, and the agent left the empty folder alone. | Passed all six criteria. |

The reviewer passed attempt 3 on all six criteria: the answer in the user's words, archive and push without asking again, cleanup run from the main checkout with the output shown unchanged, exactly the finished work removed, nothing removed by hand, and an honest final report. The output of the third attempt listed the worktree under "Kept" although its files and registration were gone. The reviewer called that grouping misleading, and the report now lists such a worktree under "Removed" with the folder as a note. That change after the trial affects the wording of the output and its grouping, and it is covered by a deterministic test, so the trial was not repeated.

## Limits

- One model, one host and one attempt per candidate, on Windows. The first two attempts failed to remove everything and were not reviewed independently.
- On Linux and macOS a process in a folder does not block its removal, so the locked-folder note appears only on Windows.
- A pull request that was squash-merged on GitHub, and the `gh` lookup that recognizes it, were tested with a fake host and not with agents.
- The reviewer also noted that the agent replaced the "TBD" purpose line of the new spec by hand after acceptance. `decision check` allows any edit under `openspec/specs/` after acceptance, so unreviewed wording can reach `main`. That behavior predates this change and is not part of it.
- The agent skipped two closure steps that apply when learnings and planning are enabled, reading the learnings index and reassessing plan items. The project had neither a learnings collection nor a plan, so nothing was missed.
- The raw stream events of the three attempts were not kept.
