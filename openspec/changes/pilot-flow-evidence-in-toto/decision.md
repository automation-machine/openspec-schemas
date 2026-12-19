---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff: build the mechanism that the pilot tested. Commands own the transitions and hand out the guidance for a step with a receipt. Each step writes one signed in-toto Link attestation in a DSSE envelope, chained to the previous record through its materials. A gate reconciles the log with the repository and runs in CI from a pinned package. The design goes into the architecture in milestone 6.3 of [the change engine plan](../../../docs/plans/change-engine.md), and the commands into milestone 6.4.

The pilot met four of the five criteria in [the proposal](proposal.md) and met the fifth for cost only:

- A followed flow landed, by a script, by Claude Code and by Codex CLI.
- A skipped step was refused at the transition, and going around the commands was refused at the gate, in all three.
- Edited or removed records, and a record signed with an untrusted key, were refused. A record rewritten with the *trusted* key was accepted, which is a limit and not a failure.
- The overhead was 10 percent in cost, within the 20 percent limit, but 24 percent in output tokens, on two runs per mode and a short flow.

[The investigation](investigation.md) has the commands, the runs and the figures.

## Evidence and remaining uncertainty

The mechanism holds against an actor who has no access to the signing key. Against one who has, it gives no protection, so the key must be held outside the actor, by CI or by a factory's orchestrator. For a solo project with a local key it is tamper evidence against edits and nothing more, and the guide must say so.

Remaining uncertainty, for the architecture and the commands: whether judge steps need a predicate of their own; where the receipt belongs in a record; how a step that OpenSpec owns, such as archive, becomes a named operation; how the gate treats squash and rebase merges, which were not tried; an audit after the merge for the steps that follow it; and whether the token overhead stays acceptable in a complete flow of seven steps, which was not measured. The checker must be a pinned package that CI runs and not a file of the project under test, and effects must be named operations and not shell strings.

## Consequences and follow-up

- [Decision 061: Verify that a flow was followed from signed step records](../../../docs/decisions/061-verify-flows-from-signed-step-records.md) records the choice. It is proposed until the owner accepts this change.
- Milestone 6.3 draws the design: the records, the receipt, the gate, who holds the key, and the boundary to OpenSpec's steps. Milestone 6.4 builds it in small changes, with the judge steps on the existing decision records.
- The replay from artifacts in the earlier prototype remains for history from before the log exists.
- The prototype stays with this change as the worked example; it is not product code.

## Durable record

[Decision 061: Verify that a flow was followed from signed step records](../../../docs/decisions/061-verify-flows-from-signed-step-records.md), proposed here. Accepting this change accepts it.
