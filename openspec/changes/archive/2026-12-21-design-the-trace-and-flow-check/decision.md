---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff: lock the design of the trace and the flow check, and build it in milestone 6.4 of [the change engine plan](../../../docs/plans/change-engine.md).

The design is one rule and three around it. A record notes the content of every work path a run changed. The flow check reads one commit and asks whether every work path that differs from a baseline holds content that a record saw, whether each run built on such content, whether each tracked change followed its route, and whether each change folder is what the judge accepted. Because it reads one commit and not a range or a working tree, the answer is the same in every clone, whatever the order of integration, and it does not change once the work has landed.

An Automa maintainer set the method on December 21, 2026: iterate until it works, show that it works, then lock. It took six iterations. One reviewer in a clean context attacked the prototype five times. It broke it in eight, seven, two and two places, and the fifth time it confirmed the last corrections and recommended locking the design with the stated limits. Every fault is corrected or stated as a limit, and its cases are among the fifty-six scripted runs, which all give the expected answer. Agent runs with three hosts found three more faults that no script had, and those are corrected too.

## Evidence and remaining uncertainty

[The investigation](investigation.md) has the design, the nine answers, every case and the limits.

Against [the proposal](proposal.md): all fourteen cases give the expected answer. Agents followed it without being told about records: three hosts on the direct route, and each of the three took a tracked change to the integration branch with all five records, no findings and Automa's own acceptance check passing. The independent review was done five times, and the last one recommends locking.

What is not shown: the one correction made after the last review, which keeps an edited record that a judge let stand from being reported again when later records follow it, has a scripted case but was not attacked; Claude Code's tracked change that landed was run on the fifth iteration and checked with the sixth, and its run on the sixth stopped at a plan approval the product should not have let it request; the flow check and Automa's acceptance check disagree about a recorded direct change made on top of an accepted change, which the build must settle; and three things the mechanism needs do not exist in the product yet, so the scripted runs wrote them by hand or kept the trace in a folder the acceptance check allows.

## Consequences and follow-up

- **A fault in the product is to be fixed first:** a plan approval can be requested without the option `approve`, which is the only answer Automa counts as an approval.
- **Milestone 6.4 builds it,** from [The trace and the flow check](../../../docs/architecture/trace.md). The first product changes are the three the mechanism needs: an acceptance check that lets the trace change after acceptance, the content of the change folder noted when acceptance is requested, and a decision point for flow findings.
- **The build settles one disagreement:** a recorded direct change on top of an accepted change that is not yet integrated passes the flow check and fails Automa's acceptance check.
- **The target flows are corrected** under `docs/flows/`: apply ends with the request for acceptance, which records the change folder; a revert in closure takes out what the findings name and the check runs again; the direct route names its carrier.
- **Batch 3 of the rewrite of the decision records can start,** and the remaining four groups of milestone 6.1 follow by the ten rules for writing a flow.
- **Signing the records** ([Decision 061: Verify that a flow was followed from signed step records](../../../docs/decisions/061-verify-flows-from-signed-step-records.md)) can now be investigated on a mechanism that exists.

## Durable record

- [The trace and the flow check](../../../docs/architecture/trace.md) describes the mechanism and its limits.
- [Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md) and [Decision 064: A judge decides from a decision request](../../../docs/decisions/064-a-judge-decides-from-a-decision-request.md) each carry an amendment proposed by the agent, which an Automa maintainer accepts with this change.
