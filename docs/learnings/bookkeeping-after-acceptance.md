---
type: learning
status: tentative
scope: [.automa/decisions, docs/decisions, docs/plans, src/acceptance.ts]
lastVerified: 2026-12-21
source: The closure of design-the-trace-and-flow-check on December 21, 2026, and OpenCode's tracked agent run on the sixth iteration of its prototype
---
# Bookkeeping after an acceptance goes in its own integration

## Situation and observation

After a judge accepts a change, the agent often updates documentation that only records the acceptance: the status of a decision amendment, the decisions index, the plan. `automa decision check` compares everything between the integration branch and the candidate with what the judge accepted. After acceptance it allows only decision files, review records, synced specs and change folders. A documentation edit on top of the accepted change therefore fails the check, even in a separate commit. OpenCode hit the same thing in an agent run when it added a learning as its own recorded direct change before pushing.

## Evidence and correction

Integrate the accepted change first, then push the bookkeeping on its own, so the check judges it against the new integration branch. On December 21, 2026 this gave a pass for both pushes, where one push with both had failed.

Better still, commit edits that record an expected acceptance on the change's branch before acceptance is requested, and name them in the request's effect.

Milestone 6.4 settles the cause: the flow check knows which run explains which path, and `decision check` becomes one case of it. Until then, use the order above.

## Maintenance

Retire this note when `automa flow check` judges a later recorded run on top of an accepted change on its own.
