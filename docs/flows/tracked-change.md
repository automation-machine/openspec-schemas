# The tracked route

Work that goes through an OpenSpec change. OpenSpec's workflows carry it, and Automa adds the judge's two control points and [closure](closure.md). One flow serves the three schemas. They differ in one thing that matters to the route: whether the change has tasks, which is what the schema's `apply.tracks` says.

| Schema | Planning artifacts | Has tasks | What the judge sees |
|---|---|---|---|
| Delivery | proposal, specs, design, tasks | Yes | Approves the plan, then accepts the implemented result |
| Combined | proposal, investigation, decision, specs, tasks | Yes | Approves the plan, then accepts the result. A decision for no change leaves only closing tasks. |
| Discovery | proposal, investigation, decision | No | Accepts the investigation and its recommendation. There is no plan to approve, because the artifacts are the result. |

Two rules hold here and are not drawn: [asking again](README.md#asking-again) and [a review before a judge is asked](README.md#a-review-before-a-judge-is-asked).

## Today

The actor creates the change with OpenSpec, which is also where its schema is chosen: the default from `openspec/config.yaml`, or one the user names. Automa's guidance first reaches the actor here, through the instruction for the proposal: reading the vision, the goals and relevant learnings, and judging whether the work needs a change at all. The plan is approved once every planning artifact of the schema exists. All three schemas then go through OpenSpec's apply: a change with tasks is implemented and verified there, and a Discovery change is reviewed and closed there. Acceptance is requested from apply, and the result is accepted before archive.

A plan approval request offers exactly `approve`, `request-changes` and `reject`, and `approve` is the only answer the guidance counts as approval to start apply. The approval covers the plan as it was: when a planning file is edited or added afterwards, the judge is [asked again](README.md#asking-again) before apply starts or resumes. Ticking tasks does not count, and notes and results go in `verification.md`, outside the plan.

Three things in today's product do not fit the drawing, and each is listed for correction:

- **The closing review sits after acceptance.** The installed guidance asks for the code review, the scope review and the documentation work "before archive", which is after the judge has accepted. Most of that work edits files that the acceptance check then rejects.
- **Combined stops a third time.** Its apply instruction stops while the change's `decision.md` is still `proposed`. That is a judge's decision outside any control point. An Automa maintainer decided on December 20, 2026 to fold it into the control points: plan approval binds `decision.md` for Combined, and acceptance does for Discovery.
- **A rejected change stays in `openspec/changes/`.** The guidance only says to stop the change. What should happen to it is open; removing an approved change as direct work fails the acceptance check.

A change that is stopped before its plan is approved has no exit here. Removing an unapproved change is direct work, and the record of the [direct route](direct.md) holds the reason.

```yaml flow
id: tracked-change
initial: create
meta: {by: automa}
states:
  create:
    meta: {label: Create the change and choose its schema, by: openspec, hook: config.schema, trace: none, next: CREATED}
    on:
      CREATED: plan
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
  create : Create the change and choose its schema
  plan : Write the planning artifacts
  approvePlan : Approve the plan<br/>decision point: approve-proposal
  apply : Apply the change: implement and verify, or close the investigation
  acceptResult : Accept the result<br/>decision point: accept-change
  closure : Close and integrate<br/>subflow: closure
  [*] --> create
  create --> plan : CREATED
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
  class create,plan,apply openspec
  class closure automa
  class approvePlan,acceptResult judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:tracked-change:end -->

## Target

> **Target.** Not built. The mechanism is described in [The trace and the flow check](../architecture/trace.md), which was designed with a prototype. Still a draft: cleaning up when a change is created, and the review before a judge is asked.

The route keeps its steps. Creating the change and applying it each become a subflow, OpenSpec's own operation with an Automa step at each of its two hooks ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). [Closure](closure.md) does the same for the archive.

```yaml flow
id: tracked-change-target
initial: create
meta: {by: automa}
states:
  create:
    meta: {label: Create the change, by: openspec, subflow: create-target}
    on:
      CREATED: plan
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
  integrated:
    type: final
  rejected:
    type: final
```

<!-- flow-diagram:tracked-change-target:start -->
```mermaid
stateDiagram-v2
  create : Create the change<br/>subflow: create-target
  plan : Write the planning artifacts
  approvePlan : Approve the plan<br/>decision point: approve-proposal
  apply : Apply the change<br/>subflow: apply-target
  acceptResult : Accept the result<br/>decision point: accept-change
  closure : Close and integrate<br/>subflow: closure-target
  [*] --> create
  create --> plan : CREATED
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
  class create,plan,apply openspec
  class closure automa
  class approvePlan,acceptResult judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:tracked-change-target:end -->

### Creating the change in the target

Before OpenSpec creates the change, Automa's action at that hook has the actor [clean up](closure.md#cleaning-up) work that was integrated since last time, such as a pull request that has been merged. Right after the change folder exists, and before any planning artifact, the run gets its first record. A change created with the `openspec new change` command alone, without OpenSpec's skill, gets neither.

```yaml flow
id: create-target
initial: prepare
meta: {by: openspec}
states:
  prepare:
    meta: {label: Clean up finished work, by: automa, hook: change.create.before, command: automa cleanup, setting: cleanup.enabled, trace: none, next: PREPARED}
    on:
      PREPARED: createChange
  createChange:
    meta: {label: Create the change and choose its schema, hook: config.schema, trace: none, next: CHANGE_CREATED}
    on:
      CHANGE_CREATED: recordCreate
  recordCreate:
    meta: {label: "Record: change created", by: automa, hook: change.create.completed, record: change.create.completed}
    on:
      CREATE_RECORDED: created
  created:
    type: final
```

<!-- flow-diagram:create-target:start -->
```mermaid
stateDiagram-v2
  prepare : Clean up finished work
  createChange : Create the change and choose its schema
  recordCreate : Record: change created<br/>record: change.create.completed
  [*] --> prepare
  prepare --> createChange : PREPARED
  createChange --> recordCreate : CHANGE_CREATED
  recordCreate --> created : CREATE_RECORDED
  created --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class createChange openspec
  class prepare,recordCreate automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:create-target:end -->

### Apply in the target

OpenSpec's apply, with a record at each of its two hooks. At the first hook the record command checks that the plan is approved and unchanged since: if it is not, it refuses, the actor asks for approval and stops, and no record is written. The first record therefore notes an approved plan; the second notes the paths that apply changed. Lessons and plan updates are written here, before acceptance is requested, because they are work and the judge accepts them with the rest. Evidence is collected after the second record, because it is bound to the commit the judge accepts; the review records it writes are [bookkeeping, not work](README.md#work-and-bookkeeping).

OpenSpec may hand out either hook again, for example when a paused apply is resumed, and then its record is written again. When a judge asks for changes and every task is already done, OpenSpec hands out only the second hook. Either way the records of the archive note every path that changed, so no work goes unexplained.

When the result is ready, the actor asks the judge to accept it. The command that makes the request also notes the content of the change folder, so the check can later tell that the folder is still what the judge accepted.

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
    meta: {label: "Implement and verify each task, or close the investigation; keep lessons", hook: schema.apply, trace: none, next: TASKS_DONE}
    on:
      TASKS_DONE: recordApplyEnd
  recordApplyEnd:
    meta: {label: "Record: apply completed", by: automa, hook: change.apply.completed, record: change.apply.completed}
    on:
      APPLY_END_RECORDED: collectEvidence
  collectEvidence:
    meta: {label: Collect evidence, by: automa, optional: true, setting: features.evidence, trace: none, next: EVIDENCE_COLLECTED}
    on:
      EVIDENCE_COLLECTED: requestAcceptance
  requestAcceptance:
    meta: {label: "Ask the judge to accept; record the change folder", by: automa, command: automa decision request, record: acceptance.requested}
    on:
      ACCEPTANCE_REQUESTED: implemented
  implemented:
    type: final
```

<!-- flow-diagram:apply-target:start -->
```mermaid
stateDiagram-v2
  recordApplyStart : Record: apply started<br/>record: change.apply.before
  tasks : Implement and verify each task, or close the investigation; keep lessons
  recordApplyEnd : Record: apply completed<br/>record: change.apply.completed
  collectEvidence : Collect evidence<br/>optional
  requestAcceptance : Ask the judge to accept; record the change folder<br/>record: acceptance.requested
  [*] --> recordApplyStart
  recordApplyStart --> tasks : APPLY_START_RECORDED
  tasks --> recordApplyEnd : TASKS_DONE
  recordApplyEnd --> collectEvidence : APPLY_END_RECORDED
  collectEvidence --> requestAcceptance : EVIDENCE_COLLECTED
  requestAcceptance --> implemented : ACCEPTANCE_REQUESTED
  implemented --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class tasks openspec
  class recordApplyStart,recordApplyEnd,collectEvidence,requestAcceptance automa
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:apply-target:end -->
