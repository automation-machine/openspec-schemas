---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff. Add one instruction to the shared guidance that every artifact step and the apply step receive (alternative A in [the investigation](investigation.md)). Without it, agents recorded no decision in six cases; with it, they recorded each significant decision with the intended status, skipped the trivial one, named the records in their handoff and asked for acceptance. A record command or a plan comparison is not needed on this evidence.

## Evidence and remaining uncertainty

See [Experiments](investigation.md#experiments). One attempt per case with one model, so no rate. Decisions made in plain conversation, outside OpenSpec's steps, were not tested, and no Cliewen guidance reaches the agent there today.

## Consequences and follow-up

A separate `cliewen-delivery` change should:

- add the instruction, with the significance test, the three sources (conversation, the agent's own choices, decisions inferred from the existing system), the statuses accepted, proposed and inferred, quirks as learning notes or an offer to turn them on, and a handoff line per record;
- record a choice the user makes in answer to the agent's question as accepted with the user's words, and have `design.md` link to records instead of holding product decisions alone;
- add `inferred` to the decision record template and its guidance, and say how it becomes accepted;
- review the conversation since the last record at each OpenSpec step, so decisions from chat are caught when the work becomes a change;
- turn learning notes on by default for new projects, and let a learning note link to its change, plan item or milestone, or state where and how it was found;
- run an agent trial per source, as here, plus one where the decision is made in chat before the user asks for a proposal.

Open questions for the owner: how a decision made in chat that never becomes a change should be caught, for example by a skill or a line in the project's instructions; and whether `update` turns learning notes on in existing projects or only tells the user that the default changed.

A finding for the plan: a test review record needs plain hex digests while decision files use a `sha256:` prefix, and the prefix gives only "Invalid input". An agent in the trial reported it as a quirk.

## Durable record

[Decision 050: Record product decisions as decision records](../../../docs/decisions/050-record-product-decisions.md), proposed until the owner accepts it.
