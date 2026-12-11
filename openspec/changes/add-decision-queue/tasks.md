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

- [ ] 2.1 Run an agent trial for the changed approval guidance under Decision 041: a fresh agent reaching proposal approval writes an `approve-proposal` request, stops, and records the person's actual statement. Record the result and its limits in `docs/testing/`.
- [ ] 2.2 Review the delivery against the proposal, decision and spec, run `npm test`, `cliewen-openspec docs check` and `openspec validate add-decision-queue`, and record the evidence report for the scenarios.

## Workflow follow-up

- [ ] 3.1 Use the queue on this repository's next change: write its `approve-proposal` request and record the owner's answer. Record what helped or got in the way in this change or the plan.
