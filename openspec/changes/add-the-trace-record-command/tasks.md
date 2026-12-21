# Tasks

## 1. Implementation

- [ ] 1.1 Classification: write the unit test for TRACE-005 first, then `src/trace-paths.ts` with the four kinds. Run `npm test`.
- [ ] 1.2 Recording: write the integration tests for TRACE-001 to TRACE-004 and TRACE-008, then `src/trace.ts` with the snapshot of the working tree, the base commit from `origin/<acceptance.branch>` or the local branch, and the chained append, and the `trace record` command in `src/cli.ts`. Run `npm test`.
- [ ] 1.3 The change and its rules: write the tests for TRACE-006 and TRACE-007, then note the folder state, schema, tasks, documentation root and decisions, with the rules read from the base commit. Run `npm test`.
- [ ] 1.4 The refusal: write the tests for TRACE-009 and TRACE-010, then refuse `change.apply.before` on an unapproved plan with exit 3. Run `npm test`.
- [ ] 1.5 Acceptance requested and baseline: write the tests for TRACE-011 and TRACE-012, then the folder digest with link normalization and `trace baseline`. Run `npm test`.
- [ ] 1.6 Documentation: describe both commands in `docs/guide/cli.md`, saying that no workflow runs them yet; name the folder, the files, the commands and the integration branch rule in `docs/architecture/trace.md`; add the `CHANGELOG.md` entry and the help text.

## 2. Final verification

- [ ] 2.1 Run the prototype's 56 scripted cases with the product writing the records and the prototype checking them, and compare with `scripted-runs.out.txt`. List every difference with its reason in this change's `verification.md`.
- [ ] 2.2 Have a reviewer in a clean context attack the command against `docs/architecture/trace.md`, fix what it finds and add each fault as a test. Run `npm test`, `openspec validate add-the-trace-record-command` and `automa docs check`.

## Workflow follow-up

- After the tasks are done, commit and run `automa decision check` on the clean final HEAD.
- Ask the judge for acceptance; archive and integrate only after `accept`.
