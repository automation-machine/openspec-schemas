---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff: the flows under [docs/flows](../../../docs/flows/README.md) are the definition of the OpenSpec layer and the change core, as they work today and as their target.

There are eight statecharts on four pages: OpenSpec's change with its three states and its hook points, the tracked route with its subflows for creating and applying a change, closure, and the direct route. One tracked route serves Delivery, Discovery and Combined; they differ in whether the change has tasks. Four rules hold for every flow and are stated once instead of being drawn in each: what counts as work, asking a judge again, a review before a judge is asked, and writing down what was agreed.

The first version was twice the size. An Automa maintainer found it too complicated and would not accept it with ten questions open. Each flow was then reviewed in a clean context for what could be removed, and the maintainer made seventeen choices from those reviews. A final review found three of them wrong, each a simplification that had not been checked against what OpenSpec and the acceptance check really do, and four more choices corrected them. The same sixteen of nineteen changes in this repository's history follow the flow before and after.

## Evidence and remaining uncertainty

[The investigation](investigation.md) has the checks, their output, the difference between today and the target, and the answers to the questions.

Against [the proposal](proposal.md): criteria 1, 2, 5, 6 and 7 are met. Criterion 3 is met in part, because no judge in this repository's history answered `revise`, `request-changes` or `reject`. Criterion 4 holds with a limit: a replay stops at the first step that does not fit. The proposal's scope named intake and the flow check as flows; the reviews showed that neither is one, and the pages say why.

Five points are open and listed in the investigation: a pull request that waits, where a waiver is kept, a second direct record before the commit, the flow of the decision request, and what happens to a rejected change. Drawing today's flow from the product also found three faults in the installed guidance, which are listed on the page of the tracked route for correction.

## Consequences and follow-up

- Milestones 6.3 and 6.4 design and build from these flows. The first product changes are the six lifecycle actions, the record commands, the flow check with its decision point, a cleanup that finds every finished branch, and the corrections to the installed guidance.
- The remaining four groups of milestone 6.1 follow in their own changes, written by the ten rules. The decision request comes first, because the review before a judge is asked belongs to it.
- Batch 3 of the rewrite of the decision records can start: the record on the three workflows.
- [The change flow guide](../../../docs/guide/change-flow.md) still draws today's flow by hand; milestone 6.5 replaces it with the generated diagrams.

## Durable record

The flow pages under `docs/flows/` are the durable record, with the lesson in [A flow gets simpler when a repeated pattern becomes one rule](../../../docs/learnings/flows-get-simpler-with-rules.md). The choices made on the way are proposed as amendments to four records, which an Automa maintainer accepts with this change:

- [Decision 056: Cleanup removes only what it can prove is finished](../../../docs/decisions/056-cleanup-removes-only-what-it-can-prove-is-finished.md): when cleanup runs.
- [Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md): bookkeeping, the last record, where the flow check runs and the action before a change is created.
- [Decision 063: Build on a change engine through its hook points](../../../docs/decisions/063-build-on-a-change-engine-through-its-hook-points.md): OpenSpec has states, not phases.
- [Decision 064: A judge decides from a decision request](../../../docs/decisions/064-a-judge-decides-from-a-decision-request.md): plan approval without tasks, asking again, the review, the decision artifact, the route, and waive or revert for flow findings.
