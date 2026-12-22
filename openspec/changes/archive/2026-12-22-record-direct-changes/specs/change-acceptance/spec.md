# Spec Delta

## Purpose

Requesting acceptance records what the judge is asked about in the trace, and completing the trace after acceptance needs no new acceptance.

## ADDED Requirements

### Requirement: Record the acceptance request in the trace
After `decision request --point accept-change` has written the request, it SHALL append the record of the step `acceptance.requested` to the change's run file, with the candidate and the digest of the change folder in that commit. When the record cannot be written, the request SHALL stay written and the command SHALL say that the record is missing and how to write it.

#### Scenario: A request for acceptance is recorded [ACPT-027]
Test-type: Integration
- **WHEN** an agent requests acceptance of a committed change
- **THEN** `.automa/trace/<change>.jsonl` gains one record with the step `acceptance.requested`, the request's candidate and the digest of the change folder, and the output names the file; with `--json` the output has a `trace` object with `recorded` and `message`, and `path` when `recorded` is true

#### Scenario: The request and its record are committed before the judge answers [ACPT-029]
Test-type: Integration
- **WHEN** the request and the record are committed, the judge's answer `accept` is then recorded and committed, and the check runs
- **THEN** the answer is recorded, and the check exits 0 and reports the change as accepted for this base and content

#### Scenario: Acceptance is requested again [ACPT-030]
Test-type: Integration
- **WHEN** a request is withdrawn or answered `request-changes`, its record is left uncommitted or committed, and acceptance is requested again
- **THEN** the second request is written and the run file gains a second `acceptance.requested` record

#### Scenario: The record cannot be written [ACPT-031]
Test-type: Integration
- **WHEN** acceptance is requested in a shallow clone that does not hold the commit where the work left the integration branch
- **THEN** the request is written, and the output says that the record is missing, why, and that `trace record --step acceptance.requested` writes it
- **AND** for a change with a name that is reserved for another kind of run, the output says to withdraw the request, rename the change and ask again

### Requirement: Say when the check runs an older Automa than the project
When `decision check` fails because a change lacks acceptance, and `.automa/manifest.json` in the candidate names a newer Automa than the one that runs, the message SHALL name both versions and say to run the check with the project's version or a newer one. The result and the exit code SHALL stay the same.

#### Scenario: The check runs an older Automa [ACPT-033]
Test-type: Integration
- **WHEN** a change lacks acceptance, and the candidate's manifest names a newer version, the same or an older version, or cannot be read
- **THEN** the message names the two versions only when the manifest names a newer one

### Requirement: Tell agents to commit the record of the request
The installed guidance SHALL tell agents to commit the record in `.automa/trace/` with the decision file, and SHALL list the trace among what may change after the request.

#### Scenario: The guidance names the record [ACPT-032]
Test-type: Unit
- **WHEN** an agent reads the acceptance guidance of a schema with tasks
- **THEN** it names the record in `.automa/trace/` as something to commit, and the trace as something that may change after the request

## MODIFIED Requirements

### Requirement: Request acceptance of a candidate

`decision request --point accept-change --subject CHANGE --from FILE|-` SHALL require a clean working tree, in which trace files may differ but not hold an unresolved merge conflict. It SHALL bind the committed `HEAD` as the candidate and the tip of the integration branch as the base, and refuse when the base is not an ancestor of the candidate or the candidate holds no change with that name. The subject SHALL record `change`, `base`, `candidate` and `tree`, the tree digest of the candidate. The request's options SHALL be exactly `accept`, `request-changes` and `reject`.

#### Scenario: A request binds the candidate's tree and base [ACPT-001]
Test-type: Integration
- **WHEN** an agent requests `accept-change` for a change on a clean branch that contains the integration branch's tip
- **THEN** the request records the change name, the integration branch's tip as `base`, `HEAD` as `candidate`, and the tree digest of `HEAD` as `tree`

#### Scenario: A request that cannot be bound is refused [ACPT-002]
Test-type: Integration
- **WHEN** the working tree has uncommitted changes other than trace files, a merge left a conflict in a trace file, the integration branch does not exist, its tip is not an ancestor of `HEAD`, `HEAD` holds no active or archived change with the name, or the options are not exactly `accept`, `request-changes` and `reject`
- **THEN** the command writes nothing and names the problem

### Requirement: Answer acceptance only for its candidate

`decision answer` SHALL refuse to answer an `accept-change` request when the tree digest of `HEAD` no longer equals the bound `tree`.

#### Scenario: An answer is refused after the candidate changed [ACPT-003]
Test-type: Integration
- **WHEN** a commit that changes files other than decision files and trace files is added after the request and the person's answer is then recorded
- **THEN** the command changes nothing and says to write a new request

### Requirement: Digest the candidate's tree

The tree digest SHALL be a SHA-256 over the candidate commit's tree as stored in Git, listing every file's path and object ID and excluding files under `.automa/decisions/` and trace files: files named `*.jsonl` and the file `baseline`, directly in `.automa/trace/`. No file name SHALL be able to stand for two files. It SHALL not depend on the working tree, line-ending settings or commit identity.

#### Scenario: Committing the answer keeps the digest [ACPT-004]
Test-type: Integration
- **WHEN** the answered decision file, or a record in a run file, is committed on top of the candidate
- **THEN** the new commit's tree digest equals the bound `tree`, and a commit that changes any other file, including another file in `.automa/trace/`, gives a different digest

#### Scenario: A file name with a line break [ACPT-034]
Test-type: Integration
- **WHEN** one tree has two files, and another has one file whose name holds a line break and the second file's entry
- **THEN** their digests differ, and a tree without such names has the same digest as before this change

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
