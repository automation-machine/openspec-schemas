# run-trace Specification

## Purpose

A run leaves records of what the repository showed at each step, so a later check can tell whether the change followed its flow.

## Requirements

### Requirement: Record a step of a tracked change
`trace record --change NAME --step STEP [--by NAME]` SHALL append one JSON line to `.automa/trace/NAME.jsonl` and create the folder when it is missing. STEP SHALL be one of `change.create.completed`, `change.apply.before`, `change.apply.completed`, `change.archive.before`, `change.archive.completed` and `acceptance.requested`. The record SHALL hold `version: 1`, the run, the route `tracked`, the step, the time, the declared actor (`--by`, or the Git user name) and what the command observed.

#### Scenario: A step is recorded [TRACE-001]
Test-type: Integration
- **WHEN** an actor runs `trace record --change add-vat --step change.create.completed` in a project with that change
- **THEN** `.automa/trace/add-vat.jsonl` gains one line with the run, the route, the step, the time and the actor, and the command says what it recorded

#### Scenario: An unknown step or a missing change name is refused [TRACE-002]
Test-type: Integration
- **WHEN** the step is not one of the six, or `--change` is missing or not a kebab-case name
- **THEN** the command writes nothing, names the six steps and exits 2

### Requirement: Keep one record format
A record SHALL have the fields `version`, `run`, `route`, `step`, `observed`, `at`, `by` and `prev`, and a direct record also `why`, after `step`. `observed` SHALL have `head`, `base`, `paths` and `from`; for a tracked change also `change` (`state`, `path`, `schema`, `tracksTasks`, `docsRoot`), `tasks` (`done`, `open`) and `decisions` (`plan`, `acceptance`); and for a late direct record also `late`. Digests SHALL be written as `sha256:` and 64 hexadecimal digits.

#### Scenario: A record has exactly these fields [TRACE-015]
Test-type: Integration
- **WHEN** a step is recorded for a tracked change, a direct change is recorded, and a direct change is recorded after the fact
- **THEN** each record and its `observed`, `change`, `tasks` and `decisions` objects have exactly the fields named for its kind, and no others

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

### Requirement: Find the commit the run started from
The commit a run started from SHALL be the merge base of the current commit and the integration branch, or that branch's tip when they share no history. The integration branch SHALL be `origin/<branch>`, or the local branch when the clone has no such remote branch, where the name is `acceptance.branch` as that branch's own committed settings confirm it. When neither exists the command SHALL write nothing and say so.

#### Scenario: An unpushed commit on the integration branch is work [TRACE-013]
Test-type: Integration
- **WHEN** a clone has `origin/main`, and a source file is changed in a commit on local `main` that is not pushed
- **THEN** the record lists that file, with the commit `origin/main` points to as the commit the run started from

#### Scenario: A repository without a remote [TRACE-014]
Test-type: Integration
- **WHEN** a repository has no remote, and a branch from local `main` changes a source file
- **THEN** the record lists that file, with the merge base with local `main` as the commit the run started from

#### Scenario: No integration branch [TRACE-004]
Test-type: Integration
- **WHEN** neither `origin/main` nor `main` exists and `acceptance.branch` is `main`
- **THEN** the command writes nothing, says that the integration branch is missing and exits 2

### Requirement: Classify paths in one place
One classification SHALL decide what a record must explain. Run files `*.jsonl` and the file `baseline` directly in `.automa/trace/` are trace. `*.yaml` files in `.automa/decisions/` and `*.json`, `*.md` and `*.yaml` files under `.automa/reviews/` are bookkeeping. Files inside a change's folder, `openspec/changes/<name>/` or `openspec/changes/archive/<YYYY-MM-DD>-<name>/`, are change. Every other path is work, including any other file placed in those folders. A record SHALL list only work paths.

#### Scenario: Only work is listed [TRACE-005]
Test-type: Unit
Test-type: Integration
- **WHEN** a run changes a source file, a decision file, a review record, the change's own proposal, a run file, a script placed in `.automa/decisions/`, a run file in a subfolder of `.automa/trace/`, a file beside the change folders in `openspec/changes/`, and a file in an archive folder without a date
- **THEN** the record lists the source file and the last four, and none of the others

### Requirement: Note the change and the rules it is judged by
For the change, a record SHALL note whether its folder is active, archived or absent and where it is, its schema, whether that schema has tasks, the documentation root, the number of done and open tasks, and the answer of the request with the highest number at `approve-proposal` and at `accept-change`: the option, `pending`, or `null` when none was requested. The folder state and the tasks SHALL be read from the working tree. A change with no folder SHALL be recorded as absent.

#### Scenario: The state of the change is noted [TRACE-006]
Test-type: Integration
- **WHEN** a Delivery change has an approved plan, two done tasks and one open task, and no acceptance request
- **THEN** the record notes the folder as active, the schema, that it has tasks, the documentation root, two done and one open task, plan `approve` and acceptance `null`

### Requirement: Read the rules from the commit the run started from
Whether the change's schema has tasks and where the documentation lives SHALL be read from the commit the run started from, not from the working tree. A schema that is not in the project's `openspec/schemas/`, or a change with no schema, SHALL be taken to have tasks, and the documentation root SHALL default to `docs`.

#### Scenario: An uncommitted edit cannot change the rules [TRACE-007]
Test-type: Integration
- **WHEN** the working tree changes `docsRoot` in `.automa/config.yaml` and removes the tasks from the schema, without those edits being on the integration branch
- **THEN** the record notes the documentation root and the schema's tasks as the commit the run started from has them

### Requirement: Chain the records of a run
Each record SHALL hold in `prev` the SHA-256 digest of the line before it in the same run file, without its line ending, and `null` in the first, so that an edit to an earlier record shows.

#### Scenario: The second record names the first [TRACE-008]
Test-type: Integration
- **WHEN** two steps are recorded for the same change
- **THEN** the second record's `prev` is the digest of the first line, and the first record's is `null`

### Requirement: Refuse the start of apply on an unapproved plan
`trace record --step change.apply.before` SHALL write nothing, print a line starting with `REFUSED` that says why and what to do, and exit 3, when the change's schema has tasks and its latest plan approval is not answered `approve`.

#### Scenario: Apply is refused without approval [TRACE-009]
Test-type: Integration
- **WHEN** the step `change.apply.before` is recorded for a Delivery change whose plan approval is missing, pending or answered `request-changes`
- **THEN** the run file is unchanged, the output starts with `REFUSED`, names the reason and the three options of a plan approval request, and the exit code is 3

#### Scenario: A schema without tasks is not refused [TRACE-010]
Test-type: Integration
- **WHEN** the step `change.apply.before` is recorded for a Discovery change with no plan approval
- **THEN** the record is written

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

### Requirement: Mark the baseline
`trace baseline` SHALL write the current commit's full hash to `.automa/trace/baseline`. Work before that commit needs no record. Running it again SHALL write the new commit and say that the baseline moved; the flow check reports a moved baseline to a judge.

#### Scenario: The baseline is written and can be moved [TRACE-012]
Test-type: Integration
- **WHEN** `trace baseline` runs in a project without a baseline, and then again after a new commit
- **THEN** the first run writes the first commit's hash, and the second run writes the second commit's hash and says that the baseline moved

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
