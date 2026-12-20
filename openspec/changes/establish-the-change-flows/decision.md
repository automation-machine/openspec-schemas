---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff: the flows under [docs/flows](../../../docs/flows/README.md) are the definition of the OpenSpec layer and the change core, as they work today and as their target.

Fifteen statecharts on seven pages load in XState and render as diagrams. The names in the read-only OpenSpec pages match the installed OpenSpec 2.4.1, and a simulated change to its workflows, hooks or version is reported. Today's tracked route explains sixteen of the nineteen changes in this repository that have a decision file. Of the other three, one predates plan approval, one followed the rule of its time, and one was closed before its plan was complete. Replaying history found two gaps in the first definitions, which are fixed. The target flows accept the followed runs of the proof of concept and report the runs with skipped steps at the step that was skipped.

One flow serves Delivery, Discovery and Combined. They differ in one thing that matters to the route: whether the change has tasks to implement.

## Evidence and remaining uncertainty

[The investigation](investigation.md) has the checks, their output and the list of differences between today and the target. Criteria 1, 2, 5, 6 and 7 of [the proposal](proposal.md) are met. Criterion 3 is met in part and criterion 4 with a limit:

- Criterion 3 asked for a change whose plan was revised. No judge in this repository's history answered `revise`, `request-changes` or `reject`; the closest case is a plan approved again after it changed.
- Criterion 4 holds with a limit: a replay stops at the first step that does not fit, so a run with two deviations shows only the first.
- Criterion 7, the review in a clean context, was done and asked for changes. It found that the first target contradicted Decisions 062 and 064 in closure and that OpenSpec's apply hooks were described wrongly. All its findings were applied. A second review of the corrections recommended approval with small fixes, which were applied too.

The proposal also asked for the OpenSpec version that introduced each hook point. That is known only for the lifecycle hooks, which came with 2.3.

Ten questions came up that no decision answers. They are listed in the investigation. Where an accepted decision already points one way, the target follows it, except for plan approval of a Discovery change, where the target keeps today's behavior and the question says so. The ones that shape the code most are where closing edits are recorded, given that OpenSpec has no built-in hook after the archive, and what repeated apply records mean.

## Consequences and follow-up

- The ten questions are answered by an Automa maintainer before the target is built; each answer that matters for the product becomes a decision record.
- The remaining four groups of milestone 6.1 follow in their own changes: the decision request lifecycle, verification and acceptance IDs, installation, and the maintainer workflows.
- Batch 3 of the rewrite of the decision records can start: the record on the three workflows, and the flow parts of Decisions 064 to 067.
- Milestone 6.3 decides where the rendering and replay scripts live in the product and whether Automa depends on XState. The scripts here are throwaway.
- [The change flow guide](../../../docs/guide/change-flow.md) still draws today's flow by hand; milestone 6.5 replaces it with the generated diagram.

## Durable record

The flow pages under `docs/flows/` are the durable record. No decision record is added by this change: the flows draw what Decisions 057, 059, 062, 063 and 064 already decided, and the open questions are not decided yet.
