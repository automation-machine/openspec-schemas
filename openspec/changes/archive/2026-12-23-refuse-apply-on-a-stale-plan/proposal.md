# Proposal

## Why

A judge approves the plan of a change before it is implemented. If the plan is edited after that, the approval no longer covers it, and [the flows' rule for asking again](../../../../docs/flows/README.md#asking-again) says that the judge is asked again. Automa does not hold to that rule in two places. A trial in a temporary project on December 22, 2026 showed both:

- **Apply can start on a plan that the judge did not approve.** `automa trace record --step change.apply.before` refuses a plan without the answer `approve`, but it does not look at whether the plan has changed since. After an edit to `proposal.md`, `decision show` reported the approval as `stale`, and the command still recorded the start.
- **A file added to the plan is not noticed at all.** An approval covers the files that existed when it was requested. After a new spec file or a new `design.md` was added, `decision show` still reported the approval as `answered`.

The installed guidance has the same gap: it tells the agent to look for an answer `approve`, not to check that the approval still covers the plan. It also tells the agent to write notes and results into the plan's own files, which would make every approval stale once the rule holds.

## What Changes

- **The start of apply is refused on a changed plan.** `trace record --step change.apply.before` prints `REFUSED`, names the files that changed, records nothing and exits with code 3, as it does today for a plan without approval. The same holds when the request was edited after the answer.
- **A file added to the plan makes the approval stale.** `decision list` and `decision show` name the added file. An unanswered request becomes `outdated` in the same way, and `decision answer` refuses it.
- **The guidance says when an approval counts.** Before implementing, the agent checks that the change's latest plan approval has the state `answered` and the option `approve`. Otherwise it asks the judge and stops.
- **Notes and results get their own file.** During implementation the agent only ticks tasks in the approved files. Notes and results go in `verification.md` in the change's folder, which is not part of the approval. If the plan itself must change, the agent asks the judge again. In Combined the agent also no longer writes the source of the approval into `decision.md`; it only sets `status: accepted`, and the recorded answer holds the source.
- **Only real changes to the plan count.** Every form of task that Automa counts can be ticked, such as `1. [ ]` and `+ [ ]`, not only `- [ ]`. Under `specs/`, only Markdown files belong to the plan, so a `.DS_Store` does not matter.
- **An accepted result covers only its own change's plan approval, and only after the archive.** Today an accepted result for a name keeps every plan approval with that name valid, also while the change is active and also for a later change that reuses the name.
- **The latest request always has the highest number.** Today a new request can reuse the number of a withdrawn one, and an older request then looks like the latest.
- **Two existing refusals get acceptance criteria.** The code already refuses the start of apply when a change's schema is swapped for one without tasks after an earlier record, and refuses to record in a shallow clone that lacks the commit where the work started. The spec does not say so yet.

The command checks when apply starts or resumes. It cannot stop an apply that is running when the plan is edited; there the guidance tells the agent to ask again.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `run-trace`: refuse the start of apply when the approval does not cover the current plan, and state the two existing refusals.
- `decision-queue`: what makes a plan approval stale, when an accepted result covers it, when an approval counts, and where notes go, and how repeated requests are numbered.

## Impact

- **Users:** someone who edits an approved plan and then starts or resumes apply must get the plan approved again. This includes adding a task after the judge asked for changes to the result. A correction that needs no edit to the plan needs no new approval.
- **After updating Automa:** the approval of an active change can be shown as `stale` where it was `answered` before: when the plan gained a file, when the result is accepted but not archived and the plan was edited, or when `tasks.md` had tasks in an unusual form, such as `- []` or an already ticked `1. [x]`, when approval was requested. No decision file is rewritten, and `decision check` is not affected.
- **Code:** `src/decisions.ts`, `src/openspec-changes.ts`, `src/trace.ts`, the guidance in `schemas/`, and their tests.
- **Documentation:** `docs/guide/cli.md`, `docs/guide/decisions.md`, `docs/guide/all.md`, `docs/guide/workflow.md`, `docs/architecture/trace.md`, `docs/flows/tracked-change.md` and `CHANGELOG.md`. No flow gets new steps.
- **Plan:** this is the change named after change 3 in milestone 6.4 of [the change engine plan](../../../../docs/plans/change-engine.md).
- **Riskiest assumption:** that asking again after every edit to the plan is worth the interruption. The alternative is to let the agent judge which edits matter, which leaves the judge unable to rely on the approval.
