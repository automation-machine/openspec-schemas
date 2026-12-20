---
type: flow
---
# The tracked route

Work that goes through an OpenSpec change. OpenSpec's phases carry it, and Automa adds the judge's two control points and [closure](closure.md). One flow serves the three schemas; they differ only in whether the change has tasks to implement.

| Schema | Planning artifacts | Has tasks | What the judge sees |
|---|---|---|---|
| Delivery | proposal, specs, design, tasks | Yes | Approves the plan, then accepts the implemented result |
| Combined | proposal, investigation, decision, specs, tasks | Yes | Approves the plan, then accepts the result. A decision for no change leaves only closing tasks. |
| Discovery | proposal, investigation, decision | No | Accepts the investigation and its recommendation. There is no plan to approve, because the artifacts are the result. |

## Today

The plan is approved once every planning artifact of the schema exists, and the result is accepted before archive. When the plan changes after its approval, or the result after its acceptance, the answer no longer applies and the judge is asked again. Verification, evidence and the closure review happen inside implementation, by the same actor.

```yaml flow
id: tracked-change
initial: plan
meta: {by: automa}
states:
  plan:
    meta: {label: Write the planning artifacts, by: openspec, phase: propose, hook: schema, trace: "the last planning artifact of the schema is committed"}
    on:
      PLAN_COMPLETE:
        - {target: approvePlan, guard: schemaHasTasks}
        - {target: acceptResult}
  approvePlan:
    meta: {label: Approve the plan, kind: judge, decisionPoint: approve-proposal, setting: decisionPoints.approve-proposal.policy, trace: "approve-proposal answered"}
    on:
      APPROVE: implement
      REVISE: plan
  implement:
    meta: {label: "Implement, verify and review", by: openspec, phase: apply, hook: schema.apply, trace: "accept-change requested"}
    on:
      RESULT_READY: acceptResult
      PLAN_CHANGED: approvePlan
  acceptResult:
    meta: {label: Accept the result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered"}
    on:
      ACCEPT: closure
      REQUEST_CHANGES:
        - {target: implement, guard: schemaHasTasks}
        - {target: plan}
      REJECT: rejected
  closure:
    meta: {label: Close and integrate, subflow: closure}
    on:
      INTEGRATED: integrated
      RESULT_CHANGED: acceptResult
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
  implement : Implement, verify and review
  acceptResult : Accept the result<br/>decision point: accept-change
  closure : Close and integrate<br/>subflow: closure
  [*] --> plan
  plan --> approvePlan : PLAN_COMPLETE [schemaHasTasks]
  plan --> acceptResult : PLAN_COMPLETE
  approvePlan --> implement : APPROVE
  approvePlan --> plan : REVISE
  implement --> acceptResult : RESULT_READY
  implement --> approvePlan : PLAN_CHANGED
  acceptResult --> closure : ACCEPT
  acceptResult --> implement : REQUEST_CHANGES [schemaHasTasks]
  acceptResult --> plan : REQUEST_CHANGES
  acceptResult --> rejected : REJECT
  closure --> integrated : INTEGRATED
  closure --> acceptResult : RESULT_CHANGED
  integrated --> [*]
  rejected --> [*]
  classDef openspec fill:#dcfce7,stroke:#166534,color:#052e16
  classDef automa fill:#dbeafe,stroke:#1e40af,color:#0b1b3f
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class plan,implement openspec
  class closure automa
  class approvePlan,acceptResult judge
```
<!-- flow-diagram:tracked-change:end -->

## Target

Three things are added, all decided already.

