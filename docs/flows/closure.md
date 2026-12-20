---
type: flow
---
# Closure

What happens after the judge accepts a result. Acceptance authorizes the archive and the integration together ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)). The [tracked route](tracked-change.md) uses closure as a subflow for all three schemas.

## Today

OpenSpec archives the change. The actor then repairs the links inside the archived change, which now sits one folder deeper, and for a Delivery change collects fresh evidence, because the archive is a new commit. `automa decision check` confirms that what is about to land is what was accepted. If the result changed after acceptance, the judge is asked again: before the archive that leads back to the control point of the tracked route, and after the archive the judge accepts the changed result here, because the change cannot be archived twice. The change is integrated by push or by pull request, and the finished branch and worktree are removed.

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
    meta: {label: "Repair links, keep lessons", trace: none, next: CLOSED_OUT}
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
  closeOut : Repair links, keep lessons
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
  classDef openspec fill:#dcfce7,stroke:#166534,color:#052e16
  classDef automa fill:#dbeafe,stroke:#1e40af,color:#0b1b3f
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class closeOut,refreshEvidence,acceptanceCheck,integrate,cleanup automa
  class acceptAgain judge
```
<!-- flow-diagram:closure:end -->

## Target

The archive gets a record before and after ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). The first notes that the result was accepted and the tasks were done. The second is written after the closing edits, so that it sees everything closure changed; OpenSpec has no hook after `change.archive.completed`, and the instruction Automa attaches to that hook therefore says to finish the closing edits first. The [flow check](flow-check.md) replaces the acceptance check, which becomes one of its cases.

```yaml flow
id: closure-target
initial: startArchive
meta: {by: automa}
states:
  startArchive:
    meta: {label: Start the archive, by: openspec, phase: archive, hook: change.archive.before, record: change.archive.before}
    on:
      ARCHIVE_STARTED: archive
      RESULT_CHANGED: resultChanged
  archive:
    meta: {label: Archive the change, by: openspec, phase: archive, hook: operations.archive, trace: none, next: ARCHIVED}
    on:
      ARCHIVED: closeOut
  closeOut:
    meta: {label: "Repair links, keep lessons", trace: none, next: CLOSED_OUT}
    on:
      CLOSED_OUT: recordClosed
  recordClosed:
    meta: {label: Record what closure changed, by: openspec, hook: change.archive.completed, record: change.archive.completed}
    on:
      RECORDED: refreshEvidence
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: flowCheck
  flowCheck:
    meta: {label: Check the flow, subflow: flow-check}
    on:
      CLEAR: integrate
      REVERTED: reverted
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
  startArchive : Start the archive<br/>record: change.archive.before
  archive : Archive the change
  closeOut : Repair links, keep lessons
  recordClosed : Record what closure changed<br/>record: change.archive.completed
  refreshEvidence : Collect fresh evidence<br/>optional
  flowCheck : Check the flow<br/>subflow: flow-check
  integrate : Push or open a pull request
  cleanup : Remove the finished branch and worktree
  [*] --> startArchive
  startArchive --> archive : ARCHIVE_STARTED
  startArchive --> resultChanged : RESULT_CHANGED
  archive --> closeOut : ARCHIVED
  closeOut --> recordClosed : CLOSED_OUT
  recordClosed --> refreshEvidence : RECORDED
  refreshEvidence --> flowCheck : REFRESHED
  flowCheck --> integrate : CLEAR
  flowCheck --> reverted : REVERTED
  integrate --> cleanup : INTEGRATED
  cleanup --> integrated : CLEANED
  integrated --> [*]
  resultChanged --> [*]
  reverted --> [*]
  classDef openspec fill:#dcfce7,stroke:#166534,color:#052e16
  classDef automa fill:#dbeafe,stroke:#1e40af,color:#0b1b3f
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class startArchive,archive,recordClosed openspec
  class closeOut,refreshEvidence,flowCheck,integrate,cleanup automa
```
<!-- flow-diagram:closure-target:end -->
