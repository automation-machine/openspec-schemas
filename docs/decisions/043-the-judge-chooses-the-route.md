---
type: decision
category: product
status: superseded
---
# Let the judge choose the route without a record

Superseded on December 20, 2026 by [Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md): the direct route stays, and it leaves one record with the reason for the change and the paths it changed.

## Context

[Decision 039: Keep two routes and let direct work carry a task list](039-two-routes-with-optional-direct-task-list.md) kept two routes, direct and tracked, chosen by one question: does the work change the accepted contract? It also made the choice a decision: choosing direct was recorded with `auto` policy, and choosing direct against a tracked recommendation was an override with its risk recorded and checked in CI. Milestone 3 of [the change engine plan](../plans/change-engine.md) was to build those two decision types.

When milestone 3 came up on December 12, 2026, the records turned out to prevent nothing:

- The judge, a person or an agent with the authority to answer, has already made the choice when it would be recorded. A record of "direct" only repeats it, and an override request would ask the judge to approve its own decision.
- CI cannot see what an override would protect. A behavior change in code that leaves the specs alone looks like any small fix.
- A recorded direct choice for every small fix produces files that nobody reads. Commit history already shows what landed.

## Decision

The judge chooses the route, and the choice is final. Cliewen asks the question and recommends a route; it does not record the choice, ask for an override, or check the choice in CI. A wrong choice is the judge's responsibility.

The rest of Decision 039 stands: there are exactly two routes, one question chooses between them, and direct work may carry an optional ordered task list without becoming tracked.

This does not weaken checks that verify a judge's own answer. [Candidate-bound acceptance](../guide/change-flow.md) still checks that what lands is exactly what the judge accepted.

## Status and consequences

The owner decided this on December 12, 2026: "Hvis brugeren vælger direkte route er det deres valg. Hvorfor pokker skal det registreres?" and "Forhåbentlig er det en judge der vælger rigtigt. Ellers ligger problemet der."

This supersedes Decision 039, whose kept parts are restated above. Milestone 3 has nothing left to build and is dropped; the optional task list for direct work moves to milestone 4, where the inbox holds todos with subtasks. Route choice and override leave the list of decision types in [Decision 036](036-explicit-decision-requests.md).
