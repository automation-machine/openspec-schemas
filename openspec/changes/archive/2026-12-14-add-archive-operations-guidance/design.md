# Design

## Context

[Decision 045](../../../../docs/decisions/045-attach-cliewen-steps-to-openspec-operations.md) chose OpenSpec's operations guidance for Cliewen's apply and archive steps. Checking what each OpenSpec skill reads changed the apply half: `openspec instructions apply --json` already returns the schema's apply instruction (about 25 KB, including the acceptance text), while `openspec instructions archive --json` returns nothing from the schema.

## Approach and Alternatives

- **Apply:** add the plan approval check to the schema's apply instruction, next to the acceptance text. This needs no change to the user's config. An `operations.apply` entry would repeat text that the skill already receives.
- **Archive:** write one entry under `operations.archive.guidance`. It points to `.cliewen-openspec/closure.md` instead of repeating the steps. `closure.md` gains the acceptance steps, built from the same source file as the apply instruction, so the facts live in one place.
- **Ownership:** an entry is Cliewen's when its text starts with "Cliewen:". `init` and `update` add it when missing and replace it when its text differs. `uninstall` removes entries with the prefix, and removes `guidance`, `archive` and `operations` when they become empty. A project's own entries stay.
- **Schemas:** the entry says it applies to changes that use `cliewen-delivery`, `cliewen-discovery` or `cliewen-all`, because `operations` apply to every schema in the project.
- **Rejected:** lifecycle actions (OpenSpec 2.3 or newer only, and no Cliewen step needs their timing), a preset (it would move the schemas out of `openspec/schemas/`), and a longer inline entry (it repeats `closure.md`).

## Durable Decisions

Decision 045 gets an amendment note: apply uses the schema instruction, archive uses `operations`.

## Risks and Verification

- A pointer may be followed less reliably than inline steps. An agent trial from OpenSpec's own archive skill, with the pointer entry, checks this. The earlier runs used inline steps.
- A project whose `operations` is not a mapping must not be rewritten; `init` and `update` refuse and write nothing.
- YAML comments in `openspec/config.yaml` must survive an edit; the tests check this.
