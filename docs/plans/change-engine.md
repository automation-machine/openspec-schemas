---
type: plan
status: draft
---
# Build the change engine

Draft for owner review. The owner confirmed the direction on December 11, 2026 in [Decision 035: Consolidate Cliewen into this repository as a change engine](../decisions/035-consolidate-into-one-change-engine-repository.md); this plan orders the work and is open to change until approved.

## Goal

One repository delivers an engine for changes that a person or a software-factory agent can drive. Every decision point is visible, answerable and recorded ([Decision 036](../decisions/036-explicit-decision-requests.md)). OpenSpec owns the format and this engine owns decisions, acceptance, traceability and evidence ([Decision 037](../decisions/037-openspec-owns-format-engine-owns-decisions.md)). The projects that use the Go tool today can move here, and its repository can be archived.

## Riskiest assumption

The engine can enforce decisions although OpenSpec has no hooks. Enforcement relies on the CLI plus a required CI check that rejects integration without a recorded decision. Milestone 2 tests this first and most cheaply: if a branch without a recorded acceptance decision can still reach `main` in this repository, the enforcement design must change before later milestones build on it.

## Milestones

Each milestone becomes one or more OpenSpec changes when it becomes actionable. This repository uses each capability on itself as soon as it exists.

1. **Decision queue.** Pending decision requests with title, question, options, evidence, risks and recommendation; an answer command that records answerer, reason and candidate; `ask` and `auto` policy per decision point in the single configuration file; machine-readable listing of pending requests.
2. **Candidate-bound acceptance.** Acceptance as the first decision type, bound to the exact candidate and base, with a preflight and a CI check that rejects integration without it.
3. **Routes and overrides.** Route choice and route override as decision types, with the override's risk recorded and checked in CI ([Decision 039](../decisions/039-two-routes-with-optional-direct-task-list.md)).
4. **Plans, next work and the inbox.** In-repository plans with milestone state, a next-work command, plan changes as decisions, and one inbox for ideas, todos, learnings and issues with promotion ([Decision 040](../decisions/040-plans-in-repository-and-one-inbox.md)).
5. **Evidence inputs.** Fingerprints of the inputs that produce evidence, so a decision can show it applied to the same candidate; review records bound to revisions.
6. **Documented flows.** One Mermaid page per flow with decision points and their settings, and a check that keeps diagrams and code in step ([Decision 038](../decisions/038-documented-fixed-flows-and-one-configuration-file.md)). Each earlier milestone adds its flow page as it lands; this milestone adds the check and fills gaps.
7. **Migration.** Move the projects that use the Go tool, starting with Robocode Tank Royale, then model2diagram. Port the remaining important Go-tool features, move its open work here, and archive its repository.

## Deferred as inbox todos

- Choose the product name, then rename the repository, package and `cliewen.dev` redirect.
- Brownfield extraction from an existing specification corpus.
- Repository role marker.
- External reference repair.
- Identifier allocation for artifact types beyond acceptance criteria and decisions.
- Ticket-system adapters for plans.

Until the inbox exists in milestone 4, this list is its record.

## Verification

Deterministic CLI and JSON tests run on every commit; agent trials run for changed agent-facing text ([Decision 041](../decisions/041-change-scoped-agent-trials.md)).
