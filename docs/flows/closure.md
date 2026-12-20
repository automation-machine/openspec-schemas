---
type: flow
---
# Closure

What happens after the judge accepts a result. Acceptance authorizes the archive and the integration together ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)). The [tracked route](tracked-change.md) uses closure as a subflow for all three schemas.

Closure has three steps, and each is a subflow. The three steps are the same today and in the target; what changes is inside the first two.

```yaml flow
id: closure
initial: archive
meta: {by: automa}
states:
  archive:
    meta: {label: Archive the change, by: openspec, subflow: closure-archive, subflowTarget: closure-archive-target}
    on:
      ARCHIVED: confirm
      RESULT_CHANGED: resultChanged
  confirm:
    meta: {label: Confirm what lands, subflow: closure-confirm, subflowTarget: closure-confirm-target}
    on:
      CONFIRMED: integrate
      REVERTED: reverted
  integrate:
    meta: {label: Integrate and clean up, subflow: closure-integrate}
    on:
      INTEGRATED: integrated
  integrated:
    type: final
  resultChanged:
    type: final
  reverted:
    type: final
```

<!-- flow-diagram:closure:start -->
```mermaid
stateDiagram-v2
  archive : Archive the change<br/>subflow: closure-archive, target: closure-archive-target
  confirm : Confirm what lands<br/>subflow: closure-confirm, target: closure-confirm-target
  integrate : Integrate and clean up<br/>subflow: closure-integrate
  [*] --> archive
  archive --> confirm : ARCHIVED
  archive --> resultChanged : RESULT_CHANGED
  confirm --> integrate : CONFIRMED
  confirm --> reverted : REVERTED
  integrate --> integrated : INTEGRATED
  integrated --> [*]
  resultChanged --> [*]
  reverted --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class confirm,integrate automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure:end -->

Closure ends in one of three ways. `integrated`: the change is on the integration branch. `resultChanged`: the result changed after acceptance and before the archive, so the tracked route asks the judge again. `reverted`: a judge took the work out after the flow check; this end exists only in the target.

## Archive the change

### Today

OpenSpec archives the change: it merges the spec changes into the accepted specs and moves the change folder. The actor then repairs the links inside the archived change, which now sits one folder deeper.

```yaml flow
id: closure-archive
initial: archive
meta: {by: openspec}
states:
  archive:
    meta: {label: Merge the specs and move the change, phase: archive, hook: operations.archive, trace: "a commit adds the change under openspec/changes/archive/"}
    on:
      ARCHIVED: repairLinks
      RESULT_CHANGED: resultChanged
  repairLinks:
    meta: {label: Repair links inside the archived change, by: automa, trace: none, next: LINKS_REPAIRED}
    on:
      LINKS_REPAIRED: archived
  archived:
    type: final
  resultChanged:
    type: final
```

<!-- flow-diagram:closure-archive:start -->
```mermaid
stateDiagram-v2
  archive : Merge the specs and move the change
  repairLinks : Repair links inside the archived change
  [*] --> archive
  archive --> repairLinks : ARCHIVED
  archive --> resultChanged : RESULT_CHANGED
  repairLinks --> archived : LINKS_REPAIRED
  archived --> [*]
  resultChanged --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class repairLinks automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-archive:end -->

### Target

> **Draft.** Not accepted. Open: whether the second record comes before or after the link repair (question 1 of the investigation that established these flows).

The archive leaves a record at each of OpenSpec's two archive hooks ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). The first notes that the result was accepted and the tasks were done at that moment. The second notes what the archive changed, such as the accepted specs. The link repair comes after the second record, so no record explains it; Decision 062 says work after the archive needs a run of its own.

```yaml flow
id: closure-archive-target
initial: recordStart
meta: {by: openspec}
states:
  recordStart:
    meta: {label: Record the start, by: automa, hook: change.archive.before, record: change.archive.before}
    on:
      ARCHIVE_STARTED: archive
      RESULT_CHANGED: resultChanged
  archive:
    meta: {label: Merge the specs and move the change, phase: archive, hook: operations.archive, trace: none, next: MOVED}
    on:
      MOVED: recordEnd
  recordEnd:
    meta: {label: Record the archive, by: automa, hook: change.archive.completed, record: change.archive.completed}
    on:
      ARCHIVE_RECORDED: repairLinks
  repairLinks:
    meta: {label: Repair links inside the archived change, by: automa, trace: none, next: LINKS_REPAIRED}
    on:
      LINKS_REPAIRED: archived
  archived:
    type: final
  resultChanged:
    type: final
```

