---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff for what is checked, further investigation for what is not.

**Accepted with this change:** today's flows of the change core, the page on OpenSpec's change and its hook points, and the ten rules for writing a flow, all under [docs/flows](../../../../docs/flows/README.md). They are eight statecharts on four pages. One tracked route serves Delivery, Discovery and Combined; they differ in whether the change has tasks. Today's flows are drawn from the installed schemas, guidance and code, and sixteen of the nineteen changes in this repository's history follow them.

**Kept as drafts:** every target. A target shows the shape of its flow: the steps, the control points and where records are written. The mechanism underneath, the records and the flow check, is designed in milestone 6.3 of [the change engine plan](../../../../docs/plans/change-engine.md) with a prototype.

The first version was twice the size, and an Automa maintainer would not accept it with ten questions open. Reviewing each flow for what could be removed halved it. The same reviews kept finding faults in the target, and none in today's flows, because the target's open points are design questions that diagrams do not settle. [The investigation](investigation.md) lists nine of them, each with the case that broke the simple answer.

## Evidence and remaining uncertainty

Against [the proposal](proposal.md): criteria 1, 2, 6 and 7 are met. Criterion 3 is met in part, because no judge in this repository's history answered `revise`, `request-changes` or `reject`. Criterion 4 holds for order only: the target accepts the followed runs of the proof of concept and reports the skipped steps, and it stops at the first step that does not fit. Criterion 5 is met as a list of differences, and the list is provisional while the targets are drafts. The proposal named intake and the flow check as flows; the reviews showed that neither is one, and the pages say why.

Drawing today's flow from the product found three faults in the installed guidance, listed on the page of the tracked route: the closing review sits after acceptance, the Combined schema stops a third time on the status of its decision artifact, and a rejected change stays in `openspec/changes/`.

## Consequences and follow-up

- Milestone 6.3 comes next, as an investigation with a prototype that answers the nine design questions and is tried against the cases the reviews found. When it works, the targets are corrected and the decision records are amended.
- No decision record changes with this investigation. Amendments to Decisions 056, 062, 063 and 064 that the agent had drafted are withdrawn; the choices behind them that held are listed in the investigation.
- The remaining four groups of milestone 6.1 follow in their own changes, written by the ten rules.
- Batch 3 of the rewrite of the decision records waits for milestone 6.3, because the record on the three workflows depends on the target.
- [The change flow guide](../../../../docs/guide/change-flow.md) still draws today's flow by hand; milestone 6.5 replaces it with the generated diagrams.

## Durable record

The flow pages under `docs/flows/` are the durable record, with the lesson in [A flow gets simpler when a repeated pattern becomes one rule](../../../../docs/learnings/flows-get-simpler-with-rules.md).
