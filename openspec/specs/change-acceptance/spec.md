# change-acceptance Specification

## Purpose

A tracked change reaches the integration branch only with an answered acceptance for its exact content and base. The acceptance is a decision request in the queue, bound to the candidate commit's tree and to the base it was requested against. `decision check` tells a person or agent before integrating whether a candidate may be integrated, and the same check runs in CI. Where the host requires the check, an unaccepted integration is rejected; elsewhere it is reported after the push. See Decision 036, "Present every decision point as an explicit decision request" (`docs/decisions/036-explicit-decision-requests.md`), and Decision 037, "OpenSpec owns the format, the engine owns decisions" (`docs/decisions/037-openspec-owns-format-engine-owns-decisions.md`).

## Requirements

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

### Requirement: Check a candidate before integration

`decision check [--candidate REV] [--base REV] [--json]` SHALL use `HEAD` as the default candidate and the integration branch's local tip as the default base. It SHALL read `.automa/config.yaml` from the base commit and decision files from the candidate commit, both from Git objects. It SHALL exit 0 when every touched change is accepted or no change is touched, and 1 otherwise. `--json` SHALL give the same result with a format version.

#### Scenario: An accepted change passes after any merge method [ACPT-005]
Test-type: Integration
- **WHEN** an accepted change is integrated by a merge commit, a squash or a fast-forward while the base is the integration branch's tip
- **THEN** the check of the integrated tip against the base exits 0

#### Scenario: A candidate cannot change the configuration that checks it [ACPT-009]
Test-type: Integration
- **WHEN** the candidate changes `acceptance.branch` or `decisionPoints` in `.automa/config.yaml`, or the working tree holds uncommitted edits
- **THEN** the check uses the base commit's configuration and the candidate's committed decision files

#### Scenario: Agents read the result as JSON [ACPT-010]
Test-type: Integration
- **WHEN** an agent runs `decision check --json`
- **THEN** the output carries a format version, the base, the candidate, the result, and each touched change with its status and reason

### Requirement: Decide which changes need acceptance

A change is touched when the candidate adds, changes or removes files under `openspec/changes/<change>/` or `openspec/changes/archive/<date>-<change>/` relative to the base. A touched change SHALL need acceptance when, in the candidate, it has an `approve-proposal` decision answered `approve` or it is archived.

#### Scenario: A change before approval lands without acceptance [ACPT-017]
Test-type: Integration
- **WHEN** the candidate adds or edits a change's proposal, investigation or draft specs and the change has no `approve-proposal` decision answered `approve`
- **THEN** the check exits 0 and reports the change as not yet approved

#### Scenario: Integration without tracked changes passes [ACPT-007]
Test-type: Integration
- **WHEN** the candidate changes only files outside `openspec/changes/`, or only decision files
- **THEN** the check exits 0 and reports that no tracked change was touched

#### Scenario: Archiving a change needs its acceptance [ACPT-008]
Test-type: Integration
- **WHEN** the candidate moves `openspec/changes/<change>/` to `openspec/changes/archive/<date>-<change>/`
- **THEN** the check treats it as touching `<change>` and requires its acceptance

### Requirement: Require acceptance for each touched change

For each change that needs acceptance, the check SHALL require an answered `accept-change` decision for that change with option `accept`, the same base, and a `tree` equal to the candidate's tree digest. Earlier answers other than `accept` SHALL not block a later accepted request. A failure SHALL name the change and its reason: no request, not answered, answered with another option, base moved, or content changed.

#### Scenario: A missing or unusable acceptance fails with its reason [ACPT-006]
Test-type: Integration
- **WHEN** a touched change has no request, an unanswered request, an answer other than `accept`, an answer for another base, or an answer for a different tree
- **THEN** the check exits 1 and names the change and that reason

#### Scenario: A new acceptance after requested changes passes [ACPT-019]
Test-type: Integration
- **WHEN** a change's first acceptance was answered `request-changes`, the changes were made, and a new request for the new candidate was answered `accept`
- **THEN** the check exits 0 for the new candidate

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

### Requirement: Check a pushed range

In CI on a push to the integration branch, the check SHALL use the previous tip as the base and the new tip as the candidate, so one push may integrate one accepted state. When the previous tip is not an ancestor of the new tip, the check SHALL exit 1 and say that the range cannot be assessed.

#### Scenario: Two integrations in one push fail [ACPT-011]
Test-type: Integration
- **WHEN** two tracked changes, each accepted against the base its merge saw, are merged one after the other and pushed together
- **THEN** the check of the pushed range exits 1 because the second acceptance names a base that was not the previous tip

