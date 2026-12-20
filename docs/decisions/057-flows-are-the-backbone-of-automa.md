---
type: decision
category: product
status: accepted
---
# Make flows the backbone of Automa

## Context

Automa serves spec-driven development, where a person judges each change, and an AI software factory, where a judge agent can take that role. Everything a factory automates is a workflow. Today each Automa flow is spread over three places: text in the schema instructions, decision points in the CLI, and diagrams drawn by hand in the guide. None of them is the source, so they can drift apart.

[Decision 042: Let the OpenSpec lifecycle govern every flow](042-flows-follow-the-openspec-lifecycle.md) kept flows fixed in code and left configurable flows out of scope until a new decision.

## Decision

The owner decided on December 18, 2026:

- **Flows are the backbone and the common language of Automa.** Like a CI pipeline, a flow is a fixed route that everyone can see and follow. Extending Automa means changing its flows, and people describe Automa in terms of its flows.
- **Each flow is defined once, in one place.** The definition is semantic and readable without Automa. The documentation, including Mermaid diagrams, and the code are derived from it. The flows and their documentation decide what the code does, not the other way round.
- **OpenSpec's lifecycle is a read-only flow.** Automa does not control it. Automa describes it as a flow and attaches its own steps only at OpenSpec's phases and extension points, as Decision 042 requires.
- **Configuration chooses branches and turns steps on or off.** Judges are control points in a flow. In spec-driven development a person is the judge; in a factory a judge agent can be. The decision record is the same either way.
- **Automa can verify that a flow was followed.** It checks the traces that the steps leave, such as decision records, the archive commit and the integration. Each step states whether it leaves a trace or is guidance only.
- **Keep every flow simple.** The owner added on December 19, 2026, from experience with BPMN in WebLogic Integration and Oracle Fusion: a top-level flow shows a few large steps, and each step that needs detail is a subflow, drawn as a box inside the box. If a flow becomes complicated, the design is wrong and the flow is split or rethought, not extended.
- **Prefer an existing standard for the definitions.** The recommended candidate is a statechart in XState's machine format, written as YAML. It descends from the W3C SCXML standard, exports to Mermaid, and has a `meta` field for Automa's own concepts such as judge, setting and trace. A prototype with OpenSpec's lifecycle and the change flow decides the format, and its result amends this record.

## Consequences

- [Flows: the backbone of Automa](../architecture/flows.md) explains the model this decision sets up: lifecycles and workflows, the OpenSpec and Automa layers, judges as control points, subflows and verification from traces.
- This allows configurable flows, which Decision 042 left out of scope. The rest of Decision 042 stands: OpenSpec owns its phases, and Automa adds no setting that OpenSpec already has.
- Milestone 6 of [the change engine plan](../plans/change-engine.md) becomes the work that makes flows the backbone. It starts with the prototype.
- `decision check`, which checks that acceptance came before integration, becomes one case of checking that a flow was followed.
- Later, an agent may propose a better flow from what projects have learned. Such a proposal is a change to a flow, which a judge accepts like any other change. This is a direction for the future and not planned work.

## Amendment: the format

The investigation `prototype-flow-format` chose the format, and the owner accepted it on December 18, 2026. A flow is a statechart in XState's machine format, written as YAML in a `yaml flow` block on the flow's own page, with the Mermaid diagram generated onto the same page. The prototype loaded OpenSpec's lifecycle and the change flow in XState 5, generated diagrams that passed Automa's Mermaid check, noticed simulated changes in OpenSpec's workflows, and replayed four real changes from this repository, reporting simulated steps out of order. Replaying real history also found two transitions the first change flow had missed, which shows why each flow is replayed as part of its review.

Open for the architecture in milestone 6.3: whether Automa depends on XState or reads the format itself, and how a check handles steps without a trace, an unknown push time and withdrawn requests.

## Amendment: commands may wrap OpenSpec-owned steps (December 20, 2026)

Withdrawn the same day by [Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md): OpenSpec hands out the instruction at each lifecycle hook, so Automa commands neither wrap OpenSpec-owned steps nor hand out step guidance. The text below is kept for history.

The owner decided on December 20, 2026, from the investigation `pilot-flow-evidence-in-toto`: an Automa command may run an OpenSpec-owned step, such as `openspec archive`, as the effect of a flow transition, so the step can leave a signed record, and may hand out the guidance for that step. OpenSpec still owns its lifecycle and processes, and the read-only description of that layer stands; [Decision 061: Verify that a flow was followed from signed step records](061-verify-flows-from-signed-step-records.md) proposes the mechanism and remains proposed.
