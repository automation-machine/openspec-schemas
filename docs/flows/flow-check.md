---
type: flow
---
# The flow check

Target only; nothing of this exists today. The flow check compares a range of commits with the records in it and with the repository ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). It reports and does not block. When it finds something, a judge decides from a decision request with the findings as evidence: repair and check again, let the work stand with a recorded reason, or take the work out ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)).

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
      REVERT: reverted
  repair:
    meta: {label: Complete the missing steps or records, by: actor, trace: none, next: REPAIRED}
    on:
      REPAIRED: check
  clear:
    type: final
  reverted:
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
  decideFindings --> reverted : REVERT
  repair --> check : REPAIRED
  clear --> [*]
  reverted --> [*]
  classDef openspec fill:#dcfce7,stroke:#166534,color:#052e16
  classDef automa fill:#dbeafe,stroke:#1e40af,color:#0b1b3f
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class check automa
  class decideFindings judge
  class repair actor
```
<!-- flow-diagram:flow-check:end -->
