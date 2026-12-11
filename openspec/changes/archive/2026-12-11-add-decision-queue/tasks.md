# Tasks

<!-- Read decision.md first. Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. Scenario names refer to specs/decision-queue/spec.md. -->

## Work and completion checks

- [x] 1.1 Register the `decision-queue` acceptance prefix with the owner's chosen abbreviation and assign IDs to the spec scenarios. Check: `cliewen-openspec ac next --capability decision-queue` succeeds and `openspec validate add-decision-queue` passes.
- [x] 1.2 Add the request format: strict parsing, required fields, placeholder refusal, string timestamps, the canonical request digest, and per-path digests with one line-ending rule that excludes `.cliewen-openspec/decisions/`. Tests: "An invalid request is refused" (Unit) and "Line endings alone do not make an answer stale" (Integration). Check: `npm test`.
- [x] 1.3 Add the OpenSpec adapter that resolves a change's `approve-proposal` subject, with task checkbox normalization, behind one module. Tests (Integration): "Proposal approval binds the change's planning files". Check: `npm test`.
- [x] 1.4 Add the `decisionPoints` policy reader to the configuration code. Tests (Unit): "No policy is configured" and "Auto is requested for a point without conditions". Check: `npm test`.
- [x] 1.5 Add `decision request`. Tests (Integration, disposable Git repository): "A valid request is written" and "A repeated request gets a new file". Check: `npm test`.
- [x] 1.6 Add `decision list` and `decision show` with computed state and versioned JSON. Tests (Integration): "An agent finds pending requests", "Bound content changes after the answer", "The answered request is edited", and "Recording the answer and moving history keep the answer valid". Check: `npm test`.
- [x] 1.7 Add `decision answer` with the recheck before writing and the trust-limit statement. Tests (Integration): "A person's answer is recorded through an agent" and "An invalid answer is refused". Check: `npm test`.
- [x] 1.8 Add the `decision` commands to the CLI help and to the configuration reference in `docs/configuration.md`. Check: `npm test` and `cliewen-openspec --help`.
- [x] 1.9 Change the proposal-approval guidance in the Delivery and Combined schema sources; this repository's installed copies refresh from the published package at release, as `AGENTS.md` requires. Tests (Integration): "Installed guidance asks for a request instead of a chat question". Check: `npm test`.
- [x] 1.10 Write the decision queue flow page and a user guide section, using the Humanizer skill. Tests (Integration): "The flow page names its decision point and setting". Check: `npm test` and `cliewen-openspec docs check`.
- [x] 1.11 Add a `CHANGELOG.md` entry for adopters describing the new commands, the configuration section and the advisory status of proposal approval. Check: `cliewen-openspec docs check`.

## Final review

- [x] 2.2 Review the delivery against the proposal, decision and spec, run `npm test`, `cliewen-openspec docs check` and `openspec validate add-decision-queue`, and record the evidence report for the scenarios.

### Closure review (December 11, 2026)

Scope: every agreed outcome in `decision.md` is delivered and verified by the tagged tests in `test/decisions.test.mjs`. Two additions were necessary: `DESQ-003` and `DESQ-012` also require Integration evidence, and the configuration reference and CLI reference document the commands. No unrequested behavior was added.

Code review, one round (`review.maxRounds: 1`), of `main..add-decision-queue` read directly:

- Medium, fixed: a decision file whose `id` differed from its file name, such as a hand-copied request, was listed twice under one id with the wrong path. `readDecision` now refuses it, tested by the `copied-record` case.
- Low, not fixed: `decision answer` rewrites the file in place, so a crash during the write could truncate it; Git history keeps the previous content.
- Low, not fixed: one malformed decision file stops the whole listing. This is the strict-parsing design, but a factory polling the queue sees no requests until the file is repaired.
- Low, not fixed: `--from` resolves relative to the working directory, not `--root`.

Assertion review: 34 controlled faults, one or more per case, each failed its targeted test on an assertion and was restored; see `.cliewen-openspec/reviews/change-add-decision-queue.yaml`. The remaining `lifecycle-unresolved` warning predates this change: several permanent specs have scenarios without AC IDs, so lifecycle comparison cannot run in this repository.

## Deferred

The owner deferred these on December 11, 2026; [the change engine plan](../../../../docs/plans/change-engine.md) tracks them.

- Run the agent trial for the changed approval guidance under Decision 041: a fresh agent reaching proposal approval writes an `approve-proposal` request, stops, and records the person's actual statement.
- Use the queue on this repository's next change, and record what helped or got in the way.
