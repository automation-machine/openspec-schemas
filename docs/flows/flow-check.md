---
type: flow
---
# The flow check

> **Draft.** This flow is not accepted. It rests on open questions of the investigation that established these flows, and it is reviewed and simplified with the other flows.

Target only; nothing of this exists today. The flow check compares a range of commits with the records in it and with the repository ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). It reports and does not block. When it finds something, a judge decides from a decision request with the findings as evidence: repair and check again, let the work stand with a recorded reason, or take the work out ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)).

One case does not go to the judge of flow findings: a result that changed after it was accepted. Acceptance binds to what was judged, so the judge who accepted is asked again ([asking again](README.md#asking-again)).

The flow check runs before integration, so nothing has landed when a judge chooses to revert. Revert therefore means: do not integrate, and drop the branch. The flow ends in `rejected`, the same end as a rejection at a control point.

The direct route and closure both use it as a subflow.

```yaml flow
id: flow-check
initial: check
meta: {by: automa}
states:
  check:
    meta: {label: Compare the records with the repository, command: automa flow check}
    on:
      NO_FINDINGS: clear
      FINDINGS: decideFindings
  decideFindings:
    meta: {label: Decide on the findings, kind: judge, decisionPoint: flow-findings, setting: decisionPoints.flow-findings.policy}
    on:
      REPAIR: repair
      WAIVE: clear
      REVERT: rejected
  repair:
    meta: {label: Complete the missing steps or records, by: actor, trace: none, next: REPAIRED}
    on:
      REPAIRED: check
  clear:
    type: final
  rejected:
    type: final
```

<!-- flow-diagram:flow-check:start -->
```mermaid
stateDiagram-v2
  check : Compare the records with the repository
  decideFindings : Decide on the findings<br/>decision point: flow-findings
  repair : Complete the missing steps or records
  [*] --> check
  check --> clear : NO_FINDINGS
  check --> decideFindings : FINDINGS
  decideFindings --> repair : REPAIR
  decideFindings --> clear : WAIVE
  decideFindings --> rejected : REVERT
  repair --> check : REPAIRED
  clear --> [*]
  rejected --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class check automa
  class decideFindings judge
  class repair actor
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:flow-check:end -->
