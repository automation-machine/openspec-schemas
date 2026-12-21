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
A record SHALL have the fields `version`, `run`, `route`, `step`, `observed`, `at`, `by` and `prev`. `observed` SHALL have `head`, `base`, `paths` and `from`, and for a tracked change `change` (`state`, `path`, `schema`, `tracksTasks`, `docsRoot`), `tasks` (`done`, `open`) and `decisions` (`plan`, `acceptance`). Digests SHALL be written as `sha256:` and 64 hexadecimal digits.

#### Scenario: A record has exactly these fields [TRACE-015]
Test-type: Integration
- **WHEN** a step is recorded for a tracked change
- **THEN** the record and its `observed`, `change`, `tasks` and `decisions` objects have exactly the fields named, and no others

### Requirement: Note what the repository shows
A record SHALL note the current commit, the commit the run started from, and for each work path that differs from that commit, whether committed, staged, unstaged or untracked, the Git blob hash of its content now and at that commit, with `null` for a file that does not exist.

#### Scenario: Committed and uncommitted work is noted [TRACE-003]
Test-type: Integration
- **WHEN** a branch has one committed change to a source file, one unstaged edit, one untracked new file, one deleted file and one staged rename
- **THEN** the record lists each path with its hashes now and before, `null` now for the deleted file and for the old name of the renamed file, and `null` before for the new file and the new name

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
A record of the step `acceptance.requested` SHALL also note the current commit as `candidate` and, as `change.digest`, a digest of the change folder in that commit, or `null` when the folder is not in it. The digest SHALL cover each file's path inside the folder and its content, with relative link prefixes in Markdown files normalized, so that the archive's move and link repair do not change it.

#### Scenario: The folder digest survives the archive [TRACE-011]
Test-type: Integration
- **WHEN** acceptance is recorded for a change, and the change is then archived and a relative link in it is repaired to the new depth
- **THEN** the digest of the archived folder equals the recorded one, and it differs after any other edit to a file in the folder

### Requirement: Mark the baseline
`trace baseline` SHALL write the current commit's full hash to `.automa/trace/baseline`. Work before that commit needs no record. Running it again SHALL write the new commit and say that the baseline moved; the flow check reports a moved baseline to a judge.

#### Scenario: The baseline is written and can be moved [TRACE-012]
Test-type: Integration
- **WHEN** `trace baseline` runs in a project without a baseline, and then again after a new commit
- **THEN** the first run writes the first commit's hash, and the second run writes the second commit's hash and says that the baseline moved
