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

#### Scenario: Goals drafted from a roadmap [PCTX-007]
Test-type: Unit
- **WHEN** an agent drafts goals from a plan or roadmap whose items are features
- **THEN** the guidance says that a goal is an overall goal for the product, project or repository, that features, plan items and process steps are not goals, and that the agent derives the outcome the items serve
