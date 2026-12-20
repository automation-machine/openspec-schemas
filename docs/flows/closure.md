---
type: flow
---
# Closure

What happens after the judge accepts a result. Acceptance authorizes the archive and the integration together ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)). The [tracked route](tracked-change.md) uses closure as a subflow for all three schemas.

If the result changes after acceptance, the judge is asked again and closure waits where it is ([asking again](README.md#asking-again)).

## Today

OpenSpec archives the change: it merges the spec changes into the accepted specs and moves the change folder. The actor repairs the links inside the archived change, which now sits one folder deeper. For delivered behavior with evidence enabled, the actor collects fresh evidence, because the archive is a new commit. `automa decision check` confirms that what is about to land is what the judge accepted, and the change is integrated by push or by pull request, as `acceptance.integration` says. When the integration branch has moved in the meantime, the actor merges it and the check runs again; it then fails because the base moved, and the judge is asked again.

After acceptance only files under `openspec/specs/` and `openspec/changes/`, decision files and review records may change. The installed guidance also asks the actor to keep useful lessons and to reassess plan items at closure, and either edit makes the check fail; the guidance contradicts itself on both. A failed or partial archive is handled by the guidance and is not drawn.

```yaml flow
id: closure
initial: archive
meta: {by: automa}
states:
  archive:
    meta: {label: Archive the change, by: openspec, phase: archive, hook: operations.archive, trace: "a commit adds the change under openspec/changes/archive/"}
    on:
      ARCHIVED: repairLinks
  repairLinks:
    meta: {label: Repair links inside the archived change, trace: none, next: LINKS_REPAIRED}
    on:
      LINKS_REPAIRED: refreshEvidence
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: acceptanceCheck
  acceptanceCheck:
    meta: {label: Check that the accepted result lands, command: automa decision check, trace: none, next: PASSED}
    on:
      PASSED: integrate
  integrate:
    meta: {label: Push or open a pull request, setting: acceptance.integration, trace: "the archive commit is on the integration branch"}
    on:
      INTEGRATED: integrated
      BRANCH_MOVED: acceptanceCheck
  integrated:
    type: final
```

<!-- flow-diagram:closure:start -->
```mermaid
stateDiagram-v2
  archive : Archive the change
  repairLinks : Repair links inside the archived change
  refreshEvidence : Collect fresh evidence<br/>optional
  acceptanceCheck : Check that the accepted result lands
  integrate : Push or open a pull request
  [*] --> archive
  archive --> repairLinks : ARCHIVED
  repairLinks --> refreshEvidence : LINKS_REPAIRED
  refreshEvidence --> acceptanceCheck : REFRESHED
  acceptanceCheck --> integrate : PASSED
  integrate --> integrated : INTEGRATED
  integrate --> acceptanceCheck : BRANCH_MOVED
  integrated --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class repairLinks,refreshEvidence,acceptanceCheck,integrate automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure:end -->

## Target

> **Draft.** The target shows the shape of the flow: its steps, its control points and where records are written. How the records and the flow check work underneath is not settled; milestone 6.3 of [the change engine plan](../plans/change-engine.md) designs it with a prototype, and the target is corrected from what that shows. Also open: what the flow check means for a pull request that is changed while it waits for its merge, and what a judge's request for changes means after the archive.

The archive leaves a record at each of OpenSpec's two archive hooks ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). The first notes that the result was accepted and the tasks were done at that moment. The second notes what the archive changed, such as the accepted specs, and is the last record of the run. After it come only [bookkeeping](README.md#work-and-bookkeeping): the link repair inside the change's own folder, and fresh evidence. Lessons and plan updates are work, so they are written before acceptance, in apply, and not here.

[The flow check](#the-flow-check) then runs, and a judge decides on what it finds. Closure ends when the change is pushed or its pull request is opened. [Cleaning up](#cleaning-up) is not a step of closure.

```yaml flow
id: closure-target
initial: recordArchiveStart
meta: {by: automa}
states:
  recordArchiveStart:
    meta: {label: "Record: archive started", hook: change.archive.before, record: change.archive.before}
    on:
      ARCHIVE_START_RECORDED: archive
  archive:
    meta: {label: Archive the change, by: openspec, hook: operations.archive, trace: none, next: ARCHIVED}
    on:
      ARCHIVED: recordArchiveEnd
  recordArchiveEnd:
    meta: {label: "Record: archive completed", hook: change.archive.completed, record: change.archive.completed}
    on:
      ARCHIVE_END_RECORDED: repairLinks
  repairLinks:
    meta: {label: Repair links inside the archived change, trace: none, next: LINKS_REPAIRED}
    on:
      LINKS_REPAIRED: refreshEvidence
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: flowCheck
  flowCheck:
    meta: {label: Check the run against its records, command: automa flow check}
    on:
      NO_FINDINGS: integrate
      FINDINGS: decideFindings
  decideFindings:
    meta: {label: Decide on the findings, kind: judge, decisionPoint: flow-findings, setting: decisionPoints.flow-findings.policy}
    on:
      WAIVE: integrate
      REVERT: rejected
  integrate:
    meta: {label: Push or open a pull request, setting: acceptance.integration, trace: "the archive commit is on the integration branch"}
    on:
      INTEGRATED: integrated
      BRANCH_MOVED: flowCheck
  integrated:
    type: final
  rejected:
    type: final
```

<!-- flow-diagram:closure-target:start -->
```mermaid
stateDiagram-v2
  recordArchiveStart : Record: archive started<br/>record: change.archive.before
  archive : Archive the change
  recordArchiveEnd : Record: archive completed<br/>record: change.archive.completed
  repairLinks : Repair links inside the archived change
  refreshEvidence : Collect fresh evidence<br/>optional
  flowCheck : Check the run against its records
  decideFindings : Decide on the findings<br/>decision point: flow-findings
  integrate : Push or open a pull request
  [*] --> recordArchiveStart
  recordArchiveStart --> archive : ARCHIVE_START_RECORDED
  archive --> recordArchiveEnd : ARCHIVED
  recordArchiveEnd --> repairLinks : ARCHIVE_END_RECORDED
  repairLinks --> refreshEvidence : LINKS_REPAIRED
  refreshEvidence --> flowCheck : REFRESHED
  flowCheck --> integrate : NO_FINDINGS
  flowCheck --> decideFindings : FINDINGS
  decideFindings --> integrate : WAIVE
  decideFindings --> rejected : REVERT
  integrate --> integrated : INTEGRATED
  integrate --> flowCheck : BRANCH_MOVED
  integrated --> [*]
  rejected --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class recordArchiveStart,recordArchiveEnd,repairLinks,refreshEvidence,flowCheck,integrate automa
  class decideFindings judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-target:end -->

## The flow check

> **Draft.** Nothing of this exists today, and its design is the subject of milestone 6.3. What is written here is what the flows need from it.

The flow check is a command that compares a range of commits with the records in it and with the repository ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). The command reports and blocks nothing. It runs in closure, where the flow then waits for a judge, and wherever the project chooses to run it, such as its own CI ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../decisions/047-report-and-guide-enforcement-is-the-projects.md)).

