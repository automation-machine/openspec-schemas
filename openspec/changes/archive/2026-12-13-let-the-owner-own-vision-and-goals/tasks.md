# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Assign `PCTX-007` to `PCTX-009` to the new scenarios; `PCTX-005` leaves with its requirement. Check: `openspec validate let-the-owner-own-vision-and-goals` passes.
- [x] 1.2 Change `schemas/base/instructions/product-context.md`: the owner states the vision and goals and the agent asks and proposes wording; what a goal is; noticing a shift, proposing and asking. Replace the PCTX-005 tests with tests for "A project without a vision" and add tests for "Plan items are not goals" and "Work drifts beyond the vision", positive and negative. Check: `npm test`.
- [x] 1.3 Amend Decision 044, update the goals part of `docs/guide/workflow.md`, and add a `CHANGELOG.md` line. Use the Humanizer skill. Check: `cliewen-openspec docs check`.
- [x] 1.4 Put the suggestion note back at the top of `docs/vision.md` and each file in `docs/goals/`, saying an agent derived them and the owner has not stated them. Check: `cliewen-openspec docs check`.
- [x] 1.5 Rerun the draft case of the [vision and goals agent trial](../../../../docs/testing/product-context-agent-001.md) and add a case where several archived changes and a new request point beyond the vision. Record both in that report.

## Final review

- [x] 2.1 Run `npm test`, `cliewen-openspec docs check` and `openspec validate let-the-owner-own-vision-and-goals`, collect evidence for the product-context scenarios in this change, and review their cases with controlled faults.

### Closure review (December 13, 2026)

Scope: the guidance has the agent ask the owner and propose wording instead of deriving a vision or goals, defines a goal as an overall goal for the product, project or repository, and has the agent point out a shifting direction, propose a change and ask. Decision 044, the workflow guide and the changelog say the same. This repository's vision and goals carry a suggestion note until the owner states them. No unrequested behavior was added.

Checks: `npm test` passed 311 tests; `cliewen-openspec docs check` shows the same 16 older warnings and nothing in the changed files; `openspec validate let-the-owner-own-vision-and-goals` passes with one warning that the copied MODIFIED requirement is long.

Agent trial: the setup and shift cases passed; the draft case, whose prompt asks for drafts from documents, flagged the conflict with the guidance before following the explicit request. See [the trial report](../../../../docs/testing/product-context-agent-001.md#rerun-after-the-owner-took-over-the-vision-and-goals).

Code review, one round, read directly:

- Low, to fix after archive: Decision 044 and the trial report link to this change's proposal, whose path moves at archive.
- Low, not fixed: an explicit user instruction to draft from documents still leads the agent to draft, after it flags the conflict. That follows the rule that the judge decides.

Assertion review: 10 controlled faults for PCTX-003, 004, 007, 008 and 009, each failing its targeted case on an assertion; see `.cliewen-openspec/reviews/change-let-the-owner-own-vision-and-goals.yaml`.

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
- [ ] 3.2 When the owner states the vision and goals in their own words, replace this repository's suggestions as direct work.
