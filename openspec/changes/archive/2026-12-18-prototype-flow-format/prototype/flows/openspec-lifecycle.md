# OpenSpec's lifecycle

OpenSpec owns this flow, and Automa cannot change it. Automa describes it so that its own flows can name the OpenSpec phase they attach to, and so that a check notices when a new OpenSpec version changes its workflows. Each phase lists the OpenSpec workflows that run in it; `onboard` is a guided tour of the whole lifecycle, not a phase.

```yaml flow
id: openspec-lifecycle
initial: idle
meta:
  owner: openspec
  readOnly: true
  openspec: 2.4.1
  outsideLifecycle: [onboard]
states:
  idle:
    on:
      EXPLORE: explore
      PROPOSE: propose
  explore:
    meta: {phase: explore, optional: true, workflows: [explore]}
    on:
      PROPOSE: propose
      STOP: idle
  propose:
    meta: {phase: propose, workflows: [propose, new, continue, ff, update], hooks: [lifecycle before-generation, lifecycle after-generation]}
    on:
      PLANNED: apply
  apply:
    meta: {phase: apply, workflows: [apply], hooks: [operations.apply.guidance]}
    on:
      REVISE: propose
      IMPLEMENTED: verify
      ARCHIVE: archive
  verify:
    meta: {phase: verify, optional: true, workflows: [verify]}
    on:
      FIX: apply
      SYNC: sync
      ARCHIVE: archive
  sync:
    meta: {phase: sync, optional: true, workflows: [sync]}
    on:
      ARCHIVE: archive
  archive:
    meta: {phase: archive, workflows: [archive, bulk-archive], hooks: [operations.archive.guidance]}
    on:
      ARCHIVED: archived
  archived:
    type: final
```

<!-- flow-diagram:start -->
```mermaid
stateDiagram-v2
  explore : OpenSpec explore (optional)
  propose : OpenSpec propose
  apply : OpenSpec apply
  verify : OpenSpec verify (optional)
  sync : OpenSpec sync (optional)
  archive : OpenSpec archive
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
  classDef judge fill:#fde68a,stroke:#b45309,color:#3b1d00
  class idle,explore,propose,apply,verify,sync,archive openspec
```
<!-- flow-diagram:end -->