<!-- flow-diagram:closure-archive-target:start -->
```mermaid
stateDiagram-v2
  recordStart : Record the start<br/>record: change.archive.before
  archive : Merge the specs and move the change
  recordEnd : Record the archive<br/>record: change.archive.completed
  repairLinks : Repair links inside the archived change
  [*] --> recordStart
  recordStart --> archive : ARCHIVE_STARTED
  recordStart --> resultChanged : RESULT_CHANGED
  archive --> recordEnd : MOVED
  recordEnd --> repairLinks : ARCHIVE_RECORDED
  repairLinks --> archived : LINKS_REPAIRED
  archived --> [*]
  resultChanged --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class recordStart,recordEnd,repairLinks automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-archive-target:end -->

## Confirm what lands

### Today

For a Delivery change the actor collects fresh evidence, because the archive is a new commit. `automa decision check` then confirms that what is about to land is what the judge accepted. If the result changed after the archive, the judge accepts the changed result here, because a change cannot be archived twice.

After acceptance only the change's own files may change: the archived change, the accepted specs, decision files and review records. The installed guidance also asks the actor to keep useful lessons at closure, and a learning note written then makes the check fail; the guidance contradicts itself on this point.

```yaml flow
id: closure-confirm
initial: refreshEvidence
meta: {by: automa}
states:
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: acceptanceCheck
  acceptanceCheck:
    meta: {label: Check that the accepted result lands, command: automa decision check, trace: none, next: PASSED}
    on:
      PASSED: confirmed
      RESULT_CHANGED: acceptAgain
  acceptAgain:
    meta: {label: Accept the changed result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered again"}
    on:
      ACCEPT: acceptanceCheck
      REQUEST_CHANGES: refreshEvidence
  confirmed:
    type: final
```

<!-- flow-diagram:closure-confirm:start -->
```mermaid
stateDiagram-v2
  refreshEvidence : Collect fresh evidence<br/>optional
  acceptanceCheck : Check that the accepted result lands
  acceptAgain : Accept the changed result<br/>decision point: accept-change
  [*] --> refreshEvidence
  refreshEvidence --> acceptanceCheck : REFRESHED
  acceptanceCheck --> confirmed : PASSED
  acceptanceCheck --> acceptAgain : RESULT_CHANGED
  acceptAgain --> acceptanceCheck : ACCEPT
  acceptAgain --> refreshEvidence : REQUEST_CHANGES
  confirmed --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class refreshEvidence,acceptanceCheck automa
  class acceptAgain judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-confirm:end -->

### Target

> **Draft.** Not accepted. Open: whether a result that changed after the archive needs a new acceptance or can be settled as a flow finding (question 2), and what revert means for an archived change (question 5).

The [flow check](flow-check.md) takes the place of the acceptance check, which becomes one of its cases. A result that changed after acceptance still goes to the judge for a new acceptance, as Decision 064 requires.

```yaml flow
id: closure-confirm-target
initial: refreshEvidence
meta: {by: automa}
states:
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: flowCheck
  flowCheck:
    meta: {label: Check the flow, subflow: flow-check}
    on:
      CLEAR: confirmed
      RESULT_CHANGED: acceptAgain
      REVERTED: reverted
  acceptAgain:
    meta: {label: Accept the changed result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered again"}
    on:
      ACCEPT: flowCheck
      REQUEST_CHANGES: refreshEvidence
  confirmed:
    type: final
  reverted:
    type: final
```

<!-- flow-diagram:closure-confirm-target:start -->
```mermaid
stateDiagram-v2
  refreshEvidence : Collect fresh evidence<br/>optional
  flowCheck : Check the flow<br/>subflow: flow-check
  acceptAgain : Accept the changed result<br/>decision point: accept-change
  [*] --> refreshEvidence
  refreshEvidence --> flowCheck : REFRESHED
  flowCheck --> confirmed : CLEAR
  flowCheck --> acceptAgain : RESULT_CHANGED
  flowCheck --> reverted : REVERTED
  acceptAgain --> flowCheck : ACCEPT
  acceptAgain --> refreshEvidence : REQUEST_CHANGES
  confirmed --> [*]
  reverted --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class refreshEvidence,flowCheck automa
  class acceptAgain judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-confirm-target:end -->

## Integrate and clean up

The same today and in the target. The change is integrated by push or by pull request, as `acceptance.integration` says, and `automa cleanup` removes the finished branch and worktree. The cleanup step is in Automa's current source and not yet in the 0.9.0 guidance installed in this repository.

```yaml flow
id: closure-integrate
initial: integrate
meta: {by: automa}
states:
  integrate:
    meta: {label: Push or open a pull request, setting: acceptance.integration, trace: "the archive commit is on the integration branch"}
    on:
      INTEGRATED: cleanup
  cleanup:
    meta: {label: Remove the finished branch and worktree, setting: cleanup.enabled, command: automa cleanup, trace: none, next: CLEANED}
    on:
      CLEANED: integrated
  integrated:
    type: final
```

<!-- flow-diagram:closure-integrate:start -->
```mermaid
stateDiagram-v2
  integrate : Push or open a pull request
  cleanup : Remove the finished branch and worktree
  [*] --> integrate
  integrate --> cleanup : INTEGRATED
  cleanup --> integrated : CLEANED
  integrated --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class integrate,cleanup automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-integrate:end -->
