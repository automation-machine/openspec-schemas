# Tasks

## 1. Implementation

- [x] 1.1 A file added to the plan (DESQ-030): write the integration tests first and see them fail, then compare the plan's current files with the request's files in `viewDecision` in `src/decisions.ts`. Cover a new spec file, a new `design.md`, an unanswered request, an archived change and a stray file under `specs/`. Update `docs/guide/decisions.md`. Run `node --test test/decisions.test.mjs`.
- [x] 1.2 Ticked tasks (DESQ-008): write the tests first for each form that `countTasks` counts and see them fail, then share one pattern between `countTasks` and `normalizeBookkeeping`. Check that the digest of a file with only `[ ]` or `- [x]` boxes is unchanged. Run `node --test test/decisions.test.mjs test/trace.test.mjs`.
- [x] 1.3 Coverage by an accepted result (DESQ-023, DESQ-031): write the tests first, for an edited plan before the archive, for a reused name while active and after its archive, and for an ignored file left in the change's folder, and see them fail, then limit the coverage to changes without an active folder. Number a new request above the highest existing one (DESQ-002, DESQ-033), test first. Run `node --test test/decisions.test.mjs`.
- [x] 1.4 Refuse the start of apply on a stale plan (TRACE-028, TRACE-031): write the tests first and see them fail, then ask `viewDecision` in `recordStep` in `src/trace.ts`. Cover an edited, an added and a removed plan file, an edited request, ticked tasks, a schema swapped after an earlier record, and an approval file that cannot be read. Change the tests that start apply on a short handwritten approval to real requests. Update `docs/guide/cli.md` and `docs/architecture/trace.md`. Run `node --test test/trace.test.mjs`.
- [x] 1.5 The two existing refusals (TRACE-029, TRACE-030): name the existing tests after the new criteria or write them where they are missing, and see each fail with its refusal removed. Run `node --test test/trace.test.mjs`.
- [x] 1.6 Guidance (DESQ-025, DESQ-032): write the tests first, then change `plan-approval-check.md`, `testing-approach.md`, `closure.md` and `work-scoping.md` in `schemas/base/instructions/`, the scope findings in `planning.md`, and Delivery's tasks and apply instructions and tasks template; change Combined's instructions and template for `decision.md`, and `docs/guide/all.md` and `docs/guide/workflow.md`. The test reads every installed text. Test that approving a Combined plan, setting `status: accepted` and starting apply is recorded. Regenerate the schemas. Name the rule in `docs/flows/tracked-change.md`. Run the tests of the installed guidance.

## 2. Final verification

- [x] 2.1 Add a `CHANGELOG.md` entry and mark the change in `docs/plans/change-engine.md`. Repeat the trial from the proposal with the built command, run the full test suite, `openspec validate refuse-apply-on-a-stale-plan` and `automa docs check`, and review that each new test can fail.

- [x] 2.2 Run the agent trial from the design once with Claude Code and note its result in `verification.md`.

## Workflow follow-up

- Commit, have the change reviewed in a clean context with `/pr-review`, correct every finding, and ask the judge for acceptance on the final commit. Archive and integrate only after `accept`.
