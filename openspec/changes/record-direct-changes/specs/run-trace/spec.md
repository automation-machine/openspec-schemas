# Spec Delta

## Purpose

A direct change leaves one record with its reason, so taking the direct route is a recorded choice.

## ADDED Requirements

### Requirement: Record a direct change
`trace direct --why TEXT [--by NAME]` SHALL write one record with the route `direct`, the step `direct`, the reason as `why`, and what the repository shows: the current commit, the commit the work started from, and each work path that differs from it with its content hash now and before. The record SHALL be the only line of a new run file `.automa/trace/direct-<time>-<digest>.jsonl`, where the time is the UTC time to the second and the digest is taken from the paths and the reason.

#### Scenario: A direct change is recorded [TRACE-016]
Test-type: Integration
- **WHEN** an actor changes one source file and runs `trace direct --why "Fix a typo in the price label"`
- **THEN** a new run file holds one record with the route `direct`, the reason, the file with its hashes now and before, and `prev: null`, and the command names the file to commit with the change

#### Scenario: Two direct changes get two run files [TRACE-017]
Test-type: Integration
- **WHEN** two direct changes are recorded one after the other, the second after the first is committed and integrated
- **THEN** each has its own run file, and the second record lists only the second change's paths

#### Scenario: Nothing to record, or no reason [TRACE-018]
Test-type: Integration
- **WHEN** `trace direct` runs with no work path changed, or without `--why`, or with an empty reason
- **THEN** it writes nothing, says what is missing and exits 2

### Requirement: Record a direct change after the fact
`trace direct --why TEXT --commit REV` SHALL write the record for one commit that is already made: the work paths that the commit changed against its first parent, with that parent as the commit the work started from, and `late: true`. It SHALL refuse a revision that is not a commit, a commit without a parent, and a commit that changed no work path.

#### Scenario: A late direct record [TRACE-019]
Test-type: Integration
- **WHEN** a commit that changed one source file was made without a record, and an actor runs `trace direct --why "Fix the rounding" --commit <that commit>`
- **THEN** the record notes that commit as the current one, its parent as the start, the file with its hashes after and before, and `late: true`

#### Scenario: A late record for nothing is refused [TRACE-020]
Test-type: Integration
- **WHEN** `--commit` names something that is not a commit, the first commit of the repository, or a commit that changed only decision files
- **THEN** the command writes nothing, says why and exits 2
