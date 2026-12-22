# Tasks

## 1. Implementation

- [ ] 1.1 A file added to the plan (DESQ-030): write the integration tests first and see them fail, then compare the plan's current files with the request's files in `viewDecision` in `src/decisions.ts`. Cover a new spec file, a new `design.md`, an unanswered request, an accepted change and an archived change. Update `docs/guide/decisions.md`. Run `node --test test/decisions.test.mjs`.
- [ ] 1.2 Refuse the start of apply on a stale plan (TRACE-028, TRACE-031): write the tests first and see them fail, then ask `viewDecision` in `recordStep` in `src/trace.ts`. Cover an edited, an added and a removed plan file, an edited request, ticked tasks, and an approval file that cannot be read. Change the tests that start apply on a short handwritten approval to real requests. Update `docs/guide/cli.md` and `docs/architecture/trace.md`. Run `node --test test/trace.test.mjs`.
- [ ] 1.3 The two existing refusals (TRACE-029, TRACE-030): name the existing tests after the new criteria or write them where they are missing, and see each fail with its refusal removed. Run `node --test test/trace.test.mjs`.
- [ ] 1.4 Guidance (DESQ-031): write the test first, then change `schemas/base/instructions/plan-approval-check.md` and regenerate the schemas. Name the rule in `docs/flows/tracked-change.md`. Run the tests of the installed guidance.

## 2. Final verification

- [ ] 2.1 Add a `CHANGELOG.md` entry and mark the change in `docs/plans/change-engine.md`. Repeat the trial from the proposal with the built command, run the full test suite, `openspec validate refuse-apply-on-a-stale-plan` and `automa docs check`, and review that each new test can fail.

## Workflow follow-up

- Commit, have the change reviewed in a clean context with `/pr-review`, correct every finding, and ask the judge for acceptance on the final commit. Archive and integrate only after `accept`.
