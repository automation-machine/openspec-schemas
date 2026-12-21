# Spec Delta

## Purpose

A direct change leaves one record with its reason, so taking the direct route is a recorded choice.

## ADDED Requirements

### Requirement: Record a direct change
`trace direct --why TEXT [--by NAME]` SHALL write one record with the route `direct`, the step `direct`, the reason, and what the repository shows, as a record of a tracked change notes it but without the change. The record SHALL be the only line of a new run file `.automa/trace/direct-<time>-<digest>.jsonl`: the UTC time as fourteen digits, and the first six hexadecimal digits of a SHA-256 over the noted paths and the reason. The command SHALL refuse to write to a run file that exists.

#### Scenario: A direct change is recorded [TRACE-016]
Test-type: Integration
- **WHEN** an actor changes one source file and runs `trace direct --why "Fix a typo in the price label"`
- **THEN** a new run file holds one record with the route `direct`, the reason, the file with its hashes now and before, and `prev: null`, and the command names the file to commit with the change
- **AND** a reason with quotes and a line break is kept as written

#### Scenario: Two direct changes get two run files [TRACE-017]
Test-type: Integration
- **WHEN** two direct changes are recorded one after the other, the second after the first is committed and integrated
- **THEN** each has its own run file, and the second record lists only the second change's paths

#### Scenario: Nothing to record, or no reason [TRACE-018]
Test-type: Integration
- **WHEN** `trace direct` runs with no work path changed, without `--why`, with a reason of only spaces, or a second time within the same second with the same paths and reason
- **THEN** it writes nothing, says what is missing or that the record exists, and exits 2

### Requirement: Record a direct change after the fact
`trace direct --why TEXT --commit REV` SHALL write the record for one commit that is already made: the work paths that the commit changed against its first parent, with that parent as the commit the work started from, and `late: true`. The working tree SHALL not be read. It SHALL refuse a revision that is not a commit, a commit without a parent, and a commit that changed no work path.

#### Scenario: A late direct record [TRACE-019]
Test-type: Integration
- **WHEN** a commit that changed one source file was made without a record, and an actor runs `trace direct --why "Fix the rounding" --commit <that commit>`
- **THEN** the record notes that commit as the current one, its parent as the start, the file with its hashes after and before, and `late: true`

#### Scenario: A late record reads only the commit [TRACE-021]
Test-type: Integration
- **WHEN** the working tree has other uncommitted work, or the commit is a merge
- **THEN** the record lists only what the commit changed against its first parent

#### Scenario: A late record for nothing is refused [TRACE-020]
Test-type: Integration
- **WHEN** `--commit` names something that is not a commit, the first commit of the repository, or a commit that changed only decision files
- **THEN** the command writes nothing, says why and exits 2

### Requirement: Keep run names apart
`trace record` SHALL refuse a change whose name starts with `direct-`, `waiver-` or `revert-`, because run files with those names are not the runs of a tracked change.

#### Scenario: A change named like a direct run is refused [TRACE-022]
Test-type: Integration
- **WHEN** a step is recorded for a change named `direct-fix`, `waiver-x` or `revert-y`
- **THEN** the command writes nothing, says that the name is reserved and exits 2

## MODIFIED Requirements

### Requirement: Keep one record format
A record SHALL have the fields `version`, `run`, `route`, `step`, `observed`, `at`, `by` and `prev`, and a direct record also `why`, after `step`. `observed` SHALL have `head`, `base`, `paths` and `from`; for a tracked change also `change` (`state`, `path`, `schema`, `tracksTasks`, `docsRoot`), `tasks` (`done`, `open`) and `decisions` (`plan`, `acceptance`); and for a late direct record also `late`. Digests SHALL be written as `sha256:` and 64 hexadecimal digits.

#### Scenario: A record has exactly these fields [TRACE-015]
Test-type: Integration
- **WHEN** a step is recorded for a tracked change, a direct change is recorded, and a direct change is recorded after the fact
- **THEN** each record and its `observed`, `change`, `tasks` and `decisions` objects have exactly the fields named for its kind, and no others
