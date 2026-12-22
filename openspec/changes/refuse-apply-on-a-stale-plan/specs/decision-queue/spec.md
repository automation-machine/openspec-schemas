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
- **WHEN** the answer is committed, a task in a bound `tasks.md` is ticked, in any form that the trace counts as a task, or the branch is rebased without changes to bound content
- **THEN** the decision remains `answered`

#### Scenario: Later commits do not make an accepted candidate stale [DESQ-017]
Test-type: Integration
- **WHEN** commits are added after an `accept-change` decision was answered
- **THEN** list and show still report it as `answered`, and an edit to its request fields reports it as `stale`

#### Scenario: A file is added to the plan [DESQ-030]
Test-type: Integration
- **WHEN** a Markdown file under the change's `specs/`, or a `design.md`, is added after its plan approval was requested
- **THEN** list and show name the added file and report an answered approval as `stale` and an unanswered request as `outdated`, and `decision answer` refuses the outdated request
- **AND** a file under `specs/` that is not Markdown, such as `.DS_Store`, changes nothing

### Requirement: Let an accepted result cover its plan approval
An `approve-proposal` decision SHALL be reported as `answered`, not `stale`, when a decision for the same change at `accept-change` is answered `accept`, its request is unchanged, and the change is no longer in the active folder `openspec/changes/<name>/`.

#### Scenario: The approved plan changed before acceptance [DESQ-023]
Test-type: Integration
- **WHEN** a change's approved files changed during implementation its result was accepted, and the change is archived
- **THEN** list and show report the approval as `answered`, while an approval without such an acceptance is still `stale`

#### Scenario: An active change is not covered [DESQ-031]
Test-type: Integration
- **WHEN** a change's result was accepted, and its plan is then edited before the archive, or a new change with the same name gets its plan approved and then edited
- **THEN** list and show report the latest plan approval as `stale`

### Requirement: Check plan approval before implementation
The apply instruction of Delivery and Combined SHALL tell the agent to run `automa decision list --json` before implementing and, unless the change's latest `approve-proposal` decision has the state `answered` and the option `approve`, to ask for approval with the existing steps and stop.

#### Scenario: The apply instruction checks approval [DESQ-025]
Test-type: Unit
- **WHEN** an agent reads the apply instruction of Delivery or Combined
- **THEN** it names the decision list, the latest approval, the state `answered`, the `approve` answer and stopping before implementation

## ADDED Requirements

### Requirement: Keep notes out of the approved plan
The guidance of Delivery and Combined SHALL tell the agent to change the approved planning files during implementation only by ticking tasks, to keep notes and results in `verification.md` in the change's folder, and to ask the judge again when the plan itself must change. No other installed guidance SHALL ask for notes or results in a planning file.

#### Scenario: The guidance names a place for notes [DESQ-032]
Test-type: Unit
- **WHEN** an agent reads the tasks and apply instructions, the tasks template and the planning guidance of Delivery or Combined
- **THEN** they name `verification.md` for notes and results, and none asks to write them in `tasks.md` or another planning file
