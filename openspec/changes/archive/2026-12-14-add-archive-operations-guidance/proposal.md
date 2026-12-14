# Proposal

## Why

When a user asks OpenSpec's own skills to implement or archive a change, the agent skips Cliewen's judge steps. [The lifecycle investigation](../../../../docs/decisions/045-attach-cliewen-steps-to-openspec-operations.md) showed this in four agent runs: without extra guidance, "Archive the change" archived with no acceptance, and "Implement the change" started with no plan approval. Two causes:

- OpenSpec's archive skill reads no Cliewen text from the schema. It reads only the project's `operations.archive` guidance and lifecycle actions, and Cliewen does not write them. This repository has an `operations.archive` entry only because it was added by hand.
- The apply skill does read the schema's apply instruction, but plan approval is written only into the `tasks` instruction, so it is not there.

[The acceptance trial](../../../../docs/testing/decision-guidance-agent-001.md) found two more problems:

- After the archive, the closure guidance asks for a capability review record under `.cliewen-openspec/reviews/`, and the acceptance check refuses that commit. The agent had to revert the record, push, and reapply it.
- An agent explained OpenSpec's stop after the first artifact as "this project requires approval of the proposal", but approval comes after `tasks.md`.

## What Changes

- `init` and `update` write one entry under `operations.archive.guidance` in `openspec/config.yaml`. It starts with "Cliewen:" and tells the agent to archive only an accepted result and to apply the closure guidance after the archive. Entries that do not start with "Cliewen:" are never touched, and `uninstall` removes only Cliewen's.
- `.cliewen-openspec/closure.md` also carries the acceptance steps and integration, so the archive entry needs only a pointer.
- The apply instruction of Delivery and Combined asks for plan approval before implementation, using the existing approval steps.
- The proposal step says that plan approval comes after `tasks.md`.
- The acceptance check also lets `.cliewen-openspec/reviews/` change after acceptance, as it does for decision files.
- [Decision 045](../../../../docs/decisions/045-attach-cliewen-steps-to-openspec-operations.md) gets an amendment: only the archive step uses `operations`; the apply step uses the schema's apply instruction, which OpenSpec's apply skill already reads.

## Capabilities

### New Capabilities

- `operations-guidance`: Cliewen's entry under OpenSpec's `operations.archive` guidance, written by `init` and `update` and removed by `uninstall`.

### Modified Capabilities

- `decision-queue`: the apply instruction checks plan approval, and the proposal step names when approval comes.
- `change-acceptance`: review records may change after acceptance.

## Impact

- `src/core.ts`, `src/delivery.ts`, `src/all.ts`, `src/acceptance.ts`, the schema instruction files, tests, `docs/guide/*.md` and `CHANGELOG.md`.
- `init` and `update` now edit `openspec/config.yaml` for every project, not only with `--default`. They change nothing outside Cliewen's own entry.
- The entry works on every OpenSpec 2 version that delivers `operations`. [The investigation](../../../../openspec/changes/archive/2026-12-14-hook-into-openspec-lifecycle/investigation.md) observed this with 2.0.0 and 2.4.1 but not the older skills' behavior.
