---
type: flow
---
# OpenSpec: the processes Automa relies on

OpenSpec owns these three processes. They are what its own skills do when a user asks to create, implement or archive a change, described for OpenSpec 2.4.1 as far as Automa relies on them. OpenSpec runs nothing itself at a lifecycle hook: `openspec instructions` hands the actor the actions a project attached, and the actor carries them out.

## Creating a change

`openspec new change` makes the change folder. The `change.create.completed` hook comes right after, before any planning artifact is written. The artifacts are then written in the order of the change's schema, one at a time (`continue`) or all at once (`ff`, `propose`).

```yaml flow
id: openspec-create
initial: createFolder
meta: {by: openspec, readOnly: true, openspec: 2.4.1}
states:
  createFolder:
    meta: {label: Create the change folder, hooks: [change.create.before, change.create.completed]}
    on:
      CREATED: writeArtifact
  writeArtifact:
    meta: {label: Write the next planning artifact, hooks: [schema]}
    on:
      NEXT_ARTIFACT: writeArtifact
      ALL_WRITTEN: planned
  planned:
    type: final
```

<!-- flow-diagram:openspec-create:start -->
```mermaid
stateDiagram-v2
  createFolder : Create the change folder
  writeArtifact : Write the next planning artifact
  [*] --> createFolder
  createFolder --> writeArtifact : CREATED
  writeArtifact --> writeArtifact : NEXT_ARTIFACT
  writeArtifact --> planned : ALL_WRITTEN
  planned --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class createFolder,writeArtifact openspec
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:openspec-create:end -->

## The apply loop

Apply reads the change's apply instructions, which say whether the change is blocked, ready or already done. It then implements the tasks one by one, checking each off, until all are done or it has to pause.

The two hooks do not come exactly once per change. `change.apply.before` is handled once per start or resume, so a paused apply that is taken up again handles it again. `change.apply.completed` is handled when all tasks are done, never when the work is blocked or paused; an apply that starts with every task already done skips `before` and handles `completed` again. A schema without tasks, such as Discovery, is always ready and completes as soon as apply finishes without pausing.

```yaml flow
id: openspec-apply
initial: readInstructions
meta: {by: openspec, readOnly: true, openspec: 2.4.1}
states:
  readInstructions:
    meta: {label: Read the apply instructions, hooks: [schema.apply, operations.apply]}
    on:
      BLOCKED: paused
      READY: start
      ALL_DONE: completed
  start:
    meta: {label: Start or resume, hooks: [change.apply.before]}
    on:
      STARTED: implementTask
  implementTask:
    meta: {label: Implement the next task and check it off}
    on:
      NEXT_TASK: implementTask
      PAUSE: paused
      ALL_DONE: completed
  completed:
    meta: {label: Report completion, hooks: [change.apply.completed]}
    on:
      DONE: applied
  applied:
    type: final
  paused:
    type: final
```

<!-- flow-diagram:openspec-apply:start -->
```mermaid
stateDiagram-v2
  readInstructions : Read the apply instructions
  start : Start or resume
  implementTask : Implement the next task and check it off
  completed : Report completion
  [*] --> readInstructions
  readInstructions --> paused : BLOCKED
  readInstructions --> start : READY
  readInstructions --> completed : ALL_DONE
  start --> implementTask : STARTED
  implementTask --> implementTask : NEXT_TASK
  implementTask --> paused : PAUSE
  implementTask --> completed : ALL_DONE
  completed --> applied : DONE
  applied --> [*]
  paused --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class readInstructions,start,implementTask,completed openspec
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:openspec-apply:end -->

## Archiving

Archive checks that the artifacts and tasks are complete, decides whether the change's spec deltas must be merged into the accepted specs, and moves the change folder under `openspec/changes/archive/` with the date in front. `change.archive.before` is handled once after the checks and the choice about the specs, just before anything is written and whether or not the specs are merged, and `change.archive.completed` once after the move.

```yaml flow
id: openspec-archive
initial: checkComplete
meta: {by: openspec, readOnly: true, openspec: 2.4.1}
states:
  checkComplete:
    meta: {label: Check artifacts and tasks, hooks: [operations.archive]}
    on:
      COMPLETE: start
      STOP: notArchived
  start:
    meta: {label: Start writing, hooks: [change.archive.before]}
    on:
      STARTED: syncSpecs
  syncSpecs:
    meta: {label: Merge spec deltas into the accepted specs, optional: true}
    on:
      SYNCED: moveFolder
      SKIPPED: moveFolder
      STOP: notArchived
  moveFolder:
    meta: {label: Move the change to the archive, hooks: [change.archive.completed]}
    on:
      MOVED: archived
  archived:
    type: final
  notArchived:
    type: final
```

<!-- flow-diagram:openspec-archive:start -->
```mermaid
stateDiagram-v2
  checkComplete : Check artifacts and tasks
  start : Start writing
  syncSpecs : Merge spec deltas into the accepted specs<br/>optional
  moveFolder : Move the change to the archive
  [*] --> checkComplete
  checkComplete --> start : COMPLETE
  checkComplete --> notArchived : STOP
  start --> syncSpecs : STARTED
  syncSpecs --> moveFolder : SYNCED
  syncSpecs --> moveFolder : SKIPPED
  syncSpecs --> notArchived : STOP
  moveFolder --> archived : MOVED
  archived --> [*]
  notArchived --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class checkComplete,start,syncSpecs,moveFolder openspec
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:openspec-archive:end -->
