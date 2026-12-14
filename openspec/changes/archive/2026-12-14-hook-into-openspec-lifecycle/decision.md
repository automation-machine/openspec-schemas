---
type: decision
status: accepted
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff. Write Cliewen's plan approval, acceptance and closure guidance under `operations.apply` and `operations.archive` in `openspec/config.yaml`, through `init`, `update` and `uninstall`, and keep the custom schemas (alternative B2 in [the investigation](investigation.md)). Without guidance outside the schemas, an agent started from OpenSpec's own apply and archive skills skipped both judge steps; with operations guidance it took both. Operations reach every OpenSpec 2 version, unlike lifecycle actions, which need 2.3. The [feature map](investigation.md#feature-map) shows that the other Cliewen features already reach agents through artifact instructions.

## Evidence and remaining uncertainty

See [Experiments](investigation.md#experiments). One attempt per case with one model; the guidance wording was written for the test. Not observed: how OpenSpec 2.0's older skills follow operations guidance, and how Cliewen's entries combine with a project's own operations guidance.

## Consequences and follow-up

A separate `cliewen-delivery` change should:

- write, update and remove Cliewen's entries under `operations.apply` and `operations.archive`, leaving other entries untouched;
- word the archive guidance to include integration (`acceptance.integration`), which the trial agent skipped;
- carry the two open findings from [the plan approval and acceptance trial](../../../../docs/testing/decision-guidance-agent-001.md): allow `.cliewen-openspec/reviews/` after acceptance, as the owner chose, and state that plan approval comes after `tasks.md`;
- replace this repository's hand-written `operations.archive` entry with the installed one;
- run an agent trial per operation from OpenSpec's own skills, as here.

## Durable record

[Decision 045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance](../../../../docs/decisions/045-attach-cliewen-steps-to-openspec-operations.md), accepted by the owner on December 14, 2026.
