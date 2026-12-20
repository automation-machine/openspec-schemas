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

Combined and Discovery also hold a decision artifact with a status of its own, `proposed` until a judge agrees. That agreement is given outside a control point today and is not drawn; whether it should become one is an open question of the investigation that established these flows.

## Today

The plan is approved once every planning artifact of the schema exists, and the result is accepted before archive. When the plan changes after its approval, or the result after its acceptance, the judge is asked again; that rule holds for every flow and is not drawn ([asking again](README.md#asking-again)). Verification, evidence and the closure review happen inside implementation, by the same actor.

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
      REJECT: rejected
  implement:
    meta: {label: "Implement, verify and review", by: openspec, phase: apply, hook: schema.apply, trace: "accept-change requested"}
    on:
      RESULT_READY: acceptResult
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
  approvePlan --> rejected : REJECT
  implement --> acceptResult : RESULT_READY
  acceptResult --> closure : ACCEPT
  acceptResult --> implement : REQUEST_CHANGES [schemaHasTasks]
  acceptResult --> plan : REQUEST_CHANGES
  acceptResult --> rejected : REJECT
  closure --> integrated : INTEGRATED
  integrated --> [*]
  rejected --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class plan,implement openspec
  class closure automa
  class approvePlan,acceptResult judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:tracked-change:end -->

## Target

> **Draft.** The target is not accepted. It rests on open questions of the investigation that established these flows, and it is reviewed and simplified one flow at a time.

The five steps stay the same. What is added sits inside two of them, each a subflow, and inside [closure](closure.md):

- **Records.** [Planning](#planning-in-the-target) starts with a record, and [implementation](#implementation-in-the-target) records its start and its end ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)).
- **A review in a clean context before each control point.** An actor that did not do the work reviews the plan, and later the result, before the judge is asked. Today this is a temporary rule in this repository's `AGENTS.md`, and the review inside implementation is done by the same actor.

```yaml flow
id: tracked-change-target
initial: plan
meta: {by: automa}
states:
  plan:
    meta: {label: Plan the change, by: openspec, phase: propose, subflow: planning-target}
    on:
      PLANNED:
        - {target: approvePlan, guard: schemaHasTasks}
        - {target: acceptResult}
  approvePlan:
    meta: {label: Approve the plan, kind: judge, decisionPoint: approve-proposal, setting: decisionPoints.approve-proposal.policy, trace: "approve-proposal answered"}
    on:
      APPROVE: implement
      REVISE: plan
      REJECT: rejected
  implement:
    meta: {label: Implement the plan, by: openspec, phase: apply, subflow: implementation-target}
    on:
      IMPLEMENTED: acceptResult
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
      REJECTED: rejected
  integrated:
    type: final
  rejected:
    type: final
```

<!-- flow-diagram:tracked-change-target:start -->
```mermaid
stateDiagram-v2
  plan : Plan the change<br/>subflow: planning-target
  approvePlan : Approve the plan<br/>decision point: approve-proposal
  implement : Implement the plan<br/>subflow: implementation-target
  acceptResult : Accept the result<br/>decision point: accept-change
  closure : Close and integrate<br/>subflow: closure-target
  [*] --> plan
  plan --> approvePlan : PLANNED [schemaHasTasks]
  plan --> acceptResult : PLANNED
  approvePlan --> implement : APPROVE
  approvePlan --> plan : REVISE
  approvePlan --> rejected : REJECT
  implement --> acceptResult : IMPLEMENTED
  acceptResult --> closure : ACCEPT
  acceptResult --> implement : REQUEST_CHANGES [schemaHasTasks]
  acceptResult --> plan : REQUEST_CHANGES
  acceptResult --> rejected : REJECT
  closure --> integrated : INTEGRATED
  closure --> rejected : REJECTED
  integrated --> [*]
  rejected --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class plan,implement openspec
  class closure automa
  class approvePlan,acceptResult judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:tracked-change-target:end -->

### Planning in the target

OpenSpec creates the change and Automa records the start of the run at the hook that follows, before any planning artifact exists. The artifacts are written in the order of the schema, and the plan is reviewed in a clean context before the judge sees it. A Discovery change has no later step, so this review is also the review of its result.

```yaml flow
id: planning-target
initial: recordStart
meta: {by: openspec}
states:
  recordStart:
    meta: {label: Record the start of the run, by: automa, hook: change.create.completed, record: change.create.completed}
    on:
      CREATED: writeArtifacts
  writeArtifacts:
    meta: {label: Write the planning artifacts, hook: schema, trace: none, next: ARTIFACTS_WRITTEN}
    on:
      ARTIFACTS_WRITTEN: review
  review:
    meta: {label: Review the plan in a clean context, by: automa, setting: to be named, trace: none, next: REVIEWED}
    on:
      REVIEWED: planned
      REVIEW_FINDINGS: writeArtifacts
  planned:
    type: final
```

<!-- flow-diagram:planning-target:start -->
```mermaid
stateDiagram-v2
  recordStart : Record the start of the run<br/>record: change.create.completed
  writeArtifacts : Write the planning artifacts
  review : Review the plan in a clean context
  [*] --> recordStart
  recordStart --> writeArtifacts : CREATED
  writeArtifacts --> review : ARTIFACTS_WRITTEN
  review --> planned : REVIEWED
  review --> writeArtifacts : REVIEW_FINDINGS
  planned --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class writeArtifacts openspec
  class recordStart,review automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:planning-target:end -->

### Implementation in the target

OpenSpec's apply loop, with a record at each of its two hooks and a review in a clean context at the end. The first record notes that the plan was approved at that moment; the second notes the paths that implementation changed. OpenSpec hands out the start hook again when a paused apply is resumed, and only the completion hook when apply starts with every task done, so both can repeat.

```yaml flow
id: implementation-target
initial: recordStart
meta: {by: openspec}
states:
  recordStart:
    meta: {label: Record the start, by: automa, hook: change.apply.before, record: change.apply.before}
    on:
      STARTED: tasks
      FINISHED: review
  tasks:
    meta: {label: "Implement and verify each task", hook: schema.apply, trace: none, next: TASKS_DONE}
    on:
      TASKS_DONE: recordEnd
      STARTED: tasks
  recordEnd:
    meta: {label: Record the end, by: automa, hook: change.apply.completed, record: change.apply.completed}
    on:
      FINISHED: review
  review:
    meta: {label: Review the result in a clean context, by: automa, setting: to be named, trace: none, next: REVIEWED}
    on:
      REVIEWED: implemented
      REVIEW_FINDINGS: tasks
  implemented:
    type: final
```

<!-- flow-diagram:implementation-target:start -->
```mermaid
stateDiagram-v2
  recordStart : Record the start<br/>record: change.apply.before
  tasks : Implement and verify each task
  recordEnd : Record the end<br/>record: change.apply.completed
  review : Review the result in a clean context
  [*] --> recordStart
  recordStart --> tasks : STARTED
  recordStart --> review : FINISHED
  tasks --> recordEnd : TASKS_DONE
  tasks --> tasks : STARTED
  recordEnd --> review : FINISHED
  review --> implemented : REVIEWED
  review --> tasks : REVIEW_FINDINGS
  implemented --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class tasks openspec
  class recordStart,recordEnd,review automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:implementation-target:end -->
