---
type: flow
---
# The direct route

Small work that needs no plan: a typo, a link, a plan entry. It does not go through an OpenSpec change, so no OpenSpec phase or hook applies to it.

## Today

Automa takes no part. The actor changes, verifies, commits and integrates, and the only trace is the commit.

```yaml flow
id: direct
initial: change
meta: {by: actor}
states:
  change:
    meta: {label: Make the change, trace: none, next: CHANGED}
    on:
      CHANGED: verify
      NEEDS_A_PLAN: becameTracked
  verify:
    meta: {label: Verify it, trace: none, next: VERIFIED}
    on:
      VERIFIED: integrate
      FAILED: change
  integrate:
    meta: {label: Commit and integrate, trace: "the commit is on the integration branch"}
    on:
      INTEGRATED: integrated
  integrated:
    type: final
  becameTracked:
    type: final
```

<!-- flow-diagram:direct:start -->
```mermaid
stateDiagram-v2
  change : Make the change
  verify : Verify it
  integrate : Commit and integrate
  [*] --> change
  change --> verify : CHANGED
  change --> becameTracked : NEEDS_A_PLAN
  verify --> integrate : VERIFIED
  verify --> change : FAILED
  integrate --> integrated : INTEGRATED
  integrated --> [*]
  becameTracked --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class change,verify,integrate actor
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:direct:end -->

## Target

> **Draft.** The target is not accepted. It rests on open questions of the investigation that established these flows, and it is reviewed and simplified one flow at a time.

The direct route leaves one record, which makes taking it a recorded choice ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). An Automa command writes the record after the change is made and before it is committed: the reason for the change and the paths that changed. The record is committed with the change, and the [flow check](flow-check.md) runs on the commit before it is integrated. The flow check's exit for a result that changed after acceptance cannot occur here, because a direct run has no acceptance; it is drawn only so that every exit of the subflow has a place to go.

```yaml flow
id: direct-target
initial: change
meta: {by: actor}
states:
  change:
    meta: {label: Make the change, trace: none, next: CHANGED}
    on:
      CHANGED: verify
      NEEDS_A_PLAN: becameTracked
  verify:
    meta: {label: Verify it, trace: none, next: VERIFIED}
    on:
      VERIFIED: record
      FAILED: change
  record:
    meta: {label: Record the reason and the changed paths, by: automa, record: direct}
    on:
      RECORDED: commit
  commit:
    meta: {label: Commit the change with its record, trace: none, next: COMMITTED}
    on:
      COMMITTED: flowCheck
  flowCheck:
    meta: {label: Check the flow, by: automa, subflow: flow-check}
    on:
      CLEAR: integrate
      RESULT_CHANGED: change
      REVERTED: reverted
  integrate:
    meta: {label: Integrate, trace: "the commit is on the integration branch"}
    on:
      INTEGRATED: integrated
  integrated:
    type: final
  becameTracked:
    type: final
  reverted:
    type: final
```

<!-- flow-diagram:direct-target:start -->
```mermaid
stateDiagram-v2
  change : Make the change
  verify : Verify it
  record : Record the reason and the changed paths<br/>record: direct
  commit : Commit the change with its record
  flowCheck : Check the flow<br/>subflow: flow-check
  integrate : Integrate
  [*] --> change
  change --> verify : CHANGED
  change --> becameTracked : NEEDS_A_PLAN
  verify --> record : VERIFIED
  verify --> change : FAILED
  record --> commit : RECORDED
  commit --> flowCheck : COMMITTED
  flowCheck --> integrate : CLEAR
  flowCheck --> change : RESULT_CHANGED
  flowCheck --> reverted : REVERTED
  integrate --> integrated : INTEGRATED
  integrated --> [*]
  becameTracked --> [*]
  reverted --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class record,flowCheck automa
  class change,verify,commit,integrate actor
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:direct-target:end -->
