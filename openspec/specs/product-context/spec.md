# product-context Specification

## Purpose
Help agents evaluate changes against intended user outcomes and relevant cross-capability journeys while preserving native behavioral specs and project-owned context.

## Requirements

### Requirement: Reuse authoritative product intent
Guidance SHALL use relevant existing product intent before suggesting new records. It SHALL distinguish known audience, problem, desired outcome, constraints, and supported success signals from assumptions or missing information. Separate goal documents SHALL remain optional, and material uncertainty SHALL use existing clarification and authorization boundaries.

#### Scenario: Existing product brief or selected ticket
- **WHEN** an existing authoritative source explains the intent needed for the change
- **THEN** guidance links to that source and uses its relevant facts without creating a duplicate goal record or status authority

#### Scenario: Unknown outcome or success measure
- **WHEN** available context does not establish a consequential product outcome or metric
- **THEN** guidance retains the uncertainty and seeks needed clarification without inventing accepted goals, numerical targets, or research findings

### Requirement: Describe journeys only when useful
Guidance SHALL suggest a journey when a cross-capability path helps assess consequential work. It SHALL describe the actor's starting need, relevant steps, meaningful failure/recovery paths, and intended outcome with descriptive links to authoritative specs. Routine understood work SHALL require neither a journey nor an explanation for its absence.

#### Scenario: Several correct capabilities can still fail the user
- **WHEN** an outcome depends on the interaction between capabilities
- **THEN** guidance makes the relevant path and handoffs visible so scope and review can assess that outcome

#### Scenario: Clear local correction
- **WHEN** a routine correction has understood behavior and no relevant cross-capability uncertainty
- **THEN** guidance adds no journey, goal record, interview, or approval prerequisite

### Requirement: Keep behavioral authority in OpenSpec
Intent and journey guidance SHALL reference behavioral specs rather than duplicate their rules or allocate parallel acceptance identities. It SHALL surface contradictions and missing behavior for native change assessment rather than silently redefine accepted behavior in a document. Existing authorization SHALL govern material changes to agreed intent.

#### Scenario: Journey reveals an unsupported recovery step
- **WHEN** the described outcome needs behavior absent from or conflicting with accepted specs
- **THEN** guidance identifies the gap and reassesses the current change using OpenSpec conventions
- **AND** it does not present an aspirational step as already implemented or add the behavior only to the journey

#### Scenario: Human-readable references
- **WHEN** a journey references a capability, scenario, or decision
- **THEN** guidance uses descriptive titles alongside any exact IDs so readers can understand the reference without memorizing identifiers

### Requirement: Detect drift without silently expanding scope
Guidance SHALL compare consequential emerging work with agreed intent and scope, distinguish necessary corrections from new wishes, and use existing work-scoping rules for material changes. Deferred work SHALL use the selected planning authority when enabled. Routine authorized implementation choices SHALL proceed without a new approval step; a goal or journey SHALL NOT authorize extra delivery scope.

#### Scenario: Proposed improvement exceeds the delivery
- **WHEN** a useful new feature supports the product goal but exceeds the agreed change
- **THEN** guidance identifies it as additional scope, retains it for separate prioritization under existing planning settings, and obtains direction before adding it to the delivery

#### Scenario: Work drifts from the agreed problem
- **WHEN** an approach or accumulated changes no longer serve the agreed user outcome
- **THEN** guidance surfaces the mismatch and options through existing scope reassessment rather than rewriting the goal to justify the work

#### Scenario: Necessary correction within existing authority
- **WHEN** an implementation adjustment is needed to meet the agreed behavior and stays within authorized scope
- **THEN** guidance proceeds with relevant verification without creating a new goal, journey, or human approval prerequisite

### Requirement: Respect documentation and planning settings
With features.documentation enabled, guidance SHALL maintain useful intent/journey records under configured docsRoot or existing project locations without renaming documents. When disabled, it SHALL add no corresponding document-creation or maintenance work and SHALL preserve authored files. Planning-authority access and updates SHALL follow features.planning and existing access rules independently.

#### Scenario: Documentation enabled and planning disabled
- **WHEN** product context is useful but features.planning is false
- **THEN** guidance can use project documents without requiring ticket discovery, backlog maintenance, or a separate goal file

#### Scenario: Documentation disabled
- **WHEN** features.documentation is false
- **THEN** guidance requests no optional intent/journey record or maintenance and preserves existing records
- **AND** ordinary scope assessment and native behavioral-spec requirements remain applicable

#### Scenario: Existing paths and external authority
- **WHEN** intent already lives in a project document or selected external authority
- **THEN** guidance preserves its path, identifiers, and lifecycle meanings and reports unavailable access or pending authorized updates honestly

### Requirement: Reconcile context with actual outcomes
Guidance SHALL use relevant intent and journeys during scoping, design, review, and closure, updating only affected explanations under existing settings. It SHALL distinguish desired outcomes, implemented behavior, and actual observations. Test success, archive, or a diagram SHALL NOT alone establish user success or human approval.

#### Scenario: Capability tests pass but the intended journey has a gap
- **WHEN** review finds the user cannot achieve the stated outcome despite passing component checks
- **THEN** guidance records the gap and its scope implications without claiming the overall outcome was verified

