# Tasks

## 1. Implementation

- [ ] 1.1 Templates and guidance: write integration tests for DCAP-005 and LEARN-006 and see them fail. Then remove `type` and `category` from the templates under `schemas/base`, `schemas/discovery` and `schemas/all`, and from `schemas/delivery/instructions/design.md` and `schemas/all/instructions/decision.md`. The test looks for requests to write the fields, not for the word `type`. Run the affected tests.
- [ ] 1.2 Combined check: write the integration test for DCAP-006, with the `decision.md` files it names, and see it fail. Then drop the condition on `type` and its mention in the message in `src/core.ts`. Stop requiring `type` in the four trial scripts that `design.md` names, and move the case without `type` in `test/trial-decisions.test.mjs` from rejected to accepted. Run the affected tests.
- [ ] 1.3 Export: change the SPEX-001 test to expect only `exportedFrom` and see it fail, then change `src/spec-export.ts`. Keep the test in which a copy with `type: spec` is recognized as an export. Run the affected tests.
- [ ] 1.4 Init: write the integration test for INST-010 and see it fail, then remove the front matter from the README that `planInit` in `src/core.ts` writes. Run the affected tests.
- [ ] 1.5 User documentation: update `docs/guide/existing-projects.md` and the `metadataRules` example in `docs/configuration.md`. Add a `CHANGELOG.md` entry that tells projects with a rule requiring `type` or `category` what to change, and that the first export after the upgrade rewrites every copy once to drop `type: spec`. Leave the examples in `docs/guide/all.md` and `docs/guide/leaving-openspec.md` for the next release, as `design.md` explains.
- [ ] 1.6 Decision 066: replace the sentence that asks for a type with a link to Decision 072, and update the row of Decision 072 in `docs/decisions/README.md`.
- [ ] 1.7 Current documents, in a commit of its own: remove the fields as `design.md` describes, in `docs/` outside `docs/testing/`, `docs/releases/` and `docs/analysis/`, and in the six documents in `docs/testing/` that it names. Check with a script that only lines in leading front matter blocks changed.

## 2. Final verification

- [ ] 2.1 Run `npm test`, `npm run docs:build`, `openspec validate remove-type-and-category-front-matter` and `automa docs check`. Confirm that each new test fails without its change.

## Workflow follow-up

- Commit, collect change-scoped evidence and run `automa check` on the clean final HEAD.
- Ask the judge for acceptance. Archive and integrate only after `accept`.
