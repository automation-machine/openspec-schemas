---
type: flow
---
# Closure

What happens after the judge accepts a result. Acceptance authorizes the archive and the integration together ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)). The [tracked route](tracked-change.md) uses closure as a subflow for all three schemas.

## Today

OpenSpec archives the change. The actor then repairs the links inside the archived change, which now sits one folder deeper, and for a Delivery change collects fresh evidence, because the archive is a new commit. `automa decision check` confirms that what is about to land is what was accepted. The change is integrated by push or by pull request, and the finished branch and worktree are removed.

If the result changed after acceptance, the judge is asked again. Before the archive, that leads back to the control point of the tracked route. After the archive, the judge accepts the changed result here, because a change cannot be archived twice.

After acceptance only the change's own files may change: the archived change, the accepted specs, decision files and review records. The installed guidance also asks the actor to keep useful lessons at closure, and a learning note written then makes the acceptance check fail; the guidance contradicts itself on this point. The cleanup step is in Automa's current source and not yet in the 0.9.0 guidance installed in this repository.

```yaml flow
id: closure
initial: archive
meta: {by: automa}
states:
  archive:
    meta: {label: Archive the change, by: openspec, phase: archive, hook: operations.archive, trace: "a commit adds the change under openspec/changes/archive/"}
    on:
      ARCHIVED: closeOut
      RESULT_CHANGED: resultChanged
  closeOut:
    meta: {label: Repair links inside the archived change, trace: none, next: CLOSED_OUT}
    on:
      CLOSED_OUT: refreshEvidence
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: acceptanceCheck
  acceptanceCheck:
    meta: {label: Check that the accepted result lands, command: automa decision check, trace: none, next: PASSED}
    on:
      PASSED: integrate
      RESULT_CHANGED: acceptAgain
  acceptAgain:
    meta: {label: Accept the changed result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered again"}
    on:
      ACCEPT: acceptanceCheck
      REQUEST_CHANGES: closeOut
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
  resultChanged:
    type: final
```

<!-- flow-diagram:closure:start -->
```mermaid
stateDiagram-v2
  archive : Archive the change
  closeOut : Repair links inside the archived change
  refreshEvidence : Collect fresh evidence<br/>optional
  acceptanceCheck : Check that the accepted result lands
  acceptAgain : Accept the changed result<br/>decision point: accept-change
  integrate : Push or open a pull request
  cleanup : Remove the finished branch and worktree
  [*] --> archive
  archive --> closeOut : ARCHIVED
  archive --> resultChanged : RESULT_CHANGED
  closeOut --> refreshEvidence : CLOSED_OUT
  refreshEvidence --> acceptanceCheck : REFRESHED
  acceptanceCheck --> integrate : PASSED
  acceptanceCheck --> acceptAgain : RESULT_CHANGED
  acceptAgain --> acceptanceCheck : ACCEPT
  acceptAgain --> closeOut : REQUEST_CHANGES
  integrate --> cleanup : INTEGRATED
  cleanup --> integrated : CLEANED
  integrated --> [*]
  resultChanged --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class closeOut,refreshEvidence,acceptanceCheck,integrate,cleanup automa
  class acceptAgain judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure:end -->

## Target

Two things change, both decided in [Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md).

- **The archive leaves two records,** drawn as [the archive in the target](#the-archive-in-the-target).
- **The [flow check](flow-check.md) runs before integration.** It includes today's acceptance check as one of its cases. A result that changed after acceptance still goes to the judge for a new acceptance, as Decision 064 requires.

Two steps are kept from today and come after the last record: repairing links and collecting fresh evidence. Decision 062 says that work after the archive, such as learning notes, needs a run of its own. Until that is settled, whatever these two steps change is not explained by a record: the flow check would report it, or the actor would record it as a direct run. Whether the last record should instead come after the closing edits is an open question of the investigation that established these flows; it would amend Decision 062.

```yaml flow
id: closure-target
initial: archive
meta: {by: automa}
states:
  archive:
    meta: {label: Archive the change, by: openspec, phase: archive, subflow: archive-target}
    on:
      ARCHIVED: closeOut
      RESULT_CHANGED: resultChanged
  closeOut:
    meta: {label: Repair links inside the archived change, trace: none, next: CLOSED_OUT}
    on:
      CLOSED_OUT: refreshEvidence
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: flowCheck
  flowCheck:
    meta: {label: Check the flow, subflow: flow-check}
    on:
      CLEAR: integrate
      RESULT_CHANGED: acceptAgain
      REVERTED: reverted
  acceptAgain:
    meta: {label: Accept the changed result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered again"}
    on:
      ACCEPT: flowCheck
      REQUEST_CHANGES: closeOut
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
  resultChanged:
    type: final
  reverted:
    type: final
```

<!-- flow-diagram:closure-target:start -->
```mermaid
stateDiagram-v2
  archive : Archive the change<br/>subflow: archive-target
  closeOut : Repair links inside the archived change
  refreshEvidence : Collect fresh evidence<br/>optional
  flowCheck : Check the flow<br/>subflow: flow-check
  acceptAgain : Accept the changed result<br/>decision point: accept-change
  integrate : Push or open a pull request
  cleanup : Remove the finished branch and worktree
  [*] --> archive
  archive --> closeOut : ARCHIVED
  archive --> resultChanged : RESULT_CHANGED
  closeOut --> refreshEvidence : CLOSED_OUT
  refreshEvidence --> flowCheck : REFRESHED
  flowCheck --> integrate : CLEAR
  flowCheck --> acceptAgain : RESULT_CHANGED
  flowCheck --> reverted : REVERTED
  acceptAgain --> flowCheck : ACCEPT
  acceptAgain --> closeOut : REQUEST_CHANGES
  integrate --> cleanup : INTEGRATED
  cleanup --> integrated : CLEANED
  integrated --> [*]
  resultChanged --> [*]
  reverted --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class closeOut,refreshEvidence,flowCheck,integrate,cleanup automa
  class acceptAgain judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-target:end -->

### The archive in the target

OpenSpec's archive, with a record at each of its two hooks. The first record notes that the result was accepted and the tasks were done at that moment. The second notes what the archive changed, such as the accepted specs.

```yaml flow
id: archive-target
initial: start
meta: {by: openspec}
states:
  start:
    meta: {label: Record the start, by: automa, hook: change.archive.before, record: change.archive.before}
    on:
      ARCHIVE_STARTED: move
      RESULT_CHANGED: resultChanged
  move:
    meta: {label: Merge the specs and move the change, hook: operations.archive, trace: none, next: MOVED}
    on:
      MOVED: record
  record:
    meta: {label: Record the archive, by: automa, hook: change.archive.completed, record: change.archive.completed}
    on:
      ARCHIVE_RECORDED: archived
  archived:
    type: final
  resultChanged:
    type: final
```

<!-- flow-diagram:archive-target:start -->
```mermaid
stateDiagram-v2
  start : Record the start<br/>record: change.archive.before
  move : Merge the specs and move the change
  record : Record the archive<br/>record: change.archive.completed
  [*] --> start
  start --> move : ARCHIVE_STARTED
  start --> resultChanged : RESULT_CHANGED
  move --> record : MOVED
  record --> archived : ARCHIVE_RECORDED
  archived --> [*]
  resultChanged --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class move openspec
  class start,record automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:archive-target:end -->
