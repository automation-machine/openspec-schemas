# Spec Delta

## Purpose

Requesting acceptance records what the judge is asked about in the trace, and completing the trace after acceptance needs no new acceptance.

## ADDED Requirements

### Requirement: Record the acceptance request in the trace
After `decision request --point accept-change` has written the request, it SHALL append the record of the step `acceptance.requested` to the change's run file, with the candidate and the digest of the change folder in that commit. When the record cannot be written, the request SHALL stay written and the command SHALL say that the record is missing and how to write it.

#### Scenario: A request for acceptance is recorded [ACPT-027]
Test-type: Integration
- **WHEN** an agent requests acceptance of a committed change
- **THEN** `.automa/trace/<change>.jsonl` gains one record with the step `acceptance.requested`, the request's candidate and the digest of the change folder, and the output names the file

## MODIFIED Requirements

### Requirement: Let the archive after acceptance pass

The archive the agent makes after `accept` SHALL not need a new acceptance. The check SHALL find the accepted `tree` at a commit between the accepted `base` and the candidate, and pass when later commits change only `openspec/changes/`, `openspec/specs/`, `.automa/decisions/`, `.automa/reviews/` and the trace: files named `*.jsonl` and the file `baseline`, directly in `.automa/trace/`. The accepted `base` SHALL be the check base or in its history.

#### Scenario: The archive after acceptance passes [ACPT-021]
Test-type: Integration
- **WHEN** an accepted commit and the archive commit made after it are pushed together, or the archive commit is pushed after the accepted commit already reached the integration branch
- **THEN** the check exits 0 and reports the change as accepted and archived

#### Scenario: An archive commit with other changes fails [ACPT-022]
Test-type: Integration
- **WHEN** the commit after the accepted one also changes a file outside the change's directories, `openspec/specs/`, the decisions and reviews directories and the trace
- **THEN** the check exits 1 and reports that the content changed after acceptance

#### Scenario: Two accepted changes archived in separate pushes [ACPT-025]
Test-type: Integration
- **WHEN** two changes accepted in the same state are archived one per push
- **THEN** the check passes both pushes, and an archive push that also changes a file outside `openspec/` still fails

#### Scenario: A review record after acceptance passes [ACPT-026]
Test-type: Integration
- **WHEN** the archive commit also adds a file under `.automa/reviews/`, and another run adds a file under `.automa/` outside the decisions, reviews and trace directories
- **THEN** the first check exits 0 and the second exits 1 with the content changed after acceptance

#### Scenario: The trace after acceptance passes [ACPT-028]
Test-type: Integration
- **WHEN** the commits after the accepted one add records to `.automa/trace/<change>.jsonl`, and another run adds `.automa/trace/notes.md` or `.automa/trace/old/x.jsonl`
- **THEN** the first check exits 0 and the second exits 1 with the content changed after acceptance
