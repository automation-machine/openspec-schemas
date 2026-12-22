# decision-queue Specification

## Purpose
Decision points become explicit decision requests that a person or an agent can find, answer and audit after the session ends. A request states what is asked, the options and their effects, the evidence, risks and a recommendation. Its answer records who answered, through which channel and why, and is bound to the exact content it concerns, so it cannot be reused after that content changes. See Decision 036, "Present every decision point as an explicit decision request" (`docs/decisions/036-explicit-decision-requests.md`).

## Requirements

### Requirement: Write a pending decision request

`decision request --point POINT --subject SUBJECT --from FILE|-` SHALL write a pending request to `.automa/decisions/<subject>-<point>.yaml`, with a numeric suffix for repeats. The request SHALL contain `version: 1`, an `id`, the point, a title, a question, at least two options each with an effect, evidence, risks, a recommendation naming a listed option with its reason, the bound subject, and who requested it and when, with timestamps as strings.

#### Scenario: A valid request is written [DESQ-001]
Test-type: Integration
- **WHEN** an agent supplies a complete request body for a defined point and subject
- **THEN** the command writes one YAML file in `.automa/decisions/` with the request fields, the baseline commit and a digest per bound path, and no `answer`
- **AND** `--json` reports the new request's id and path

#### Scenario: A repeated request gets a new file [DESQ-002]
Test-type: Integration
- **WHEN** a request for the same subject and point already exists
- **THEN** the new request is written with a numeric suffix one above the highest existing one and the existing file is unchanged

#### Scenario: An invalid request is refused [DESQ-003]
Test-type: Unit
Test-type: Integration
- **WHEN** the body names an undefined point, lacks a required field, has fewer than two options, recommends an option that is not listed, contains an unknown field, contains more than one YAML document, or still holds a template placeholder
- **THEN** the command writes nothing and names the problem in plain language

### Requirement: Bind a request to its content

A request's subject SHALL record the current commit as `baseline` and a SHA-256 digest of each bound path's text, read with one fixed line-ending rule. A point may instead bind a commit tree and base, as `accept-change` does: the subject then records the base commit, the candidate commit and the candidate's tree digest. The subject SHALL never bind files under `.automa/decisions/`.

#### Scenario: Line endings alone do not make an answer stale [DESQ-004]
Test-type: Integration
- **WHEN** the same bound content is checked out with different line endings, as with `core.autocrlf` on Windows
- **THEN** the digests match and the decision remains `answered`

#### Scenario: A tree-bound request records its base and tree [DESQ-016]
Test-type: Integration
- **WHEN** an `accept-change` request is written and shown
- **THEN** its subject holds `change`, `base`, `candidate` and `tree` and no path digests, and `decision show --json` reports them

### Requirement: List and show decisions

`decision list [--pending] [--json]` and `decision show ID [--json]` SHALL report each decision with its state. JSON output SHALL carry a format version and, for each decision, its id, point, title, question, options, recommendation, state and path, and the answer when present.

#### Scenario: An agent finds pending requests [DESQ-005]
Test-type: Integration
- **WHEN** an agent runs `decision list --pending --json` in a repository with pending, answered and stale decisions
- **THEN** the output lists exactly the pending requests with everything needed to present and answer them

### Requirement: Compute decision state

A decision without an answer SHALL be `pending`. An answered decision SHALL be `answered` while every bound digest matches the current content and the request digest stored in the answer matches the request fields, and `stale` otherwise. For `approve-proposal`, a planning file that a new request would bind and this request does not SHALL count as changed content. For a tree-bound decision, list and show SHALL compare only the request digest; whether it applies to a candidate is decided by `decision check`. The state SHALL be computed when read and never stored.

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
- **WHEN** the answer is committed, a task in a bound `tasks.md` is ticked, in any form that the trace counts as a task, or the branch is rebased without changes to bound content
- **THEN** the decision remains `answered`

#### Scenario: Later commits do not make an accepted candidate stale [DESQ-017]
Test-type: Integration
- **WHEN** commits are added after an `accept-change` decision was answered
- **THEN** list and show still report it as `answered`, and an edit to its request fields reports it as `stale`

#### Scenario: A file is added to the plan [DESQ-030]
Test-type: Integration
- **WHEN** a Markdown file under the change's `specs/`, or a `design.md`, is added after its plan approval was requested
- **THEN** list and show name the added file and report an answered approval as `stale` and an unanswered request as `outdated`, and `decision answer` refuses the outdated request
- **AND** a file under `specs/` that is not Markdown, such as `.DS_Store`, changes nothing

