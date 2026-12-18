# Proposal

## Why

After a change is archived and integrated, its worktree and its branch stay behind. The owner reported on December 17, 2026 that agents leave branches and worktrees behind and that the owner keeps removing them by hand. An agent that remembers to clean up does so; the next one does not, so the result differs between agents ([Decision 053: Make every feature look the same in every agent](../../../../docs/decisions/053-features-look-the-same-in-every-agent.md)).

Milestone 12 of [the change engine plan](../../../../docs/plans/change-engine.md) asks for cleanup as part of closure. Removing the wrong thing is worse than leaving it, so the command removes only work that is finished and says what it kept and why.

## What Changes

- A new command, `automa cleanup [BRANCH] [--dry-run] [--json]`, removes a finished change's worktree and its local and remote branch. `BRANCH` defaults to the current branch.
- A branch counts as finished when its tip is part of the integration branch (`acceptance.branch`, default `main`) on the remote, or when GitHub reports that its pull request was merged with that tip. A worktree counts as finished when it has no uncommitted or untracked files.
- Anything else stays. The command removes nothing for that branch and names what is in the way, such as "not merged into main" or the first untracked files.
- The integration branch and the checkout the command runs in are never removed.
- The report looks the same in every agent: text by default and `--json` for scripts, each listing what was removed and what was kept with a reason. It exits 0 either way, because Automa reports and guides ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md)).
- Cleanup is on by default. `cleanup.enabled: false` in `.automa/config.yaml` turns it off ([Decision 052: Make every part of Cliewen configurable](../../../../docs/decisions/052-everything-is-configurable.md)); the command then removes nothing and says so.
- The closure reference tells the agent to run `automa cleanup` after the push, or after the pull request is merged. OpenSpec's archive skill already reaches the closure reference, so no installed entry changes.

## Capabilities

### New Capabilities

- `closure-cleanup`: remove a finished change's worktree and branches, keep anything unfinished, and report the same way in every agent.

### Modified Capabilities

None.

## Impact

- Code: a new `src/cleanup.ts`, the `cleanup` setting in `src/core.ts`, and the command in `src/cli.ts`.
- Installed guidance: `schemas/base/instructions/closure.md` and `acceptance.md`. Projects get them with `automa update`; their `openspec/config.yaml` stays as it is.
- Documentation: the change-flow guide, the command reference, the configuration reference and the CHANGELOG.
- Tests: a new `test/cleanup.test.mjs` with throwaway Git repositories and a fake GitHub host.
