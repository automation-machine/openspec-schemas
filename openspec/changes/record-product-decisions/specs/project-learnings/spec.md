# Spec Delta

## MODIFIED Requirements

### Requirement: Optional scoped learning retrieval

When enabled and documentation guidance is active, the schemas SHALL guide agents to retrieve relevant indexed lessons before planning or editing, verify their applicability, and respect current specs and accepted decisions. Learning notes SHALL be enabled by default.

#### Scenario: Default installation
- **WHEN** a project initializes without learnings settings
- **THEN** learnings are enabled and no learning collection is created until a first useful note exists

#### Scenario: A new project has learnings on [LEARN-001]
Test-type: Integration
- **WHEN** `init` writes the configuration of a new project
- **THEN** it has `learnings.enabled: true`, and no learning directory or index exists yet

#### Scenario: Relevant lesson in a custom documentation root
- **WHEN** learnings are enabled under a custom docsRoot with an existing index
- **THEN** the agent reads the index in a separate tool call before opening selected relevant notes and excludes unselected notes from broad context reads and content searches

#### Scenario: Conflicting or retired guidance
- **WHEN** a lesson conflicts with a current accepted decision or is retired
- **THEN** the agent follows current authority and does not treat the lesson as an instruction

## ADDED Requirements

### Requirement: Turn learnings on in existing projects once
`update` SHALL set `learnings.enabled: true` in a project whose installation is older than the release that turned learnings on by default, keep the rest of `.cliewen-openspec/config.yaml` as written, and report the change. A project already on that release or later SHALL keep its setting.

#### Scenario: Updating an older installation [LEARN-002]
Test-type: Integration
- **WHEN** `update` runs in a project installed by an earlier release with `learnings.enabled: false`, and again after the user sets it back to `false`
- **THEN** the first run sets it to `true`, keeps comments and other settings, and reports it, and the second run leaves `false` in place

### Requirement: Trace where a lesson was found
The learning note template SHALL ask where a lesson was found: the change, plan item or milestone, or the file, command and date when it was found by chance.

#### Scenario: A note found by chance [LEARN-003]
Test-type: Unit
- **WHEN** an agent writes a learning note from the installed template
- **THEN** the template has a field for its source and explains both forms
