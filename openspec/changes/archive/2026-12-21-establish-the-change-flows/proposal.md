# Investigation proposal

## Question and motivation

What are the flows of the OpenSpec layer and of the change core, written as statecharts: first as they work today, then as they should work once every run leaves a trace? And what is the difference between the two, as a work list for the code?

Automa is built around its flows ([Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md)), and today only one of them is written down in the chosen format, as a prototype. Milestone 6.1 of [the change engine plan](../../../../docs/plans/change-engine.md) writes every flow, in six groups. This change takes the first two groups together, because the change core attaches to the OpenSpec layer at every step and neither can be checked without the other. An Automa maintainer asked for this on December 20, 2026.

Three things depend on the result:

- The trace and the flow check of [Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md) need a definition to replay records against.
- Batch 3 of the rewrite of the decision records waits for these flows: the record on the three workflows, and the flow parts of Decisions 064 to 067.
- The refactoring in milestone 6.4 takes its work list from the difference between today and the target.

## Scope and constraints

The investigation writes these flow pages, each with a statechart in XState's machine format as YAML and a Mermaid diagram generated from it:

| Layer | Flow | Kind |
|---|---|---|
| OpenSpec, read-only | The lifecycle of a change | Lifecycle |
| OpenSpec, read-only | Its processes as far as Automa relies on them: creating a change, the apply loop, archiving | Workflow |
| OpenSpec, read-only | The hook points, each with the OpenSpec version that introduced it | List, checked against the installed OpenSpec |
| Automa | Intake and route: how a piece of work becomes a direct run or a tracked change | Workflow |
| Automa | The direct route | Workflow |
| Automa | The tracked route for Delivery, Discovery and Combined | Workflow |
| Automa | Closure, shared by the three as a subflow | Workflow |

Each Automa flow is written twice: as it works today, and as the target. The target adds what is already decided: one record per step at OpenSpec's lifecycle hooks and one record for a direct run (Decision 062), the control point for flow findings ([Decision 064: A judge decides from a decision request](../../../../docs/decisions/064-a-judge-decides-from-a-decision-request.md)), and the two steps that today stand as temporary rules in `AGENTS.md`: capturing what was agreed, and a review in a clean context before each control point. Each step says who performs it (OpenSpec, Automa or a judge), which hook point it attaches to, which setting controls it and which record it leaves.

Constraints:

- OpenSpec's flows are described as OpenSpec does them and are not changed.
- Every flow is kept simple: a top-level flow with a few large steps, and a subflow for a step that needs detail. A flow that becomes complicated is split or rethought.
- Every flow has a start and final states whose names say how it ended.
- The target adds no step that is not already decided. A step the investigation finds missing is listed as a question for an Automa maintainer, not drawn.
- The pages live under `docs/flows/` and use the words of [the glossary](../../../../docs/glossary.md).

Out of scope: the other four groups of milestone 6.1 (the decision request lifecycle, verification and acceptance IDs, the installation lifecycle, and the maintainer workflows), product code, the guide, and the architecture questions of milestone 6.3, such as whether Automa depends on XState.

## Decision criteria and investigation limits

The flows are ready to build on when all of these hold:

1. **They load.** Every definition loads in XState 5 without errors, and every generated diagram passes `automa docs check`.
2. **The OpenSpec layer matches the installed OpenSpec.** A script compares the lifecycle, the workflows and the six lifecycle hooks with OpenSpec 2.4.1 and reports a simulated added workflow, a removed workflow, a removed hook and a new version.
3. **Today's flows explain this repository's history.** At least six real changes replay as followed, including a Delivery change, a Discovery change, one whose plan was revised and one whose acceptance was asked twice. Each mismatch is either a gap in the definition, which is fixed, or a real deviation, which is named.
4. **The target flows explain the proof of concept.** The traces kept with [the investigation that defined the heart of Automa](../2026-12-20-define-the-heart-of-automa/investigation.md) replay against the target: the followed runs pass, and the runs with skipped steps are reported at the step that was skipped.
5. **The difference is a work list.** Every difference between a flow today and its target is one line that names the step, what changes and which decision asks for it.
6. **Each flow is simple.** No top-level flow has more than about eight steps, and every final state has a name that says how the flow ended.
7. **An agent in a clean context has reviewed the flows** before an Automa maintainer judges them.

Limits: the scripts are throwaway and stay in this change folder, starting from those of [the investigation that prototyped the flow format](../2026-12-18-prototype-flow-format/decision.md); no paid agent runs; and the investigation stops and asks whenever a flow would need a step that no decision covers.

## Existing knowledge

- [Flows: the backbone of Automa](../../../../docs/architecture/flows.md) explains the two kinds of flows, the two layers and the control points.
- The prototype holds a first lifecycle of a change and a first change flow for Delivery, with scripts that render, load, check and replay them. Its replay found two transitions the first definition had missed.
- [The change flow guide](../../../../docs/guide/change-flow.md) draws today's flow by hand.
- [Decision 063: Build on a change engine through its hook points](../../../../docs/decisions/063-build-on-a-change-engine-through-its-hook-points.md) lists the hook points and what Automa attaches to each.
- The heart investigation found that OpenSpec's `change.create.completed` hook comes before any planning artifact exists, that no hook follows `change.archive.completed`, and that work after the archive therefore needs a run of its own.
