---
type: decision
category: architecture
status: superseded
---
# Attach Cliewen's apply and archive steps to OpenSpec's operations guidance

Superseded on December 20, 2026 by [Decision 063: Build on a change engine through its hook points](063-build-on-a-change-engine-through-its-hook-points.md).

## Context

Plan approval, acceptance of the result and closure are written into Cliewen's custom schemas. OpenSpec's own apply and archive skills do not read that text when a user asks them directly to implement or archive a change. [The lifecycle investigation](../../openspec/changes/archive/2026-12-14-hook-into-openspec-lifecycle/investigation.md) showed that an agent started from those skills skipped both judge steps, and that closure guidance reaches the archive skill only through an `operations.archive` entry, which Cliewen does not write. With guidance in `openspec/config.yaml`, as operations or as lifecycle actions, the agent asked for approval before implementing and for acceptance before archiving.

## Decision

`init` and `update` write Cliewen's guidance under `operations.apply.guidance` and `operations.archive.guidance` in `openspec/config.yaml`, and `uninstall` removes it. Cliewen owns only its own entries and keeps everything else in the file. The custom schemas stay, and the baseline stays OpenSpec 2.

| Operation | Cliewen guidance |
|---|---|
| apply | Continue only with an approved plan, otherwise request approval and stop. When implementation is done, verify, review and request acceptance. |
| archive | Archive only an accepted result, otherwise request acceptance and stop. After the archive, apply the closure guidance, including integration. |

Cliewen does not use lifecycle actions or ship as a preset for now. Lifecycle actions need OpenSpec 2.3 and add nothing these steps need. A preset would move the schemas out of `openspec/schemas/`.

## Consequences

- The judge steps and closure hold whichever OpenSpec skill or router the user starts from, on every OpenSpec 2 version that delivers operations.
- A project that already has its own operations guidance keeps it; Cliewen's entries sit beside it.
- If a later Cliewen step needs `suggest` mode or a custom hook, lifecycle actions remain available from OpenSpec 2.3.

## Amendment: apply uses the schema's instruction (December 14, 2026)

Checking what each OpenSpec skill receives, [the change that adds archive operations guidance](../../openspec/changes/archive/2026-12-14-add-archive-operations-guidance/design.md) found that OpenSpec's apply skill already reads the schema's apply instruction, while its archive skill reads nothing from the schema. The apply step therefore needs no `operations.apply` entry: the plan approval check goes into the apply instruction of Delivery and Combined. Only the archive step is written under `operations.archive`, as one entry that starts with "Cliewen:". The rest of this decision stands.

## Amendment: lifecycle actions carry the trace (December 20, 2026)

[Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md) amends this record. Automa attaches an action to OpenSpec's lifecycle hooks so that each step of a tracked change leaves a record. The steps written as operations guidance stay as they are.