#### Scenario: Implemented behavior changes during delivery
- **WHEN** the agreed delivery changes an existing journey
- **THEN** guidance reconciles affected explanations and links with actual behavior around archive while retaining unresolved or deferred work in its existing authority

#### Scenario: No observed user feedback
- **WHEN** no actual user observation was collected
- **THEN** guidance labels the intended outcome and any illustrative feedback accurately without presenting them as validation

### Requirement: Deliver optional context through existing workflows
The package SHALL make shared product-context guidance available through delivery, discovery, and combined instructions and the existing optional pre-change reference. It SHALL preserve native schema graphs and require no new artifact, CLI operation, configuration field, or automatic project-document creation.

#### Scenario: Fresh installation or resource update
- **WHEN** the package installs its common reference
- **THEN** existing ownership, preview, conflict, and uninstall protections apply without replacing project-authored records or OpenSpec integrations

#### Scenario: Isolated investigation without delivery
- **WHEN** discovery or a combined no-delivery outcome uses product context
- **THEN** guidance can retain actual findings and uncertainty without product AC allocation, fabricated product evidence, or a required delivery proposal

### Requirement: Find the vision and goals in known places
Guidance SHALL name `vision.md` and `goals/<slug>.md` under the configured docsRoot as the places for a project's vision and goals. Before proposing or scoping work, an agent SHALL read them when they exist and use them to judge whether the work fits the product's direction. Both SHALL stay optional: installation SHALL create neither, and routine work SHALL require neither.

#### Scenario: A project keeps a vision and goals [PCTX-001]
Test-type: Unit
- **WHEN** an agent reads the installed product-context guidance before proposing work
- **THEN** the guidance names `vision.md` and `goals/` under docsRoot and tells the agent to read them when they exist

#### Scenario: A project has no vision or goals [PCTX-002]
Test-type: Integration
- **WHEN** Cliewen is installed in a project without a vision or goals
- **THEN** installation creates neither `vision.md` nor `goals/`
- **AND** no schema adds a vision or goal artifact, so routine work proceeds without them

### Requirement: Describe a vision and goals by their content
Guidance SHALL describe a vision by what the product is, whom it serves, the problem it solves, what is in and out of scope, and constraints on direction. It SHALL describe a goal by who wants it, why, and what success looks like, in one file per goal named by a short slug without a number or status. A goal SHALL be an overall goal for the product, project or repository; a feature, a plan item or a process step SHALL NOT be a goal. A goal file SHALL hold agreed direction only. Specs SHALL NOT need to link to goals, and goals SHALL NOT need to list specs.

#### Scenario: Writing a goal [PCTX-003]
Test-type: Unit
- **WHEN** an agent writes a vision or a goal
- **THEN** the guidance gives the vision's sections and the goal's sections, and names a goal file by a slug without a number or status

#### Scenario: Specs and goals stay unlinked [PCTX-004]
Test-type: Unit
- **WHEN** a change adds or modifies a capability
- **THEN** the guidance requires no link from a spec to a goal and no list of specs in a goal
- **AND** a proposal may name the goal a change serves in plain text

#### Scenario: Plan items are not goals [PCTX-007]
Test-type: Unit
- **WHEN** a project's plan or roadmap lists features
- **THEN** the guidance says that a goal is an overall goal for the product, project or repository, and that features, plan items and process steps serve goals instead of being goals

### Requirement: Leave conflicts with the vision to the judge
When requested work conflicts with the vision or goals, guidance SHALL tell the agent to say so and let the judge decide. The agent SHALL NOT refuse the work on that ground, and Cliewen SHALL NOT record or check the judge's choice.

#### Scenario: A request goes against the vision [PCTX-006]
Test-type: Unit
- **WHEN** a requested change is out of the vision's scope
- **THEN** the guidance tells the agent to point out the conflict and follow the judge's answer, without refusing the work or recording the choice

### Requirement: Let the owner state the vision and goals
Guidance SHALL treat the vision and goals as the owner's. When a project has none, the agent SHALL ask the owner what the product should ultimately be able to do and whom it serves, and MAY propose sharper wording. It SHALL NOT derive a vision or goals from the README, plans, decisions or code. Text the owner has not confirmed SHALL start with a note saying that it is a suggestion the owner has not confirmed, and only the owner's confirmation SHALL remove it.

#### Scenario: A project without a vision [PCTX-008]
Test-type: Unit
- **WHEN** an agent is asked to set up a vision or goals for a project that has none
- **THEN** the guidance tells it to ask the owner what the product should ultimately do and to offer sharper wording, not to derive the vision from existing documents
- **AND** unconfirmed text carries the note that only the owner removes

### Requirement: Notice when the vision or goals may be changing
Guidance SHALL tell agents that the vision and goals change rarely. When work keeps pointing beyond them or a request suggests the direction is shifting, the agent SHALL point it out, propose a concrete change and ask whether the owner wants it. It SHALL NOT change the vision or goals without the owner's answer, and Cliewen SHALL NOT record or check the shift.

#### Scenario: Work drifts beyond the vision [PCTX-009]
Test-type: Unit
- **WHEN** requests repeatedly go beyond the vision's scope
- **THEN** the guidance tells the agent to point out the possible shift, propose a change to the vision or goals and ask the owner, and to leave them unchanged until the owner answers
