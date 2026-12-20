---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff: the flows under [docs/flows](../../../docs/flows/README.md) are the definition of the OpenSpec layer and the change core, as they work today and as their target.

Fourteen statecharts on eight pages load in XState and render as diagrams. The read-only OpenSpec pages match the installed OpenSpec 2.4.1, and a simulated change to its workflows, hooks or version is reported. Today's tracked route explains sixteen of the nineteen changes in this repository that have a decision file; the other three are real deviations, and writing the flows down found two gaps in the first definitions, which are fixed. The target flows accept the followed runs of the proof of concept and report the runs with skipped steps at the step that was skipped.

One flow serves Delivery, Discovery and Combined. They differ in one thing that matters to the route: whether the change has tasks to implement.

## Evidence and remaining uncertainty

[The investigation](investigation.md) has the checks, their output and the list of differences between today and the target. All seven criteria of [the proposal](proposal.md) are met, with one limit on criterion 4: a replay stops at the first step that does not fit, so a run with two deviations shows only the first.

Seven questions came up that no decision answers. They are listed in the investigation with a recommendation each, and none is drawn as decided. The two that shape the code most are where the last record of a tracked change is written, given that OpenSpec has no hook after the archive, and what happens to a result that changed after the archive.

## Consequences and follow-up

- The seven questions are answered by an Automa maintainer before the target is built; each answer that matters for the product becomes a decision record.
- The remaining four groups of milestone 6.1 follow in their own changes: the decision request lifecycle, verification and acceptance IDs, installation, and the maintainer workflows.
- Batch 3 of the rewrite of the decision records can start: the record on the three workflows, and the flow parts of Decisions 064 to 067.
- Milestone 6.3 decides where the rendering and replay scripts live in the product and whether Automa depends on XState. The scripts here are throwaway.
- [The change flow guide](../../../docs/guide/change-flow.md) still draws today's flow by hand; milestone 6.5 replaces it with the generated diagram.

## Durable record

The flow pages under `docs/flows/` are the durable record. No decision record is added by this change: the flows draw what Decisions 057, 062, 063 and 064 already decided, and the open questions are not decided yet.
