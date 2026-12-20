---
type: flow
---
# Closure

What happens after the judge accepts a result. Acceptance authorizes the archive and the integration together ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)). The [tracked route](tracked-change.md) uses closure as a subflow for all three schemas.

If the result changes after acceptance, the judge is asked again and closure waits where it is ([asking again](README.md#asking-again)).

## Today

OpenSpec archives the change: it merges the spec changes into the accepted specs and moves the change folder. The actor repairs the links inside the archived change, which now sits one folder deeper. For a change with tasks, the actor collects fresh evidence, because the archive is a new commit. `automa decision check` confirms that what is about to land is what the judge accepted, and the change is integrated by push or by pull request, as `acceptance.integration` says. When the integration branch has moved in the meantime, the actor merges it and the check runs again.

After acceptance only files under `openspec/`, decision files and review records may change. The installed guidance also asks the actor to keep useful lessons and to reassess plan items at closure, and either edit makes the check fail; the guidance contradicts itself on both. A failed or partial archive is handled by the guidance and is not drawn.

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

> **Draft.** Not accepted. The order below, with the closing edits before the last record, amends [Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md), which said that work after the archive needs a run of its own.

The archive leaves a record at each of OpenSpec's two archive hooks. The first notes that the result was accepted and the tasks were done at that moment. The second is written when the closing edits are finished, so it sees everything closure changed: Automa's instruction at `change.archive.completed` says to finish the closing edits and then record. Fresh evidence comes after the last record, because it is bound to the final commit; the review records it writes are [bookkeeping, not work](README.md#work-and-bookkeeping). The [flow check](flow-check.md) runs before integration and includes today's acceptance check as one of its cases.

Closure ends when the change is pushed or its pull request is opened. [Cleaning up](#cleaning-up) is a flow of its own.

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
    meta: {label: Archive the change, by: openspec, phase: archive, hook: operations.archive, trace: none, next: ARCHIVED}
    on:
      ARCHIVED: closingEdits
  closingEdits:
    meta: {label: "Finish the closing edits: links and lessons", trace: none, next: EDITS_DONE}
    on:
      EDITS_DONE: recordArchiveEnd
  recordArchiveEnd:
    meta: {label: "Record: archive completed", hook: change.archive.completed, record: change.archive.completed}
    on:
      ARCHIVE_END_RECORDED: refreshEvidence
  refreshEvidence:
    meta: {label: Collect fresh evidence, optional: true, setting: features.evidence, trace: none, next: REFRESHED}
    on:
      REFRESHED: flowCheck
  flowCheck:
    meta: {label: Check the flow, subflow: flow-check}
    on:
      CLEAR: integrate
      REJECTED: rejected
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
  closingEdits : Finish the closing edits: links and lessons
  recordArchiveEnd : Record: archive completed<br/>record: change.archive.completed
  refreshEvidence : Collect fresh evidence<br/>optional
  flowCheck : Check the flow<br/>subflow: flow-check
  integrate : Push or open a pull request
  [*] --> recordArchiveStart
  recordArchiveStart --> archive : ARCHIVE_START_RECORDED
  archive --> closingEdits : ARCHIVED
  closingEdits --> recordArchiveEnd : EDITS_DONE
  recordArchiveEnd --> refreshEvidence : ARCHIVE_END_RECORDED
  refreshEvidence --> flowCheck : REFRESHED
  flowCheck --> integrate : CLEAR
  flowCheck --> rejected : REJECTED
  integrate --> integrated : INTEGRATED
  integrate --> flowCheck : BRANCH_MOVED
  integrated --> [*]
  rejected --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class archive openspec
  class recordArchiveStart,closingEdits,recordArchiveEnd,refreshEvidence,flowCheck,integrate automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:closure-target:end -->

## Cleaning up

Removing a finished change's branch and worktree is not a step of closure, because a pull request may wait for its merge long after closure has ended. `automa cleanup` removes only what it can prove is finished ([Decision 056: Cleanup removes only what it can prove is finished](../decisions/056-cleanup-removes-only-what-it-can-prove-is-finished.md)), so it is safe to run at any time. It runs right after a push, and again as the first step of [intake](intake-and-route.md), when the next piece of work starts; that catches a pull request merged in the meantime. `cleanup.enabled` turns it off.

Automa installs no Git hook for this. A hook lives in each clone and is not shared through the repository, so it could not reach every user, and many projects already manage their hooks with a tool of their own. A user who wants cleanup right after a pull can call `automa cleanup` from their own `post-merge` hook, and the host can delete the remote branch of a merged pull request itself.

> **Draft.** Cleanup at intake is not built. Cleanup after a push is in Automa's current source and not yet in the 0.9.0 guidance installed in this repository.

```yaml flow
id: cleanup
initial: find
meta: {by: automa}
states:
  find:
    meta: {label: Find branches whose work is integrated, command: automa cleanup, setting: cleanup.enabled, trace: none, next: FOUND}
    on:
      FOUND: remove
      NOTHING_FINISHED: nothingToDo
  remove:
    meta: {label: Remove each finished branch and worktree, trace: none, next: REMOVED}
    on:
      REMOVED: cleaned
  cleaned:
    type: final
  nothingToDo:
    type: final
```

<!-- flow-diagram:cleanup:start -->
```mermaid
stateDiagram-v2
  find : Find branches whose work is integrated
  remove : Remove each finished branch and worktree
  [*] --> find
  find --> remove : FOUND
  find --> nothingToDo : NOTHING_FINISHED
  remove --> cleaned : REMOVED
  cleaned --> [*]
  nothingToDo --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class find,remove automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:cleanup:end -->
