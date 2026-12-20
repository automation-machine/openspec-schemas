---
type: decision
category: architecture
status: superseded
---
# Present every decision point as an explicit decision request

Superseded on December 20, 2026 by [Decision 064: A judge decides from a decision request](064-a-judge-decides-from-a-decision-request.md).

## Context

Human decision points today exist only as agent questions in a conversation, for example "Is CH-218 ready to accept?". The question, the evidence and the answer disappear with the session, and an external agent cannot find or answer them. [Decision 015](015-combined-workflow-and-approval-boundaries.md) records that the current extension "cannot prove that a human agreed". A software factory needs decision points it can see, answer and audit, and some decisions should not need to ask at all.

## Decision

Every decision point creates a pending decision request with a fixed structure:

- a human-readable title beside any machine identifier, so a reader who does not know what `CH-218` is still understands the request;
- the question and the allowed answers;
- the evidence and risks that bear on it;
- a recommendation with its reason.

Anyone with authority answers through the same command and records who answered and why. The engine does not know or care whether the answer comes from a person in a terminal, an agent acting for a person, or a factory agent polling for pending requests. A decision binds to the exact candidate it concerns, so an answer cannot be reused for different content.

Each decision point has a policy in project configuration: `ask` waits for an answer, `auto` decides when stated conditions hold. A fresh installation sets every point to `ask`, except choosing the direct route, which is `auto`. An automatic decision still writes a record with its reason and evidence, so a fully automated factory remains auditable. Sending anything outside the repository, such as reporting an issue upstream, is always a decision.

```mermaid
flowchart LR
    P[Decision point reached] --> R[Write pending request]
    R --> Q{Policy}
    Q -- auto, conditions hold --> A[Record automatic decision]
    Q -- ask --> W[Wait for an answer]
    W --> H[Answer by person or agent]
    H --> D[Record decision with answerer and reason]
    A --> C[Flow continues]
    D --> C
```

Example request:

```yaml
title: Accept "Assess test runner reports against committed tests" into main
id: CH-218-accept
question: Accept this change into main?
options: [accept, reject, request-changes]
evidence: [verification report passes, 12 of 12 criteria have evidence, CI green]
risks: [generated skill text changes, so adopters must upgrade]
recommendation: accept
```

The command names and file layout above are illustrative; the change that implements the queue selects them.

## Status and consequences

The owner confirmed this design on December 11, 2026. Acceptance, route choice and override, proposal approval and changes to an unfinished plan become decision types in the same queue rather than separate mechanisms. [Decision 043](043-the-judge-chooses-the-route.md) later removed route choice and override from this list on December 12, 2026, and the amended [Decision 040](040-plans-in-repository-and-one-inbox.md) removed changes to an unfinished plan.

This refines [Decision 026: Make human review useful without routine approval gates](026-meaningful-human-review-and-verification.md): its readable-material rule now has a fixed structure, and policy rather than habit decides which points wait for an answer. It refines [Decision 023: Extend OpenSpec through its conventions](023-openspec-native-planning-and-closure.md): projects still decide who may approve, through policy, while the engine records and checks the approval. It addresses the limit recorded in Decision 015. None is superseded.