### Requirement: Answer a decision request

`decision answer ID --option OPTION --by NAME --via terminal|agent|factory --reason TEXT [--statement TEXT]` SHALL add an `answer` to the request's file with the option, answerer, channel, reason, the statement when given, the time and a SHA-256 digest of the request fields. It SHALL recheck the bound content immediately before writing. It SHALL state in its output that the answerer's identity is declared, not authenticated.

#### Scenario: A person's answer is recorded through an agent [DESQ-009]
Test-type: Integration
- **WHEN** an agent records a person's answer with `--via agent` and the person's own words as `--statement`
- **THEN** the file gains an answer with those values, the decision becomes `answered`, and the output states the trust limit

#### Scenario: An invalid answer is refused [DESQ-010]
Test-type: Integration
- **WHEN** the option is not listed, a required flag is missing, the decision is already answered, or the decision is stale
- **THEN** the command changes nothing and explains why, and a stale or answered decision points to writing a new request

### Requirement: Configure each decision point's policy

`.automa/config.yaml` SHALL accept `decisionPoints.<point>.policy` with the value `ask` or `auto`. A point without a setting SHALL use `ask`. `auto` SHALL be accepted only for points whose conditions the engine defines; no point defines conditions in this version. An automatic decision SHALL write the same record with `via: policy` and its reason.

#### Scenario: No policy is configured [DESQ-011]
Test-type: Unit
- **WHEN** the configuration has no `decisionPoints` section
- **THEN** every defined point uses `ask`

#### Scenario: Auto is requested for a point without conditions [DESQ-012]
Test-type: Unit
Test-type: Integration
- **WHEN** the configuration sets `auto` for `approve-proposal`, or sets an unknown point or value
- **THEN** decision commands refuse the configuration and name the points that support `auto`, which is none in this version

### Requirement: Define the proposal approval point

The engine SHALL define the decision point `approve-proposal`. Its default subject SHALL bind the change's `proposal.md`, `decision.md` or `design.md` when present, every Markdown file under `specs/`, and `tasks.md` with task checkbox marks normalized. In `decision.md`, the `status:` line of the leading frontmatter SHALL be normalized, because it repeats the answer. The decision queue itself SHALL NOT block implementation; `trace record` refuses to record its start without a valid approval.

#### Scenario: Proposal approval binds the change's planning files [DESQ-013]
Test-type: Integration
- **WHEN** an agent requests `approve-proposal` for a change without naming paths
- **THEN** the request binds the change's proposal, decision or design, specs and tasks files and nothing outside the change

#### Scenario: Recording the approval in decision.md keeps it answered [DESQ-020]
Test-type: Integration
- **WHEN** the approval is answered and the agent then changes the frontmatter `status:` of `decision.md` from `proposed` to `accepted`
- **THEN** the decision remains `answered`, while any other change to `decision.md`, including a `status:` line outside the frontmatter, makes it `stale`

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

### Requirement: Document the decision queue flow

The guide SHALL include a page for the decision queue flow with a Mermaid diagram that marks the `approve-proposal` decision point and names the `decisionPoints.approve-proposal.policy` setting that controls it.

#### Scenario: The flow page names its decision point and setting [DESQ-015]
Test-type: Integration
- **WHEN** the documentation is checked
- **THEN** the flow page's diagram passes the Mermaid check and contains the `approve-proposal` point and its configuration field

### Requirement: Mark outdated requests
An unanswered decision whose bound content changed since the request SHALL be reported as `outdated` by list and show, with the changed paths named.

#### Scenario: A pending request's files change [DESQ-021]
Test-type: Integration
- **WHEN** a bound file changes before a pending request is answered
- **THEN** list and show report it as `outdated` and name the changed path, and `decision list --pending` does not include it

### Requirement: Withdraw an unanswered request
`decision withdraw ID --reason TEXT` SHALL remove a pending or outdated request's file and SHALL refuse an answered decision.

#### Scenario: Withdrawing requests [DESQ-022]
Test-type: Integration
- **WHEN** a pending request and an answered decision are withdrawn
- **THEN** the pending request's file is removed and the answered decision is refused and kept

### Requirement: Let an accepted result cover its plan approval
An `approve-proposal` decision SHALL be reported as `answered`, not `stale`, when a decision for the same change at `accept-change` is answered `accept`, its request is unchanged and was written after the plan approval's request, and the change is no longer active, that is, `openspec/changes/<name>/proposal.md` does not exist.