#### Scenario: Rewritten history fails [ACPT-012]
Test-type: Integration
- **WHEN** the previous tip is not an ancestor of the new tip
- **THEN** the check exits 1 and says the range cannot be assessed

### Requirement: Configure acceptance

`.automa/config.yaml` SHALL accept `acceptance.branch`, defaulting to `main`. It SHALL accept `acceptance.integration` with the value `push` or `pull-request`, defaulting to `push`. The engine SHALL define the decision point `accept-change` with policy `decisionPoints.accept-change.policy`, defaulting to `ask`; `auto` SHALL be refused because the point defines no conditions.

#### Scenario: Defaults and refusals [ACPT-013]
Test-type: Unit
- **WHEN** the configuration has no `acceptance` section, or sets `auto` for `accept-change`
- **THEN** the integration branch is `main`, and `auto` is refused with the points that support it

#### Scenario: The integration method is a setting [ACPT-020]
Test-type: Unit
- **WHEN** the configuration sets no `acceptance.integration`, sets `pull-request`, or sets another value
- **THEN** the method is `push`, `pull-request`, or the configuration is refused naming the allowed values

### Requirement: Run the check in this repository's CI

This repository's `.github/workflows/test.yml` SHALL have a `decision-check` job that checks out full history and runs `decision check` on pull requests, pushes to `main` and pushes to other branches. On a pull request the base SHALL be the pull request's base commit; on a push to `main` the previous tip; on another branch `origin/main`. Event values SHALL reach the script through environment variables.

#### Scenario: The workflow runs the check with full history [ACPT-014]
Test-type: Integration
- **WHEN** the workflow file is read
- **THEN** it defines the `decision-check` job with `fetch-depth: 0`, the three triggers and their bases, and no event expression inside the script text

### Requirement: Guide agents to ask for acceptance once

The Delivery and Combined schema guidance SHALL ask the agent to request acceptance once, when the result is verified, and to show the request and stop. After the judge answers, the agent records the answer, with a person's own words when it relays them, and commits the decision file. After `request-changes` it makes the changes and asks again. After `accept` it archives the change and integrates by `acceptance.integration` without asking again. It SHALL not archive before `accept`.

#### Scenario: Acceptance is asked once and authorizes integration [ACPT-018]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** their guidance tells the agent to ask for acceptance once the result is verified, to fix and ask again after `request-changes`, and only after `accept` to archive and integrate by `acceptance.integration` without asking again

### Requirement: Guide agents to check before integrating

The guidance SHALL ask the agent to run `decision check` before integrating tracked work, and SHALL forbid pushing tracked work to the integration branch while the check fails.

#### Scenario: Installed guidance requires the check before a push [ACPT-015]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** their guidance tells the agent to run `decision check` before pushing tracked work, to request acceptance and stop when it fails, and never to push while it fails

### Requirement: Document the change flow

The guide SHALL include a page for the change flow with a Mermaid diagram that draws OpenSpec phases, Automa steps and judge steps in distinct styles with a legend, and marks each judge step with its decision point and setting. The page SHALL state what an unaccepted push leads to with and without a host rule that requires the `decision-check` job, and give the GitHub ruleset steps.

#### Scenario: The flow page names its point, setting and both outcomes [ACPT-016]
Test-type: Integration
- **WHEN** the documentation is checked
- **THEN** the page's diagram passes the Mermaid check, labels the OpenSpec phases, contains both judge steps and their configuration fields, and the page states both CI outcomes and the ruleset steps

### Requirement: Refuse acceptance without new work
`decision request --point accept-change` SHALL refuse a candidate that is the same commit as the base, and the message SHALL say to commit the work on a branch.

#### Scenario: A request made on the integration branch's tip [ACPT-023]
Test-type: Integration
- **WHEN** acceptance is requested while HEAD is the tip of the integration branch
- **THEN** the request is refused with a message naming the branch, no file is written, and a request from a branch with new commits succeeds

### Requirement: Guide agents to finish outside edits before acceptance
The installed acceptance guidance SHALL tell agents to make edits outside the change before requesting acceptance, or as direct work after integration.

#### Scenario: A plan entry is needed after a change [ACPT-024]
Test-type: Unit
- **WHEN** an agent reads the installed acceptance guidance
- **THEN** it says that only the change's own files may change after acceptance, and that other edits come before the request or as direct work after integration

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
