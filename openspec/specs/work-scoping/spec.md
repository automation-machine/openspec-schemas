# work-scoping Specification

## Purpose
Help agents select coherent deliveries and revise scope through OpenSpec's existing change workflow.

## Requirements

### Requirement: Optional user-invoked clarification skill
Guidance SHALL suggest grill-me for consequential unresolved choices and use it on user request through exposed host capabilities. It SHALL preserve ordinary planning when unavailable or declined and retain confirmed conclusions in appropriate project artifacts.

#### Scenario: Available but not requested
- **WHEN** the host exposes grill-me but the user has not requested an interview
- **THEN** guidance permits suggesting it without starting it automatically

#### Scenario: Requested and usable
- **WHEN** the user requests grill-me and its grilling dependency can be loaded
- **THEN** guidance follows the installed interview instructions and preserves agreed conclusions afterward in the relevant proposal, plan, or decision

#### Scenario: Unavailable or declined
- **WHEN** the skill is unavailable or the user declines it
- **THEN** ordinary scoping continues without automatic installation or a mandatory interview

### Requirement: Assess change needs proportionally
The guidance SHALL ask agents to assess change needs from intended behavior, requirements, design impact, and uncertainty using OpenSpec conventions, and reassess when scope changes. It SHALL preserve relevant verification for work without a proposal.

#### Scenario: Restore documented behavior
- **WHEN** a small correction restores unchanged accepted behavior
- **THEN** guidance permits the correction with relevant checks without requiring a new proposal

#### Scenario: New behavior emerges
- **WHEN** investigation reveals a new product promise or material design choice
- **THEN** guidance requests reassessment and an appropriately scoped OpenSpec change

### Requirement: Preserve coherent scope when splitting
The guidance SHALL keep a change focused on a coherent verifiable result, preserve deferred obligations and rationale in the planning authority, and reconcile current artifacts without reporting deferred work as delivered.

#### Scenario: Oversized dependent delivery
- **WHEN** a proposal contains several dependent deliveries
- **THEN** guidance retains the next coherent delivery and references later work as plan items rather than generating its detailed proposals in advance
- **AND** current proposal, specs, design, and tasks agree on the narrowed scope

#### Scenario: Small tasks and independent changes
- **WHEN** a delivery contains small implementation tasks or genuinely independent work exists
- **THEN** guidance does not require a proposal for every task and permits independent changes in parallel

### Requirement: Challenge consequential assumptions
The guidance SHALL request a consequential assumption, credible alternative, cheapest useful investigation, and stop or revision condition where the reviewer reads the choice. It SHALL assess whether satisfying criteria could still fail the intended user and impose no routine challenge report.

#### Scenario: Consequential uncertain approach
- **WHEN** a commitment risks more loss from a wrong assumption than useful investigation costs
- **THEN** guidance asks for a proportionate challenge before committing

#### Scenario: Routine understood correction
- **WHEN** work follows an understood approach with no consequential uncertainty
- **THEN** guidance requests no challenge report or justification for its absence

### Requirement: Reassess resumed work
The guidance SHALL reassess goals, dependencies, and the next delivery on resumption or contradictory evidence, and request human direction for material changes in agreed scope without requiring a Decision Record for every plan edit.

#### Scenario: Dependency no longer holds
- **WHEN** new evidence invalidates the next delivery's premise
- **THEN** guidance surfaces the mismatch and options before continuing affected work

### Requirement: Review the complete delivery plan

Delivery guidance SHALL ask the agent to review all completed planning artifacts against the original request and accepted amendments before implementation. It SHALL ask the agent to repeat the review for any materially changed part of the plan.

#### Scenario: The plan omits an agreed requirement

- **WHEN** the artifacts agree with one another but omit a requested outcome, constraint, or way to verify it
- **THEN** the agent guidance calls for a warning identifying the missing item and its impact
- **AND** the agent can correct a clear omission within scope and review it again

#### Scenario: The plan adds behavior outside the request

- **WHEN** an artifact introduces a material addition beyond the reviewed scope
- **THEN** the guidance asks the agent to flag the addition and seek a disposition from the scope owner
- **AND** independent work within the agreed scope may continue

#### Scenario: The original request is unavailable

- **WHEN** the agent lacks the original request or cannot confirm a material amendment
- **THEN** guidance asks it to disclose the gap and identify the specific context needed to finish the review

### Requirement: Assess implementation readiness

Delivery guidance SHALL assess outcome clarity and delivery feasibility separately before implementation. Automa SHALL default to an enabled assessment with threshold 3, independent of setup profile, and allow projects to change the threshold or disable the assessment.

#### Scenario: Difficult work is well understood

- **WHEN** both reasoned scores meet the threshold
- **THEN** authorized work proceeds through its existing workflow without extra approval or a separate report

#### Scenario: A material uncertainty lowers one score

- **WHEN** either score is below the threshold
- **THEN** the agent checks available evidence before asking for input and pauses the work affected by the uncertainty
- **AND** the agent reassesses using the answer or a focused investigation
- **AND** the agent stops asking once ready or when further questions cannot resolve the blocker

#### Scenario: Project turns the assessment off

- **WHEN** readiness is disabled
- **THEN** the agent skips ratings and follows the ordinary workflow and existing authorization rules

### Requirement: Assess gaps during scoping

During scoping, agents SHALL use a gap analysis when the comparison informs scope, design, or delivery order. Optional records SHALL follow the configured documentation root and existing project conventions.

#### Scenario: A transition needs investigation [SCOPE-001]
Test-type: Integration

- **WHEN** the path to the target affects delivery order
- **THEN** describe observed current behavior, the desired outcome, gaps, options, and a proposed transition; link affected designs and decisions

#### Scenario: A routine change is understood [SCOPE-002]
Test-type: Integration

- **WHEN** the path is clear
- **THEN** continue without a separate analysis

#### Scenario: Documentation is disabled [SCOPE-003]
Test-type: Integration

- **WHEN** an investigation is useful but optional documentation is disabled
- **THEN** keep findings in the change and preserve existing documents

### Requirement: Optional use situations for acceptance criteria

Spec-writing guidance SHALL invite authors to describe a use situation when it helps determine the observable outcome. Authors MAY proceed directly when the criterion is already clear.

#### Scenario: An author scopes a criterion [SCOPE-004]
Test-type: Integration

- **WHEN** an author drafts delivery specs in Delivery or Combined
- **THEN** the instructions explain when a short description helps and allow the author to omit it without explanation