#### Scenario: The approved plan changed before acceptance [DESQ-023]
Test-type: Integration
- **WHEN** a change's approved files changed during implementation, its result was accepted, and the change is archived
- **THEN** list and show report the approval as `answered`, while an approval without such an acceptance is still `stale`

#### Scenario: An active change is not covered [DESQ-031]
Test-type: Integration
- **WHEN** a change's result was accepted, and its plan is then edited before the archive, or a new change with the same name gets its plan approved and then edited
- **THEN** list and show report the latest plan approval as `stale`, also when that new change is archived without an accepted result of its own

### Requirement: Print decisions readably
The text output SHALL list evidence and risks one item per line and SHALL print the recommendation as the option followed by the reason as its own sentence.

#### Scenario: A request with sentences [DESQ-024]
Test-type: Unit
- **WHEN** a decision's evidence items and reason are full sentences
- **THEN** the summary prints each evidence item and risk on its own line and the recommendation as "OPTION. REASON" without "because"

### Requirement: Check plan approval before implementation
The apply instruction of Delivery and Combined SHALL tell the agent to run `automa decision list --json` before implementing and, unless the change's latest `approve-proposal` decision has the state `answered` and the option `approve`, to ask for approval with the existing steps and stop.

#### Scenario: The apply instruction checks approval [DESQ-025]
Test-type: Unit
- **WHEN** an agent reads the apply instruction of Delivery or Combined
- **THEN** it names the decision list, the latest approval, the state `answered`, the `approve` answer and stopping before implementation

### Requirement: Say when approval comes
The proposal step's instruction SHALL say that plan approval is asked after `tasks.md` and is not needed to write the proposal.

#### Scenario: The proposal step names the approval point [DESQ-026]
Test-type: Unit
- **WHEN** an agent reads the proposal instruction of Delivery or Combined
- **THEN** it says that approval comes after `tasks.md`

### Requirement: Fix the options of plan approval
A request at `approve-proposal` SHALL offer exactly the options `approve`, `request-changes` and `reject`, as a request at `accept-change` offers its three. Only `approve` counts as plan approval. The options SHALL be checked when a request is written, not when a decision file is read, so earlier requests with other options still load and can be answered. The Delivery and Combined schema guidance SHALL name the three options where it asks for plan approval.

#### Scenario: A plan approval request with other options is refused [DESQ-027]
Test-type: Integration
- **WHEN** an agent requests `approve-proposal` with options that are not exactly `approve`, `request-changes` and `reject`, for example `go-ahead` and `stop`, or `approve` and `revise`
- **THEN** the command writes nothing and says that the options must be exactly `approve`, `request-changes` and `reject`

#### Scenario: The guidance names the options [DESQ-028]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** the guidance for requesting plan approval names `approve`, `request-changes` and `reject`

#### Scenario: An earlier request with other options still works [DESQ-029]
Test-type: Integration
- **WHEN** a decision file written before this rule asks for plan approval with `approve` and `revise`
- **THEN** `decision list` shows it, `decision answer` records `revise` on it, and `decision check` counts an `approve` answer as plan approval

### Requirement: Keep notes out of the approved plan
The guidance of Delivery and Combined SHALL tell the agent to change the approved planning files after approval only by ticking tasks and, in Combined, by setting `status:` in the frontmatter of `decision.md`; to keep notes and results in `verification.md` in the change's folder, and to ask the judge again when the plan itself must change. No other installed guidance SHALL ask for notes, results or the source of the approval in a planning file; the recorded answer already holds who approved and why.

#### Scenario: The guidance names a place for notes [DESQ-032]
Test-type: Unit
- **WHEN** every instruction, template and reference that Automa installs for Delivery and Combined is read
- **THEN** the apply guidance names `verification.md` for notes and results, and no text asks for a task note, a result or the source of the approval in `tasks.md`, `decision.md` or another planning file

### Requirement: Number a repeated request above the earlier ones
A repeated request for the same subject and point SHALL get a number above the highest one that exists, also when a lower number is free after a withdrawal, so that the highest number is always the latest request.

#### Scenario: A withdrawn number is not used again [DESQ-033]
Test-type: Integration
- **WHEN** requests 1, 2 and 3 exist for a subject and point, request 2 is withdrawn, and a new request is written
- **THEN** the new request gets the number 4
