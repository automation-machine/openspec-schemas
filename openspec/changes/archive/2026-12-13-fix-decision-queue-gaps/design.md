# Design

## Context

The decision queue ([Decision 036: Present every decision point as an explicit decision request](../../../../docs/decisions/036-explicit-decision-requests.md)) computes state when it is read and never stores it. Acceptance binds a candidate tree and a base ([the change flow](../../../../docs/guide/change-flow.md)).

## Decisions

- **Refuse instead of guessing a base.** When the candidate is the base, the request refuses. Binding the remote tip instead would need network state and would still be wrong when the remote is behind. Working on a branch is already the documented flow.
- **`outdated` is a fourth computed state** for unanswered requests whose bound paths changed. `stale` stays reserved for answers.
- **Withdraw deletes the file.** A pending request records no decision, so nothing is lost; Git keeps the history. Answered decisions cannot be withdrawn.
- **Acceptance covers the approval.** `viewDecision` receives the set of changes with an accepting `accept-change` answer from the same listing; an approval for one of them is `answered` whatever its paths now contain. `decision check` is unchanged: it already treats archived and approved changes alike.

## Risks

- A JSON consumer that switches on the state must learn `outdated`. The changelog says so.
