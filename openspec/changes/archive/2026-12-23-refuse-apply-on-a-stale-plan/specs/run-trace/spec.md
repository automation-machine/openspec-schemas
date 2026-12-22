# Spec Delta

## ADDED Requirements

### Requirement: Refuse the start of apply on a changed plan
For a change whose present schema has tasks, or for which an earlier record of the run noted a schema with tasks, `trace record --step change.apply.before` SHALL write nothing, print a line starting with `REFUSED` that says why and what to do, and exit 3, when the latest plan approval is `stale`. The state SHALL be the one `decision show` reports. When the latest plan approval says `approve` but cannot be read as a decision, the command SHALL write nothing, name the file and exit 2.

#### Scenario: The plan changed after its approval [TRACE-028]
Test-type: Integration
- **WHEN** a Delivery change's plan is approved, then a planning file is edited, added or removed, or the request itself is edited, and the step `change.apply.before` is recorded
- **THEN** the run file is unchanged, the output starts with `REFUSED`, names the changed files or says that the request was edited after it was answered, says to ask the judge again, and the exit code is 3
- **AND** when only a task was ticked off after the approval, the record is written

#### Scenario: An approval that cannot be read [TRACE-031]
Test-type: Integration
- **WHEN** the latest plan approval says `approve` but its file lacks the fields of a decision request, and the step `change.apply.before` is recorded
- **THEN** the command writes nothing, names the file and exits 2

### Requirement: Keep the refusal when the schema is swapped
The start of apply SHALL be refused without a valid plan approval also when the change's present schema has no tasks but an earlier record of the run noted a schema with tasks.

#### Scenario: A schema without tasks is chosen after the first record [TRACE-029]
Test-type: Integration
- **WHEN** a record of the run noted a schema with tasks, the change then gets a schema without tasks, and the step `change.apply.before` is recorded, once without plan approval and once with a `stale` approval
- **THEN** each time the run file is unchanged, the output starts with `REFUSED` and the exit code is 3

### Requirement: Refuse a shallow clone without the starting commit
In a shallow clone that does not hold the commit where the work left the integration branch, `trace record` SHALL write nothing and say how to fetch the full history, instead of comparing with another commit.

#### Scenario: The starting commit is not in the clone [TRACE-030]
Test-type: Integration
- **WHEN** a step is recorded in a shallow clone that does not hold the commit where the work left the integration branch
- **THEN** the command writes nothing, says that the clone is shallow and to fetch the full history, and exits 2
