---
type: flow
---
# The direct route

Small work that needs no plan: a typo, a link, a plan entry. It does not go through an OpenSpec change, so no OpenSpec hook applies to it.

## Today

Automa takes no part in the work itself: the actor makes the change, commits it and integrates it, and the only trace is the commit. No Automa command or record is involved. Where a project runs `automa decision check`, it passes a direct change unless the change touches the folder of a change that needs acceptance, which includes an archived one. One step needs no diagram.

## Target

> **Draft.** The target is not accepted until every flow has been reviewed. Open: when the record command runs a second time before the commit, the new record should replace the first; that is not decided.

The direct route leaves one record, which makes taking it a recorded choice ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). After making the change, the actor runs one Automa command, which writes the reason for the change and the paths that changed. The record is committed with the change. That is one command and no question to a judge.

The [flow check](closure.md#the-flow-check) does not run on this route. It finds a direct change without a record in the closure of the next tracked change, and wherever the project runs its checks. Work that turns out to need a plan becomes a [tracked change](tracked-change.md) before any record is written.

```yaml flow
id: direct-target
initial: change
meta: {by: actor}
states:
  change:
    meta: {label: Make the change, trace: none, next: CHANGED}
    on:
      CHANGED: recordDirect
  recordDirect:
    meta: {label: "Record: direct change", by: automa, record: direct}
    on:
      DIRECT_RECORDED: integrate
  integrate:
    meta: {label: Commit with the record and integrate, trace: "the commit is on the integration branch"}
    on:
      INTEGRATED: integrated
  integrated:
    type: final
```

<!-- flow-diagram:direct-target:start -->
```mermaid
stateDiagram-v2
  change : Make the change
  recordDirect : Record: direct change<br/>record: direct
  integrate : Commit with the record and integrate
  [*] --> change
  change --> recordDirect : CHANGED
  recordDirect --> integrate : DIRECT_RECORDED
  integrate --> integrated : INTEGRATED
  integrated --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class recordDirect automa
  class change,integrate actor
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:direct-target:end -->
