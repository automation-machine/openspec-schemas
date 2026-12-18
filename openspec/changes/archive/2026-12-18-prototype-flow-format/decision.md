---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff: adopt statecharts in XState's machine format, written as YAML, as the format for Automa's flows. Each flow lives as a `yaml flow` block on its own page, and the Mermaid diagram is generated onto the same page. The next step is milestone 6.1 of [the change engine plan](../../../../docs/plans/change-engine.md): write every flow in this format, first as it works today.

The format met the five criteria in [the proposal](proposal.md), with one qualification: both definitions loaded in XState 5; the generated diagrams passed Automa's Mermaid check; the read-only OpenSpec lifecycle was compared mechanically with the installed OpenSpec and three simulated OpenSpec changes were each reported; four real changes from this repository replayed as followed while simulated violations were reported; and Automa's concepts fit in `meta`. Criterion 4 asked for the final state; the replays reach the last step that leaves a trace, because cleanup leaves none by design.

## Evidence and remaining uncertainty

[The investigation](investigation.md) records the commands, inputs and outcomes. Replaying `rename-to-automa` found that the first definition lacked two transitions the change flow guide describes, asking the judge again after the plan or the result changed. Writing a flow down and replaying real history therefore found a gap before any code was written.

Remaining uncertainty, for 6.1 to 6.4: only steps that leave a trace can be checked; the `revise` and `request-changes` paths were checked only with simulated answers, and `reject` not at all; Git does not record when a push happened; a withdrawn decision request leaves no trace; the replay reports every event after the first violation; the pull-request branch, Discovery, Combined and other hosts were not exercised; and whether Automa depends on XState or reads the format itself is open.

## Consequences and follow-up

- Decision 057 is amended: the format is chosen, and its open points move to the architecture in 6.3.
- Milestone 6.1 writes every flow in this format and replays this repository's history against each one as part of its review, which an agent in a clean context performs before the owner.
- The prototype files stay with this change as the worked example; they are not product code.

## Durable record

[Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md) gains an amendment that records the chosen format and names this investigation. Accepting this change accepts the amendment.
