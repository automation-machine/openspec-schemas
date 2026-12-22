# Proposal

## Why

A judge approves the plan of a change before it is implemented. If the plan is edited after that, the approval no longer covers it, and [the flows' rule for asking again](../../../docs/flows/README.md#asking-again) says that the judge is asked again. Automa does not hold to that rule in two places. A trial in a temporary project on December 22, 2026 showed both:

- **Apply can start on a plan that the judge did not approve.** `automa trace record --step change.apply.before` refuses a plan without the answer `approve`, but it does not look at whether the plan has changed since. After an edit to `proposal.md`, `decision show` reported the approval as `stale`, and the command still recorded the start.
- **A file added to the plan is not noticed at all.** An approval covers the files that existed when it was requested. After a new spec file or a new `design.md` was added, `decision show` still reported the approval as `answered`.

The installed guidance has the same gap: it tells the agent to look for an answer `approve`, not to check that the approval still covers the plan.

## What Changes

- **The start of apply is refused on a changed plan.** `trace record --step change.apply.before` prints `REFUSED`, names the files that changed, records nothing and exits with code 3, as it does today for a plan without approval. The same holds when the request was edited after the answer.
- **A file added to the plan makes the approval stale.** `decision list` and `decision show` name the added file. An unanswered request becomes `outdated` in the same way, and `decision answer` refuses it.
- **The guidance says when an approval counts.** Before implementing, the agent checks that the change's latest plan approval has the state `answered` and the option `approve`. Otherwise it asks the judge and stops.
- **Two existing refusals get acceptance criteria.** The code already refuses the start of apply when a change's schema is swapped for one without tasks after an earlier record, and refuses to record in a shallow clone that lacks the commit where the work started. The spec does not say so yet.

Ticking off tasks does not make an approval stale. An edit to the plan while apply is running does not stop it: the check happens when apply starts or resumes, and the judge's acceptance covers the final result.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `run-trace`: refuse the start of apply when the approval does not cover the current plan, and state the two existing refusals.
- `decision-queue`: a file added to the plan makes its approval stale or its request outdated, and the guidance says when an approval counts.

## Impact

- **Users:** someone who edits an approved plan and then starts or resumes apply must get the plan approved again. This includes adding a task after the judge asked for changes to the result. A correction that needs no edit to the plan needs no new approval.
- **After updating Automa:** an approval of a plan that later gained a file is shown as `stale`, unless the result of that change is already accepted. No decision file is rewritten.
- **Code:** `src/decisions.ts`, `src/trace.ts`, `schemas/base/instructions/plan-approval-check.md`, and their tests.
- **Documentation:** `docs/guide/cli.md`, `docs/guide/decisions.md`, `docs/architecture/trace.md`, `docs/flows/tracked-change.md` and `CHANGELOG.md`. No flow gets new steps.
- **Plan:** this is the change named after change 3 in milestone 6.4 of [the change engine plan](../../../docs/plans/change-engine.md).
- **Riskiest assumption:** that asking again after every edit to the plan is worth the interruption. The alternative is to let the agent judge which edits matter, which leaves the judge unable to rely on the approval.
