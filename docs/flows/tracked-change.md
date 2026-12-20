---
type: flow
---
# The tracked route

Work that goes through an OpenSpec change. OpenSpec's phases carry it, and Automa adds the judge's two control points and [closure](closure.md). One flow serves the three schemas. They differ in one thing that matters to the route: whether the change has tasks, which is what the schema's `apply.tracks` says.

| Schema | Planning artifacts | Has tasks | What the judge sees |
|---|---|---|---|
| Delivery | proposal, specs, design, tasks | Yes | Approves the plan, then accepts the implemented result |
| Combined | proposal, investigation, decision, specs, tasks | Yes | Approves the plan, then accepts the result. A decision for no change leaves only closing tasks. |
| Discovery | proposal, investigation, decision | No | Accepts the investigation and its recommendation. There is no plan to approve, because the artifacts are the result. |

Three rules hold here and are not drawn: [asking again](README.md#asking-again), [a review before a judge is asked](README.md#a-review-before-a-judge-is-asked) and [applying again](README.md#applying-again).

## Today

The plan is approved once every planning artifact of the schema exists. All three schemas then go through OpenSpec's apply: a change with tasks is implemented and verified there, and a Discovery change is reviewed and closed there. Acceptance is requested from apply, and the result is accepted before archive.

Three things in today's product do not fit the drawing, and each is listed for correction:

- **The closing review sits after acceptance.** The installed guidance asks for the code review, the scope review and the documentation work "before archive", which is after the judge has accepted. Most of that work edits files that the acceptance check then rejects.
- **Combined stops a third time.** Its apply instruction stops while the change's `decision.md` is still `proposed`. That is a judge's decision outside any control point. An Automa maintainer decided on December 20, 2026 to fold it into the control points: plan approval binds `decision.md` for Combined, and acceptance does for Discovery.
- **A rejected change stays in `openspec/changes/`.** The guidance only says to stop the change.

A change that is stopped before its plan is approved has no exit here. Removing an unapproved change is direct work, and the record of the [direct route](direct.md) holds the reason.

```yaml flow
id: tracked-change
initial: plan
meta: {by: automa}
states:
  plan:
    meta: {label: Write the planning artifacts, by: openspec, phase: propose, hook: schema, trace: "the last planning artifact of the schema is committed"}
    on:
      PLANNED:
        - {target: approvePlan, guard: tracksTasks}
        - {target: apply}
  approvePlan:
    meta: {label: Approve the plan, kind: judge, decisionPoint: approve-proposal, setting: decisionPoints.approve-proposal.policy, trace: "approve-proposal answered"}
    on:
      APPROVE: apply
      REVISE: plan
      REJECT: rejected
  apply:
    meta: {label: "Apply the change: implement and verify, or close the investigation", by: openspec, phase: apply, hook: schema.apply, trace: "accept-change requested"}
    on:
      IMPLEMENTED: acceptResult
  acceptResult:
    meta: {label: Accept the result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered"}
    on:
      ACCEPT: closure
      REQUEST_CHANGES: apply
      REJECT: rejected
  closure:
    meta: {label: Close and integrate, subflow: closure}
    on:
      INTEGRATED: integrated
  integrated:
    type: final
  rejected:
    type: final
```

<!-- flow-diagram:tracked-change:start -->
```mermaid
stateDiagram-v2
  plan : Write the planning artifacts
  approvePlan : Approve the plan<br/>decision point: approve-proposal
  apply : Apply the change: implement and verify, or close the investigation
  acceptResult : Accept the result<br/>decision point: accept-change
  closure : Close and integrate<br/>subflow: closure
  [*] --> plan
  plan --> approvePlan : PLANNED [tracksTasks]
  plan --> apply : PLANNED
  approvePlan --> apply : APPROVE
  approvePlan --> plan : REVISE
  approvePlan --> rejected : REJECT
  apply --> acceptResult : IMPLEMENTED
  acceptResult --> closure : ACCEPT
  acceptResult --> apply : REQUEST_CHANGES
  acceptResult --> rejected : REJECT
  closure --> integrated : INTEGRATED
  integrated --> [*]
  rejected --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class plan,apply openspec
  class closure automa
  class approvePlan,acceptResult judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:tracked-change:end -->

## Target

> **Draft.** The target is not accepted until every flow has been reviewed. It follows the choices an Automa maintainer made on December 20, 2026 while the flows were reviewed one at a time; the decision records that these choices amend are written when the review is complete.

The route keeps its steps. Two things are added ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)): the run starts with a record right after OpenSpec creates the change, and apply becomes a subflow that records its start and its end.

```yaml flow
id: tracked-change-target
initial: recordCreate
meta: {by: automa}
states:
  recordCreate:
    meta: {label: "Record: change created", hook: change.create.completed, record: change.create.completed}
    on:
      CREATE_RECORDED: plan
  plan:
    meta: {label: Write the planning artifacts, by: openspec, phase: propose, hook: schema, trace: none, next: PLANNED}
    on:
      PLANNED:
        - {target: approvePlan, guard: tracksTasks}
        - {target: apply}
  approvePlan:
    meta: {label: Approve the plan, kind: judge, decisionPoint: approve-proposal, setting: decisionPoints.approve-proposal.policy, trace: "approve-proposal answered"}
    on:
      APPROVE: apply
      REVISE: plan
      REJECT: rejected
  apply:
    meta: {label: Apply the change, by: openspec, phase: apply, subflow: apply-target}
    on:
      IMPLEMENTED: acceptResult
  acceptResult:
    meta: {label: Accept the result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered"}
    on:
      ACCEPT: closure
      REQUEST_CHANGES: apply
      REJECT: rejected
  closure:
    meta: {label: Close and integrate, subflow: closure-target}
    on:
      INTEGRATED: integrated
      REJECTED: rejected
  integrated:
    type: final
  rejected:
    type: final
```

<!-- flow-diagram:tracked-change-target:start -->
```mermaid
stateDiagram-v2
  recordCreate : Record: change created<br/>record: change.create.completed
  plan : Write the planning artifacts
  approvePlan : Approve the plan<br/>decision point: approve-proposal
  apply : Apply the change<br/>subflow: apply-target
  acceptResult : Accept the result<br/>decision point: accept-change
  closure : Close and integrate<br/>subflow: closure-target
  [*] --> recordCreate
  recordCreate --> plan : CREATE_RECORDED
  plan --> approvePlan : PLANNED [tracksTasks]
  plan --> apply : PLANNED
  approvePlan --> apply : APPROVE
  approvePlan --> plan : REVISE
  approvePlan --> rejected : REJECT
  apply --> acceptResult : IMPLEMENTED
  acceptResult --> closure : ACCEPT
  acceptResult --> apply : REQUEST_CHANGES
  acceptResult --> rejected : REJECT
  closure --> integrated : INTEGRATED
  closure --> rejected : REJECTED
  integrated --> [*]
  rejected --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class plan,apply openspec
  class recordCreate,closure automa
  class approvePlan,acceptResult judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:tracked-change-target:end -->

### Apply in the target

OpenSpec's apply, with a record at each of its two hooks. The first record notes that the plan was approved at that moment; the second notes the paths that apply changed. Evidence is collected after the second record, because it is bound to the final commit; the review records it writes are [bookkeeping, not work](README.md#work-and-bookkeeping).

OpenSpec may hand out either hook again, for example when a paused apply is resumed. Each time, its record is written again.

```yaml flow
id: apply-target
initial: recordApplyStart
meta: {by: openspec}
states:
  recordApplyStart:
    meta: {label: "Record: apply started", by: automa, hook: change.apply.before, record: change.apply.before}
    on:
      APPLY_START_RECORDED: tasks
  tasks:
    meta: {label: "Implement and verify each task, or close the investigation", hook: schema.apply, trace: none, next: TASKS_DONE}
    on:
      TASKS_DONE: recordApplyEnd
  recordApplyEnd:
    meta: {label: "Record: apply completed", by: automa, hook: change.apply.completed, record: change.apply.completed}
    on:
      APPLY_END_RECORDED: collectEvidence
  collectEvidence:
    meta: {label: Collect evidence, by: automa, optional: true, setting: features.evidence, trace: none, next: EVIDENCE_COLLECTED}
    on:
      EVIDENCE_COLLECTED: implemented
  implemented:
    type: final
```

<!-- flow-diagram:apply-target:start -->
```mermaid
stateDiagram-v2
  recordApplyStart : Record: apply started<br/>record: change.apply.before
  tasks : Implement and verify each task, or close the investigation
  recordApplyEnd : Record: apply completed<br/>record: change.apply.completed
  collectEvidence : Collect evidence<br/>optional
  [*] --> recordApplyStart
  recordApplyStart --> tasks : APPLY_START_RECORDED
  tasks --> recordApplyEnd : TASKS_DONE
  recordApplyEnd --> collectEvidence : APPLY_END_RECORDED
  collectEvidence --> implemented : EVIDENCE_COLLECTED
  implemented --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class tasks openspec
  class recordApplyStart,recordApplyEnd,collectEvidence automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:apply-target:end -->
