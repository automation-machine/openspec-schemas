---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Further investigation: do not bind the architecture yet. The first round showed that signed in-toto Link attestations in DSSE envelopes, guidance with a receipt and a gate that reconciles the log with the repository work for a script, Claude Code and Codex CLI, and that cost was 10 percent above the baseline on a short flow. But [the proposal](proposal.md) said to build only when all five owner-agreed criteria hold, and they did not all hold. Criterion 3 is not met against a holder of the signing key (E1), and the prototype's trusted keys and flow definition sat in the project tree the actor edits, so an actor could register its own key. Criterion 5 is 24 percent over in output tokens and was measured on a short flow, not on a complete one.

The owner decided on December 20, 2026 to investigate further before the architecture is bound: the next round tests signing without giving the actor the key, with the trusted keys and the flow definition pinned outside the project, and measures tokens and cost on a complete flow. A separate Discovery change carries that round. This change closes with the evidence, the owner's decisions below and the proposed Decision 061 it leaves behind.

Owner decisions recorded with this investigation:

- The flow gate reports with an exit code; enforcement stays the project's choice, as [Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md) says. A bypass or a forgery is seen after it lands unless the project sets a CI or host rule.
- Trusted public keys and the flow definition come from outside the project under test, like the checker.
- Signing gives tamper evidence against edits; protection against forgery depends on a custody design that the next round tests.
- Automa commands may wrap OpenSpec-owned steps such as archive and hand out step guidance; [Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md), [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](../../../../docs/decisions/058-keep-openspec-a-replaceable-change-engine.md) and [Decision 060: Stay ignorant of who does the work](../../../../docs/decisions/060-stay-ignorant-of-who-does-the-work.md) record that amendment, and [Decision 061: Verify that a flow was followed from signed step records](../../../../docs/decisions/061-verify-flows-from-signed-step-records.md) remains proposed.

## Evidence and remaining uncertainty

[The investigation](investigation.md) has the commands, the runs and the figures. The prototype shows the format and the checks; its reported runs are not a complete flow, and the fourth agent mode, `present`, is now in `agent-runs.sh` alongside baseline, pilot and bypass.

Remaining uncertainty, for the follow-up investigation and for milestone 6.3:

- Whether the signing key can be kept outside the actor while Automa commands write the records, for example by signing in CI or by an orchestrator, and what protection a solo project with a local key gets: tamper evidence against edits, not against its own key.
- Tokens and cost on a complete flow of seven steps; the first round measured two transitions after the owner's decision, 10 percent in cost and 24 percent in output tokens above the baseline.
- What happens when recording fails after an effect has run; whether judge steps need a predicate of their own; how the gate treats squash and rebase merges, which were not tried; and an audit after the merge for the steps that follow it.

The checker must be a pinned package that CI runs and not a file of the project under test; the trusted public keys and the flow definition must be pinned the same way. Effects must be named operations and not shell strings.

## Consequences and follow-up

- [Decision 061: Verify that a flow was followed from signed step records](../../../../docs/decisions/061-verify-flows-from-signed-step-records.md) remains proposed; this change records the owner's decisions and does not accept the mechanism.
- [Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md), [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](../../../../docs/decisions/058-keep-openspec-a-replaceable-change-engine.md) and [Decision 060: Stay ignorant of who does the work](../../../../docs/decisions/060-stay-ignorant-of-who-does-the-work.md) record the owner's decision of December 20, 2026 that Automa commands may wrap OpenSpec-owned steps and hand out step guidance; Decision 061 remains proposed.
- Milestone 6.3 draws the design and milestone 6.4 builds it after the follow-up investigation, with the judge steps on the existing decision records.
- The replay from artifacts in the earlier prototype remains for history from before the log exists.
- The prototype stays with this change as the worked example; it is not product code.

## Durable record

[Decision 061: Verify that a flow was followed from signed step records](../../../../docs/decisions/061-verify-flows-from-signed-step-records.md) stays proposed and is carried into the follow-up investigation. Decisions 057, 058 and 060 are amended as recorded above.
