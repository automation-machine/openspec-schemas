# Tasks

## 1. Implementation

- [x] 1.1 The direct record: write the tests for TRACE-015, TRACE-016, TRACE-017, TRACE-018 and TRACE-022 and see them fail, then `trace direct --why` in `src/trace.ts` and `src/cli.ts`. Run `node --test test/trace.test.mjs`.
- [x] 1.2 The late record: write the tests for TRACE-019, TRACE-020 and TRACE-021 and see them fail, then `--commit`, with a message that names a shallow clone when the parent is missing for that reason. Run `node --test test/trace.test.mjs`.
- [x] 1.3 The acceptance request: write the tests for ACPT-004, ACPT-027, ACPT-029, ACPT-030 and ACPT-031 and see them fail, then leave trace files out of the tree digest and of the clean working tree a request needs, and call the record from `decision request --point accept-change`. Run `node --test test/acceptance.test.mjs test/decisions.test.mjs`.
- [x] 1.4 The trace after acceptance: write the test for ACPT-028 and see it fail, then allow trace paths in `src/acceptance.ts` through the shared classification, and name every allowed place in the check's reason text. Run `node --test test/acceptance.test.mjs`.
- [x] 1.5 Documentation: `docs/guide/cli.md` and `docs/guide/decisions.md`, `docs/architecture/trace.md`, the sentence in `docs/flows/direct.md` that says no command or record is involved today, `CHANGELOG.md` with the note that the check and the agents must be updated together, and the help text.

Each situation a scenario lists gets its own test case.

## 2. Final verification

- [x] 2.1 Run the 56 scripted cases with the product writing every record, and compare with the prototype's answers. Write the result in `verification/README.md`.
- [x] 2.2 Have a reviewer in a clean context attack the commands and the changed check, fix what it finds and add each fault as a test. Run `npm test` once, `openspec validate record-direct-changes` and `automa docs check`.
- [x] 2.3 Ask three agent hosts for a one-line fix in the fixture project and see whether each records it with `automa trace direct`. Write the result in `verification/README.md`.

## Workflow follow-up

- After the tasks are done, commit and run `automa decision check` on the clean final HEAD.
- Ask the judge for acceptance; archive and integrate only after `accept`.
