# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Add the `cleanup.enabled` setting: default true, absent key allowed, non-boolean rejected, nothing written by `init` or `update`. Tests (Integration): "The setting controls cleanup" [CLEAN-006], positive and negative. Check: `npm test`.
- [x] 1.2 Add `automa cleanup [BRANCH] [--dry-run] [--json]` in `src/cleanup.ts` and `src/cli.ts`: ancestor check against the fetched remote integration branch, merged-pull-request check through the existing GitHub access, clean-worktree check, removal of the worktree and both branches, and the text and JSON report. Tests (Integration, throwaway repositories with a bare origin and a fake GitHub host): "A merged change is removed" [CLEAN-001], "A squash-merged pull request counts as merged" [CLEAN-002], "Unfinished work stays" [CLEAN-003], "The integration branch and the current checkout stay" [CLEAN-004] and "The report lists removed and kept work" [CLEAN-005], positive and negative. Check: `npm test`.
- [x] 1.3 Tell the agent to run `automa cleanup` after integration in `schemas/base/instructions/closure.md` and `acceptance.md`. Tests (Unit): "Guidance runs cleanup after integration" [CLEAN-007], positive and negative. Check: `npm test`.
- [x] 1.4 Document the command and setting in the change-flow guide, the command reference and the configuration reference, and add an entry under a new `## Unreleased` heading in `CHANGELOG.md`. Check: `automa docs check`.

## Final review

- [x] 2.1 Run `npm test`, `automa docs check` and `openspec validate clean-up-after-closure --strict`, collect evidence and review each case with controlled faults.
- [x] 2.2 Run a targeted agent trial (report: `docs/testing/cleanup-agent-001.md`): Claude Code finishes a change in a worktree of a small project, integrates and cleans up; a separate reviewer checks that exactly the finished worktree and branches were removed and the command's output was shown unchanged ([Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../../../docs/decisions/041-change-scoped-agent-trials.md)).

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main`, push and clean up with the new command.
- [ ] 3.2 After the push, mark milestone 12 delivered in `docs/plans/change-engine.md` as direct work; it links to the archived change, which does not exist before archive.
