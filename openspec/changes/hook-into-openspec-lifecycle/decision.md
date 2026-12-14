---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff. Add Cliewen's plan approval, acceptance and closure as lifecycle actions in `openspec/config.yaml`, written and removed by `init`, `update` and `uninstall`, and keep the custom schemas (alternative B in [the investigation](investigation.md)). Without the actions, an agent started from OpenSpec's own apply and archive skills skipped both judge steps; with them, it took both at the right point. A preset is not needed for that and would move the schemas out of `openspec/schemas/`.

## Evidence and remaining uncertainty

See [Experiments](investigation.md#experiments). One attempt per case with one model; the action wording was written for the test. Merging into a project's existing `lifecycle` block and `suggest` mode were not tested.

## Consequences and follow-up

A separate `cliewen-delivery` change should:

- write, update and remove `cliewen-*` actions and triggers, leaving other lifecycle entries untouched, and refuse to write into an invalid block;
- keep OpenSpec 2 as the baseline and tell the user when the `openspec` it finds is older than 2.3, where the actions are ignored and only the schema text applies;
- word the closure action to include integration (`acceptance.integration`), which the trial agent skipped;
- carry the two open findings from [the plan approval and acceptance trial](../../../docs/testing/decision-guidance-agent-001.md): allow `.cliewen-openspec/reviews/` after acceptance, as the owner chose, and state in the proposal step that plan approval comes after `tasks.md`;
- run an agent trial per hook from OpenSpec's own skills, as here.

## Durable record

[Decision 045: Attach the judge steps to OpenSpec's lifecycle actions](../../../docs/decisions/045-attach-judge-steps-to-openspec-lifecycle.md), proposed until the owner accepts it.
