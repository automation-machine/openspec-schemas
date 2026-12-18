# The change flow (Delivery)

A change goes through OpenSpec's phases, and Automa adds two judge control points and the integration after archive. The plan is approved after propose, and the result is accepted before archive. When the plan changes after its approval, or the result after its acceptance, the answer no longer applies and the judge is asked again. A person, a judge agent or a policy can answer each control point; the decision record is the same. Each step names the trace it leaves, so a check can tell afterwards whether a change followed the flow. Cleanup leaves no trace and is guidance only.

```yaml flow
id: change
initial: propose
meta:
  owner: automa
  extends: openspec-lifecycle
  schema: automa-delivery
states:
  propose:
    meta: {owner: openspec, phase: propose, trace: "tasks.md first committed in the change folder"}
    on:
      PLAN_COMPLETE: approvePlan
  approvePlan:
    meta: {kind: judge, decisionPoint: approve-proposal, setting: decisionPoints.approve-proposal.policy, trace: "approve-proposal answered"}
    on:
      APPROVE: apply
      REVISE: propose
  apply:
    meta: {owner: openspec, phase: apply, includes: [verify, evidence and closure review], trace: "accept-change requested"}
    on:
      RESULT_READY: acceptResult
      PLAN_CHANGED: approvePlan
  acceptResult:
    meta: {kind: judge, decisionPoint: accept-change, setting: decisionPoints.accept-change.policy, trace: "accept-change answered"}
    on:
      ACCEPT: archive
      REQUEST_CHANGES: apply
      REJECT: stopped
  archive:
    meta: {owner: openspec, phase: archive, trace: "a commit adds the change under openspec/changes/archive/"}
    on:
      RESULT_CHANGED: acceptResult
      ARCHIVED:
        - {target: push, guard: integrationIsPush}
        - {target: pullRequest}
  push:
    meta: {owner: automa, setting: acceptance.integration, trace: "the archive commit is on origin/<acceptance.branch>"}
    on:
      INTEGRATED: cleanup
  pullRequest:
    meta: {owner: automa, setting: acceptance.integration, trace: "the archive commit is on origin/<acceptance.branch> after the merge"}
    on:
      INTEGRATED: cleanup
  cleanup:
    meta: {owner: automa, setting: cleanup.enabled, trace: none}
    on:
      CLEANED: done
  done:
    type: final
  stopped:
    type: final
```

<!-- flow-diagram:start -->
```mermaid
stateDiagram-v2
  propose : OpenSpec propose
  approvePlan : judge: approve-proposal (decisionPoints.approve-proposal.policy)
  apply : OpenSpec apply
  acceptResult : judge: accept-change (decisionPoints.accept-change.policy)
  archive : OpenSpec archive
  push : setting: acceptance.integration
  pullRequest : setting: acceptance.integration
  cleanup : setting: cleanup.enabled
  [*] --> propose
  propose --> approvePlan : PLAN_COMPLETE
  approvePlan --> apply : APPROVE
  approvePlan --> propose : REVISE
  apply --> acceptResult : RESULT_READY
  apply --> approvePlan : PLAN_CHANGED
  acceptResult --> archive : ACCEPT
  acceptResult --> apply : REQUEST_CHANGES
  acceptResult --> stopped : REJECT
  archive --> acceptResult : RESULT_CHANGED
  archive --> push : ARCHIVED if integrationIsPush
  archive --> pullRequest : ARCHIVED
  push --> cleanup : INTEGRATED
  pullRequest --> cleanup : INTEGRATED
  cleanup --> done : CLEANED
  done --> [*]
  stopped --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fde68a,stroke:#b45309,color:#3b1d00
  class propose,apply,archive openspec
  class push,pullRequest,cleanup automa
  class approvePlan,acceptResult judge
```
<!-- flow-diagram:end -->
