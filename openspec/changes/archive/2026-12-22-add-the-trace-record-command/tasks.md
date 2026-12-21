# Tasks

## 1. Implementation

- [x] 1.1 Classification: write the unit test for TRACE-005 first, then `src/trace-paths.ts` with the four kinds. Run `npm test`.
- [x] 1.2 Recording: write the integration tests for TRACE-001 to TRACE-004 and TRACE-008, TRACE-013, TRACE-014 and TRACE-015, then `src/trace.ts` with the snapshot of the working tree, the base commit from `origin/<acceptance.branch>` or the local branch, and the chained append, and the `trace record` command in `src/cli.ts`. Run `npm test`.
- [x] 1.3 The change and its rules: write the tests for TRACE-006 and TRACE-007, then note the folder state, schema, tasks, documentation root and decisions, with the rules read from the base commit. Run `npm test`.
- [x] 1.4 The refusal: write the tests for TRACE-009 and TRACE-010, then refuse `change.apply.before` on an unapproved plan with exit 3. Run `npm test`.
- [x] 1.5 Acceptance requested and baseline: write the tests for TRACE-011 and TRACE-012, then the folder digest with link normalization and `trace baseline`. Run `npm test`.
- [x] 1.6 Documentation: describe both commands and exit code 3 in `docs/guide/cli.md`, saying that no workflow runs them yet; name the folder, the files, the commands, the record's fields, the integration branch rule and its limit in `docs/architecture/trace.md`; add the `CHANGELOG.md` entry and the help text.

Each situation a scenario lists, such as the three states of a plan approval in TRACE-009, gets its own test case.

## 2. Final verification

- [x] 2.1 Copy `build-fixture.sh` and `scripted-runs.sh` into `verification/`, correct the repository path and the plan approval options, and install a dispatcher as the fixture's `tools/trace.mjs`. Run the 56 scripted cases with the product writing the records and the prototype checking them, and compare with `scripted-runs.out.txt` with commit hashes masked. List every difference with its reason in `verification/README.md`.
- [x] 2.2 Have a reviewer in a clean context attack the command against `docs/architecture/trace.md`, fix what it finds and add each fault as a test. Run `npm test`, `openspec validate add-the-trace-record-command` and `automa docs check`.

## Workflow follow-up

- After the tasks are done, commit and run `automa decision check` on the clean final HEAD.
- Ask the judge for acceptance; archive and integrate only after `accept`.
