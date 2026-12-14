# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Let `.cliewen-openspec/reviews/` change after acceptance in `src/acceptance.ts`. Tests (Integration): "A review record after acceptance passes", positive and negative. Check: `npm test`.
- [x] 1.2 Add the plan approval check to the apply instruction of Delivery and Combined, and the approval-timing sentence to their proposal instruction. Tests (Unit): "The apply instruction checks approval" and "The proposal step names the approval point", positive and negative. Check: `npm test`.
- [x] 1.3 Add the acceptance steps to the installed `.cliewen-openspec/closure.md`, built from `schemas/base/instructions/acceptance.md`, and add the sentence about review and decision records to that file. Tests (Unit): "The installed text carries the archive rules", positive and negative. Check: `npm test`.
- [x] 1.4 Write the "Cliewen:" entry in `init` and `update`, keeping other entries and comments, and refuse a file whose `operations` shape cannot be edited. Tests (Integration): "Install writes the entry beside the project's own", "A file that cannot be edited safely is refused" and "Update replaces only Cliewen's entry" and "A config that selects a store stays unchanged", positive and negative. The edit splices text at the positions the parser reports, so the rest of the file stays as written. Check: `npm test`.
- [x] 1.5 Remove the entry in `uninstall`, with its empty parents. Tests (Integration): "Uninstall leaves the project's guidance", positive and negative. Check: `npm test`.
- [x] 1.6 Replace this repository's hand-written `operations.archive` entry by running `update`, and add the Decision 045 amendment note. Check: `cliewen-openspec update --dry-run` reports no pending write, and `cliewen-openspec docs check` passes.
- [x] 1.7 Update `docs/guide/` (cli, updating, change flow), `docs/configuration.md` and `CHANGELOG.md`, and remove the delivered inbox item from the plan. Check: `cliewen-openspec docs check`.

## Final review

- [x] 2.1 Run `npm test`, `cliewen-openspec docs check` and `openspec validate add-archive-operations-guidance`, collect evidence for all scenarios, and review them with controlled faults.
- [x] 2.2 Run an agent trial from OpenSpec's own skills with a packed build: "Implement the change" on an unapproved plan and "Archive the change" on an unaccepted result, then "accept" and check that the agent integrates. Use `--setting-sources project,local`. Record the report under `docs/testing/`: [the archive operations trial](../../../../docs/testing/archive-operations-agent-001.md).

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
