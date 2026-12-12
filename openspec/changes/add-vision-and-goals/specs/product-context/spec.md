# Spec Delta

## ADDED Requirements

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
Guidance SHALL describe a vision by what the product is, whom it serves, the problem it solves, what is in and out of scope, and constraints on direction. It SHALL describe a goal by who wants it, why, and what success looks like, in one file per goal named by a short slug without a number or status. A goal file SHALL hold agreed direction only. Specs SHALL NOT need to link to goals, and goals SHALL NOT need to list specs.

#### Scenario: Writing a goal [PCTX-003]
Test-type: Unit
- **WHEN** an agent writes a vision or a goal
- **THEN** the guidance gives the vision's sections and the goal's sections, and names a goal file by a slug without a number or status

#### Scenario: Specs and goals stay unlinked [PCTX-004]
Test-type: Unit
- **WHEN** a change adds or modifies a capability
- **THEN** the guidance requires no link from a spec to a goal and no list of specs in a goal
- **AND** a proposal may name the goal a change serves in plain text

### Requirement: Mark drafted intent until the owner confirms it
When an agent drafts a vision or a goal, the file SHALL start with a note saying that it is a draft, which sources it came from, and that the owner has not confirmed it. Only the owner's confirmation SHALL remove the note. Unknown parts SHALL stay marked as unknown instead of being filled with invented intent.

#### Scenario: An agent drafts from existing sources [PCTX-005]
Test-type: Unit
- **WHEN** an agent drafts a vision or goal from the README, plans or decisions
- **THEN** the guidance requires the draft note with the sources and forbids the agent to remove it without the owner's confirmation

### Requirement: Leave conflicts with the vision to the judge
When requested work conflicts with the vision or goals, guidance SHALL tell the agent to say so and let the judge decide. The agent SHALL NOT refuse the work on that ground, and Cliewen SHALL NOT record or check the judge's choice.

#### Scenario: A request goes against the vision [PCTX-006]
Test-type: Unit
- **WHEN** a requested change is out of the vision's scope
- **THEN** the guidance tells the agent to point out the conflict and follow the judge's answer, without refusing the work or recording the choice
