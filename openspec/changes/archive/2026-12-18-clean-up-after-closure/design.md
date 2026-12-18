# Design

## Approach

`automa cleanup` is one command with one report, so every agent shows the same result ([Decision 053: Make every feature look the same in every agent](../../../../docs/decisions/053-features-look-the-same-in-every-agent.md)). The closure guidance only tells the agent when to run it and to show its output unchanged.

```mermaid
flowchart TD
  A[Agent finishes integration] --> B[automa cleanup]
  B --> C{cleanup.enabled?}
  C -- no --> R[Report: off, nothing removed]
  C -- yes --> D{Branch is the integration branch or the current checkout?}
  D -- yes --> K[Keep and say why]
  D -- no --> E{Tip is on origin/integration, or its pull request merged with this tip?}
  E -- no --> K
  E -- yes --> F{Worktree has no uncommitted or untracked files?}
  F -- no --> K
  F -- yes --> G[Remove worktree, local branch, remote branch]
  G --> R2[Report what was removed]
```

## Decisions

- **Merged means provably merged.** Fetch `origin/<integration>` and test that the branch tip is an ancestor of it. That covers a push and a merge commit. A squashed or rebased pull request leaves the tip outside the integration history, so the command asks GitHub whether the branch's pull request was merged with exactly this tip, using the same `gh` access that `ci inspect` uses. When neither holds, or GitHub is unavailable, the branch stays and the report says which check could not confirm it. The command never guesses.
- **Nothing is removed from a dirty worktree.** The plan says to delete nothing when something is in the way. A branch whose worktree has untracked files therefore keeps its branch too, so no work is left half-removed.
- **The checkout it runs in stays.** Removing a worktree from inside it fails on Windows and would strand the agent. The report tells the agent to run the command again from the main checkout.
- **The remote branch.** Delete it only when the remote branch tip equals the local tip that was proven merged. A host that deleted it after the merge is reported as already gone.
- **Report only.** The command exits 0 for kept work and for a disabled setting, and 1 only for a usage error such as an unknown branch. A project that wants a stricter rule sets it on its own host.
- **The setting stays out of new installations.** An absent `cleanup` key means enabled, so `init` and `update` write nothing new into `.automa/config.yaml`, and tools that predate the key keep reading the file.

## Risks

- A pull request squash-merged on a host other than GitHub is never recognized, so its branch stays. That is the safe failure.
- `git worktree remove` can leave a folder behind on Windows when a process still uses it. The report then lists the folder as kept with the error.
- The command changes no tracked file, so it never affects acceptance or `decision check`.