- **Records.** The run starts with a record when the change folder is created, and [implementation](#implementation-in-the-target) records its start and its end ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). A Discovery change has no implementation and so no records of it.
- **A review in a clean context before each control point.** An actor that did not do the work reviews the plan, and later the result, before the judge is asked. Today this is a temporary rule in this repository's `AGENTS.md`, and the review inside implementation is done by the same actor.
- **The flow check in closure.**

```yaml flow
id: tracked-change-target
initial: create
meta: {by: automa}
states:
  create:
    meta: {label: Create the change, by: openspec, phase: propose, hook: change.create.completed, record: change.create.completed}
    on:
      CREATED: plan
  plan:
    meta: {label: Write the planning artifacts, by: openspec, phase: propose, hook: schema, trace: none, next: PLAN_COMPLETE}
    on:
      PLAN_COMPLETE: reviewPlan
  reviewPlan:
    meta: {label: Review the plan in a clean context, setting: to be named, trace: none, next: REVIEWED}
    on:
      REVIEWED:
        - {target: approvePlan, guard: schemaHasTasks}
        - {target: acceptResult}
      FINDINGS: plan
  approvePlan:
    meta: {label: Approve the plan, kind: judge, decisionPoint: approve-proposal, setting: decisionPoints.approve-proposal.policy, trace: "approve-proposal answered"}
    on:
      APPROVE: implement
      REVISE: plan
  implement:
    meta: {label: Implement and verify, by: openspec, phase: apply, subflow: implementation-target}
    on:
      IMPLEMENTED: reviewResult
      PLAN_CHANGED: approvePlan
  reviewResult:
    meta: {label: Review the result in a clean context, setting: to be named, trace: none, next: REVIEWED}
    on:
      REVIEWED: acceptResult
      FINDINGS: implement
  acceptResult:
    meta: {label: Accept the result, kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered"}
    on:
      ACCEPT: closure
      REQUEST_CHANGES:
        - {target: implement, guard: schemaHasTasks}
        - {target: plan}
      REJECT: rejected
  closure:
    meta: {label: Close and integrate, subflow: closure-target}
    on:
      INTEGRATED: integrated
      RESULT_CHANGED: acceptResult
      REVERTED: reverted
  integrated:
    type: final
  rejected:
    type: final
  reverted:
    type: final
```

<!-- flow-diagram:tracked-change-target:start -->
```mermaid
stateDiagram-v2
  create : Create the change<br/>record: change.create.completed
  plan : Write the planning artifacts
  reviewPlan : Review the plan in a clean context
  approvePlan : Approve the plan<br/>decision point: approve-proposal
  implement : Implement and verify<br/>subflow: implementation-target
  reviewResult : Review the result in a clean context
  acceptResult : Accept the result<br/>decision point: accept-change
  closure : Close and integrate<br/>subflow: closure-target
  [*] --> create
  create --> plan : CREATED
  plan --> reviewPlan : PLAN_COMPLETE
  reviewPlan --> approvePlan : REVIEWED [schemaHasTasks]
  reviewPlan --> acceptResult : REVIEWED
  reviewPlan --> plan : FINDINGS
  approvePlan --> implement : APPROVE
  approvePlan --> plan : REVISE
  implement --> reviewResult : IMPLEMENTED
  implement --> approvePlan : PLAN_CHANGED
  reviewResult --> acceptResult : REVIEWED
  reviewResult --> implement : FINDINGS
  acceptResult --> closure : ACCEPT
  acceptResult --> implement : REQUEST_CHANGES [schemaHasTasks]
  acceptResult --> plan : REQUEST_CHANGES
  acceptResult --> rejected : REJECT
  closure --> integrated : INTEGRATED
  closure --> acceptResult : RESULT_CHANGED
  closure --> reverted : REVERTED
  integrated --> [*]
  rejected --> [*]
  reverted --> [*]
  classDef openspec fill:#dcfce7,stroke:#166534,color:#052e16
  classDef automa fill:#dbeafe,stroke:#1e40af,color:#0b1b3f
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class create,plan,implement openspec
  class reviewPlan,reviewResult,closure automa
  class approvePlan,acceptResult judge
```
<!-- flow-diagram:tracked-change-target:end -->

### Implementation in the target

OpenSpec's apply loop, with a record before the first edit and one when all tasks are done. The first record notes that the plan was approved at that moment and that no work had changed yet; the second notes the paths that implementation changed.

```yaml flow
id: implementation-target
initial: start
meta: {by: openspec}
states:
  start:
    meta: {label: Start implementation, hook: change.apply.before, record: change.apply.before}
    on:
      STARTED: tasks
  tasks:
    meta: {label: "Implement and verify each task", hook: schema.apply, trace: none, next: TASKS_DONE}
    on:
      TASKS_DONE: finish
  finish:
    meta: {label: Finish implementation, hook: change.apply.completed, record: change.apply.completed}
    on:
      FINISHED: implemented
  implemented:
    type: final
```

<!-- flow-diagram:implementation-target:start -->
```mermaid
stateDiagram-v2
  start : Start implementation<br/>record: change.apply.before
  tasks : Implement and verify each task
  finish : Finish implementation<br/>record: change.apply.completed
  [*] --> start
  start --> tasks : STARTED
  tasks --> finish : TASKS_DONE
  finish --> implemented : FINISHED
  implemented --> [*]
  classDef openspec fill:#dcfce7,stroke:#166534,color:#052e16
  classDef automa fill:#dbeafe,stroke:#1e40af,color:#0b1b3f
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class start,tasks,finish openspec
```
<!-- flow-diagram:implementation-target:end -->