When the check finds something in closure, a judge decides from a decision request with the findings as evidence ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)). The drawing offers two answers: waive, where the work stands and the judge's reason is recorded, and revert, where the work does not stay on the integration branch. A result that changed after it was accepted is not a finding for this judge: the judge who accepted is asked again ([asking again](README.md#asking-again)).

Not settled, and not to be read from the drawing:

- how the check finds a change that was integrated without a record, in a way that works in every clone and whatever the order of integration;
- whether a record notes the content of each path or only its name;
- what revert covers when a finding concerns something other than the change being closed;
- which reports are findings at all, for example a change created with OpenSpec's command alone;
- where a waiver is kept, so that a later check does not report the same thing again.

## Cleaning up

Removing a finished change's branch and worktree is one command, `automa cleanup`, and not a step of closure, because a pull request may wait for its merge long after closure has ended. `automa cleanup` removes only what it can prove is finished ([Decision 056: Cleanup removes only what it can prove is finished](../decisions/056-cleanup-removes-only-what-it-can-prove-is-finished.md)), so it is safe to run at any time. It runs right after a push, and again when the next change is created, through Automa's action at OpenSpec's `change.create.before` hook; that catches a pull request merged in the meantime. Offline or without a remote it removes nothing and says why. `cleanup.enabled` turns it off.

Automa installs no Git hook for this. A hook lives in each clone and is not shared through the repository, so it could not reach every user, and many projects already manage their hooks with a tool of their own. A user who wants cleanup right after a pull can call `automa cleanup` from their own `post-merge` hook, and the host can delete the remote branch of a merged pull request itself.

> **Draft.** Cleanup when a change is created is not built. Today the command cleans up one branch, the one named or the current one, so it needs a way to find every finished branch. It proves a squash or rebase merge only through GitHub. Cleanup after a push is in Automa's current source and not yet in the 0.9.0 guidance installed in this repository.

