# Spec Delta

## MODIFIED Requirements

### Requirement: Bind a request to its content

A request's subject SHALL record the current commit as `baseline` and a SHA-256 digest of each bound path's text, read with one fixed line-ending rule. A point may instead bind a commit tree and base, as `accept-change` does: the subject then records the base commit, the candidate commit and the candidate's tree digest. The subject SHALL never bind files under `.cliewen-openspec/decisions/`.

#### Scenario: Line endings alone do not make an answer stale [DESQ-004]
Test-type: Integration
- **WHEN** the same bound content is checked out with different line endings, as with `core.autocrlf` on Windows
- **THEN** the digests match and the decision remains `answered`

#### Scenario: A tree-bound request records its base and tree [DESQ-016]
Test-type: Integration
- **WHEN** an `accept-change` request is written and shown
- **THEN** its subject holds `change`, `base`, `candidate` and `tree` and no path digests, and `decision show --json` reports them

### Requirement: Compute decision state

A decision without an answer SHALL be `pending`. An answered decision SHALL be `answered` while every bound digest matches the current content and the request digest stored in the answer matches the request fields, and `stale` otherwise. For a tree-bound decision, list and show SHALL compare only the request digest; whether it applies to a candidate is decided by `decision check`. The state SHALL be computed when read and never stored.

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

### Requirement: Guide agents to request proposal approval

The Delivery and Combined schema guidance SHALL ask the agent to write an `approve-proposal` request and stop once every planning artifact of the change's schema exists, which is after `tasks.md`, whichever OpenSpec command wrote them. Both schemas allocate acceptance criteria IDs when specs are written. When a person answers in conversation, the guidance SHALL ask the agent to record that answer with `decision answer`, using the person's own words as the statement.

#### Scenario: Installed guidance asks for a request instead of a chat question [DESQ-014]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** their approval guidance tells the agent to write an `approve-proposal` request, stop, and record the person's answer with their own words

#### Scenario: Plan approval is asked once the plan is complete [DESQ-019]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** the `approve-proposal` guidance appears in the tasks artifact's instructions and not in the decision or apply instructions

### Requirement: Define the proposal approval point

The engine SHALL define the decision point `approve-proposal`. Its default subject SHALL bind the change's `proposal.md`, `decision.md` or `design.md` when present, every file under `specs/`, and `tasks.md` with task checkbox marks normalized. In `decision.md`, the `status:` line of the leading frontmatter SHALL be normalized, because it repeats the answer. A missing answer SHALL NOT block implementation in this version.

#### Scenario: Proposal approval binds the change's planning files [DESQ-013]
Test-type: Integration
- **WHEN** an agent requests `approve-proposal` for a change without naming paths
- **THEN** the request binds the change's proposal, decision or design, specs and tasks files and nothing outside the change

#### Scenario: Recording the approval in decision.md keeps it answered [DESQ-020]
Test-type: Integration
- **WHEN** the approval is answered and the agent then changes the frontmatter `status:` of `decision.md` from `proposed` to `accepted`
- **THEN** the decision remains `answered`, while any other change to `decision.md`, including a `status:` line outside the frontmatter, makes it `stale`
