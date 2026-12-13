# Spec Delta

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Mark drafted intent until the owner confirms it
**Reason**: An agent no longer drafts a vision or goals from existing sources; only the owner can state them.
**Migration**: "Let the owner state the vision and goals" keeps the draft note for suggestions the owner has not confirmed.

## ADDED Requirements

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
