# Tasks

## 1. Implementation

- [ ] 1.1 Plan approval options: write the integration tests for DESQ-027 and DESQ-029 first and see DESQ-027 fail, then check the options of `approve-proposal` on the request path in `src/decisions.ts`, beside the check for `accept-change` and not in `validateBody`, with one table of fixed options per point. Change `revise` to `request-changes` in the tests that write new requests. Run `npm test`.
- [ ] 1.2 Guidance: write the test for DESQ-028, then name the three plan approval options in `schemas/base/instructions/decision-requests.md`. Update the examples in `docs/guide/decisions.md`, `docs/guide/cli.md` and the diagram in `docs/guide/change-flow.md`, and name the three options where `docs/flows/tracked-change.md` asks for plan approval. Run `npm test`.
- [ ] 1.3 Trace after acceptance: write the integration test for ACPT-027 and extend ACPT-026, then allow `*.jsonl` and `baseline` directly in `.automa/trace/` in `src/acceptance.ts`, and name every allowed place in the check's reason text. Name the folder and its two kinds of file in `docs/architecture/trace.md`. Run `npm test`.

## 2. Final verification

- [ ] 2.1 Add a `CHANGELOG.md` entry for the stricter plan approval request. Run `npm test`, `openspec validate prepare-the-acceptance-check-for-the-trace`, and `automa docs check` on the changed files, and review that each new test fails without its code change.

## Workflow follow-up

- After the tasks are done, commit and run `automa decision check` on the clean final HEAD.
- Ask the judge for acceptance; archive and integrate only after `accept`, and push documentation that only records the acceptance on its own, as [Bookkeeping after an acceptance goes in its own integration](../../../docs/learnings/bookkeeping-after-acceptance.md) says.
