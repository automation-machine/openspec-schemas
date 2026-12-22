# Spec Delta

## MODIFIED Requirements

### Requirement: Write a pending decision request

`decision request --point POINT --subject SUBJECT --from FILE|-` SHALL write a pending request to `.automa/decisions/<subject>-<point>.yaml`, with a numeric suffix for repeats. The request SHALL contain `version: 1`, an `id`, the point, a title, a question, at least two options each with an effect, evidence, risks, a recommendation naming a listed option with its reason, the bound subject, and who requested it and when, with timestamps as strings.

#### Scenario: A valid request is written [DESQ-001]
Test-type: Integration
- **WHEN** an agent supplies a complete request body for a defined point and subject
- **THEN** the command writes one YAML file in `.automa/decisions/` with the request fields, the baseline commit and a digest per bound path, and no `answer`
- **AND** `--json` reports the new request's id and path

#### Scenario: A repeated request gets a new file [DESQ-002]
Test-type: Integration
- **WHEN** a request for the same subject and point already exists
- **THEN** the new request is written with a numeric suffix one above the highest existing one and the existing file is unchanged

#### Scenario: An invalid request is refused [DESQ-003]
Test-type: Unit
Test-type: Integration
- **WHEN** the body names an undefined point, lacks a required field, has fewer than two options, recommends an option that is not listed, contains an unknown field, contains more than one YAML document, or still holds a template placeholder
- **THEN** the command writes nothing and names the problem in plain language

### Requirement: Define the proposal approval point

The engine SHALL define the decision point `approve-proposal`. Its default subject SHALL bind the change's `proposal.md`, `decision.md` or `design.md` when present, every Markdown file under `specs/`, and `tasks.md` with task checkbox marks normalized. In `decision.md`, the `status:` line of the leading frontmatter SHALL be normalized, because it repeats the answer. The decision queue itself SHALL NOT block implementation; `trace record` refuses to record its start without a valid approval.

#### Scenario: Proposal approval binds the change's planning files [DESQ-013]
Test-type: Integration
- **WHEN** an agent requests `approve-proposal` for a change without naming paths
- **THEN** the request binds the change's proposal, decision or design, specs and tasks files and nothing outside the change

#### Scenario: Recording the approval in decision.md keeps it answered [DESQ-020]
Test-type: Integration
- **WHEN** the approval is answered and the agent then changes the frontmatter `status:` of `decision.md` from `proposed` to `accepted`
- **THEN** the decision remains `answered`, while any other change to `decision.md`, including a `status:` line outside the frontmatter, makes it `stale`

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
An `approve-proposal` decision SHALL be reported as `answered`, not `stale`, when a decision for the same change at `accept-change` is answered `accept`, its request is unchanged and was written after the plan approval's request, and the change is no longer active, that is, `openspec/changes/<name>/proposal.md` does not exist.

#### Scenario: The approved plan changed before acceptance [DESQ-023]
Test-type: Integration
- **WHEN** a change's approved files changed during implementation, its result was accepted, and the change is archived
- **THEN** list and show report the approval as `answered`, while an approval without such an acceptance is still `stale`

#### Scenario: An active change is not covered [DESQ-031]
Test-type: Integration
- **WHEN** a change's result was accepted, and its plan is then edited before the archive, or a new change with the same name gets its plan approved and then edited
- **THEN** list and show report the latest plan approval as `stale`, also when that new change is archived without an accepted result of its own

### Requirement: Check plan approval before implementation
The apply instruction of Delivery and Combined SHALL tell the agent to run `automa decision list --json` before implementing and, unless the change's latest `approve-proposal` decision has the state `answered` and the option `approve`, to ask for approval with the existing steps and stop.

#### Scenario: The apply instruction checks approval [DESQ-025]
Test-type: Unit
- **WHEN** an agent reads the apply instruction of Delivery or Combined
- **THEN** it names the decision list, the latest approval, the state `answered`, the `approve` answer and stopping before implementation

## ADDED Requirements

### Requirement: Keep notes out of the approved plan
The guidance of Delivery and Combined SHALL tell the agent to change the approved planning files after approval only by ticking tasks and, in Combined, by setting `status:` in the frontmatter of `decision.md`; to keep notes and results in `verification.md` in the change's folder, and to ask the judge again when the plan itself must change. No other installed guidance SHALL ask for notes, results or the source of the approval in a planning file; the recorded answer already holds who approved and why.

#### Scenario: The guidance names a place for notes [DESQ-032]
Test-type: Unit
- **WHEN** every instruction, template and reference that Automa installs for Delivery and Combined is read
- **THEN** the apply guidance names `verification.md` for notes and results, and no text asks for a task note, a result or the source of the approval in `tasks.md`, `decision.md` or another planning file

### Requirement: Number a repeated request above the earlier ones
A repeated request for the same subject and point SHALL get a number above the highest one that exists, also when a lower number is free after a withdrawal, so that the highest number is always the latest request.

#### Scenario: A withdrawn number is not used again [DESQ-033]
Test-type: Integration
- **WHEN** requests 1, 2 and 3 exist for a subject and point, request 2 is withdrawn, and a new request is written
- **THEN** the new request gets the number 4
