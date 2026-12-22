# Spec Delta

## MODIFIED Requirements

### Requirement: Compute decision state

A decision without an answer SHALL be `pending`. An answered decision SHALL be `answered` while every bound digest matches the current content and the request digest stored in the answer matches the request fields, and `stale` otherwise. For `approve-proposal`, a planning file that a new request would bind and this request does not SHALL count as changed content. For a tree-bound decision, list and show SHALL compare only the request digest; whether it applies to a candidate is decided by `decision check`. The state SHALL be computed when read and never stored.

#### Scenario: Bound content changes after the answer [DESQ-006]
Test-type: Integration
- **WHEN** a bound file's text changes after the decision was answered
- **THEN** list and show report the decision as `stale` and name the changed path

#### Scenario: The answered request is edited [DESQ-007]
Test-type: Integration
- **WHEN** any request field changes after the answer was recorded
- **THEN** list and show report the decision as `stale` because the request digest no longer matches

#### Scenario: Recording the answer and moving history keep the answer valid [DESQ-008]
Test-type: Integration
- **WHEN** the answer is committed, a task checkbox in a bound `tasks.md` is ticked, or the branch is rebased without changes to bound content
- **THEN** the decision remains `answered`

#### Scenario: Later commits do not make an accepted candidate stale [DESQ-017]
Test-type: Integration
- **WHEN** commits are added after an `accept-change` decision was answered
- **THEN** list and show still report it as `answered`, and an edit to its request fields reports it as `stale`

#### Scenario: A file is added to the plan [DESQ-030]
Test-type: Integration
- **WHEN** a spec file or `design.md` is added to a change after its plan approval was requested
- **THEN** list and show name the added file and report an answered approval as `stale` and an unanswered request as `outdated`, and `decision answer` refuses the outdated request
- **AND** the approval of a change whose result was accepted is still `answered`

## ADDED Requirements

### Requirement: Tell the agent when a plan approval counts
The apply guidance of the schemas with tasks SHALL tell the agent to implement only when the change's latest plan approval has the state `answered` and the option `approve`, and otherwise to ask the judge to approve the plan and stop.

#### Scenario: The apply guidance names the state and the option [DESQ-031]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** their apply guidance names the latest plan approval, the state `answered` and the option `approve`, and says to ask again when the approval is `stale`
