---
type: flow
---
# OpenSpec: the lifecycle of a change

OpenSpec owns this flow, and Automa cannot change it. It is written down here so that Automa's own flows can name the phase and the hook point they attach to, and so that a check notices when a new OpenSpec version changes something Automa relies on. Described for OpenSpec 2.4.1.

A change moves through six phases. Explore, verify and sync are optional. Each phase lists the OpenSpec workflows that run in it and the [hook points](openspec-hook-points.md) it offers. Explore can also create the change, so the create hooks appear in both explore and propose. `onboard` is a guided tour of the whole lifecycle and belongs to no phase.

```yaml flow
id: openspec-change-lifecycle
initial: idle
meta:
  by: openspec
  readOnly: true
  openspec: 2.4.1
  outsideLifecycle: [onboard]
states:
  idle:
    meta: {label: No change yet}
    on:
      EXPLORE: explore
      PROPOSE: propose
  explore:
    meta: {label: Explore, phase: explore, optional: true, workflows: [explore], hooks: [change.create.before, change.create.completed]}
    on:
      PROPOSE: propose
      STOP: idle
  propose:
    meta: {label: Propose, phase: propose, workflows: [propose, new, continue, ff, update], hooks: [schema, change.create.before, change.create.completed]}
    on:
      PLANNED: apply
  apply:
    meta: {label: Apply, phase: apply, workflows: [apply], hooks: [schema.apply, operations.apply, change.apply.before, change.apply.completed]}
    on:
      REVISE: propose
      IMPLEMENTED: verify
      ARCHIVE: archive
  verify:
    meta: {label: Verify, phase: verify, optional: true, workflows: [verify]}
    on:
      FIX: apply
      SYNC: sync
      ARCHIVE: archive
  sync:
    meta: {label: Sync specs, phase: sync, optional: true, workflows: [sync]}
    on:
      ARCHIVE: archive
  archive:
    meta: {label: Archive, phase: archive, workflows: [archive, bulk-archive], hooks: [operations.archive, change.archive.before, change.archive.completed]}
    on:
      ARCHIVED: archived
  archived:
    type: final
```

<!-- flow-diagram:openspec-change-lifecycle:start -->
```mermaid
stateDiagram-v2
  idle : No change yet
  explore : Explore<br/>optional
  propose : Propose
  apply : Apply
  verify : Verify<br/>optional
  sync : Sync specs<br/>optional
  archive : Archive
  [*] --> idle
  idle --> explore : EXPLORE
  idle --> propose : PROPOSE
  explore --> propose : PROPOSE
  explore --> idle : STOP
  propose --> apply : PLANNED
  apply --> propose : REVISE
  apply --> verify : IMPLEMENTED
  apply --> archive : ARCHIVE
  verify --> apply : FIX
  verify --> sync : SYNC
  verify --> archive : ARCHIVE
  sync --> archive : ARCHIVE
  archive --> archived : ARCHIVED
  archived --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class idle,explore,propose,apply,verify,sync,archive openspec
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:openspec-change-lifecycle:end -->
