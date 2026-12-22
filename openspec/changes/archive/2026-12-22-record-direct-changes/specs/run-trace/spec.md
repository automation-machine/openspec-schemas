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

### Requirement: Write records only in the trace folder, one at a time
A command that writes a record or the baseline SHALL refuse a file or folder on the way that is a symbolic link, and change nothing. Commands that record at the same time SHALL wait for each other, so that no record is lost or shares a predecessor. Recording SHALL not write to the repository's Git objects, so that it can run beside other Git commands.

#### Scenario: A linked run file is refused [TRACE-023]
Test-type: Integration
- **WHEN** the run file or the baseline file is a symbolic link to another file, and a step or a baseline is recorded
- **THEN** the command exits 2 and names the link, and the linked file is unchanged

#### Scenario: Commands wait for each other [TRACE-024]
Test-type: Integration
- **WHEN** a command records while another one holds the lock, for longer than two seconds or just as the lock is released
- **THEN** it records when the lock is free, and a lock that the system never lets it take is reported as an error
- **AND** the repository's Git objects are the same before and after recording

### Requirement: Say when Git ignores the record
When Git ignores the run file that a record was written to, the output SHALL name the file and say that it will not be committed.

#### Scenario: An ignored run file [TRACE-026]
Test-type: Integration
- **WHEN** a project's ignore rules cover `*.jsonl`, and a step or a direct change is recorded
- **THEN** the record is written, and the output says that Git ignores the file and names the rule

## MODIFIED Requirements

### Requirement: Note what the repository shows
A record SHALL note the current commit, the commit the run started from, and for each work path that differs from that commit, whether committed, staged, unstaged or untracked, the Git blob hash of its content now and at that commit, with `null` for a file that does not exist. A record of the step `acceptance.requested` SHALL list only what the current commit holds, because that is what the judge is asked about.

#### Scenario: Committed and uncommitted work is noted [TRACE-003]
Test-type: Integration
- **WHEN** a branch has one committed change to a source file, one unstaged edit, one untracked new file, one deleted file and one staged rename
- **THEN** the record lists each path with its hashes now and before, `null` now for the deleted file and for the old name of the renamed file, and `null` before for the new file and the new name

#### Scenario: A record of an acceptance request leaves out local files [TRACE-025]
Test-type: Integration
- **WHEN** acceptance is requested for a committed change while the working tree has an untracked file
- **THEN** the record lists the committed work and not the untracked file

### Requirement: Note the change folder when acceptance is requested
A record of the step `acceptance.requested` SHALL also note as `candidate` the commit that the latest acceptance request names, or the current commit when there is none, and, as `change.digest`, a digest of the change folder in the current commit, or `null` when the folder is not in it. The command SHALL refuse when the current commit's tree digest is not the one the request is bound to. The digest SHALL cover each file's path inside the folder and its content, with relative link prefixes in Markdown files normalized, so that the archive's move and link repair do not change it.

#### Scenario: The folder digest survives the archive [TRACE-011]
Test-type: Integration
- **WHEN** acceptance is recorded for a change, and the change is then archived and a relative link in it is repaired to the new depth
- **THEN** the digest of the archived folder equals the recorded one, and it differs after any other edit to a file in the folder

#### Scenario: A record written after its request [TRACE-027]
Test-type: Integration
- **WHEN** the record of a request is written later, once with only the request committed in between, and once after the change was edited and committed
- **THEN** the first record notes the commit that the request names, and the second is refused with nothing written
- **AND** when the judge has already accepted and the archive changed the content, the refusal says that the acceptance is not affected

### Requirement: Keep one record format
A record SHALL have the fields `version`, `run`, `route`, `step`, `observed`, `at`, `by` and `prev`, and a direct record also `why`, after `step`. `observed` SHALL have `head`, `base`, `paths` and `from`; for a tracked change also `change` (`state`, `path`, `schema`, `tracksTasks`, `docsRoot`), `tasks` (`done`, `open`) and `decisions` (`plan`, `acceptance`); and for a late direct record also `late`. Digests SHALL be written as `sha256:` and 64 hexadecimal digits.

#### Scenario: A record has exactly these fields [TRACE-015]
Test-type: Integration
- **WHEN** a step is recorded for a tracked change, a direct change is recorded, and a direct change is recorded after the fact
- **THEN** each record and its `observed`, `change`, `tasks` and `decisions` objects have exactly the fields named for its kind, and no others
