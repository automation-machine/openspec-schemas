# project-learnings Specification

## Purpose
Help agents retrieve and maintain relevant project lessons without taking ownership of authored notes or overriding current project authority.

## Requirements

### Requirement: Maintain authored lessons without taking ownership

The workflow SHALL guide evidence-backed lessons, tentative/verified distinction, deduplication, promotion, and in-place retirement. Installation lifecycle commands SHALL preserve authored notes and indexes.

#### Scenario: Disable or uninstall
- **WHEN** learnings guidance is disabled or installed resources are removed
- **THEN** authored notes and their paths remain intact and no new lesson work is imposed

#### Scenario: No reusable observation
- **WHEN** routine work produces no useful lesson
- **THEN** the workflow does not require creating a note or an empty index

#### Scenario: Explicit maintenance of historical notes
- **WHEN** the task reviews overlapping or obsolete lessons
- **THEN** the agent selects affected current and historical notes from the index, preserves their paths and history, and verifies corrections against current sources without changing unrelated notes

### Requirement: Retrieve relevant lessons, on by default
Learning notes SHALL be enabled by default. When enabled and documentation guidance is active, the schemas SHALL guide agents to retrieve relevant indexed lessons before planning or editing, verify their applicability, and respect current specs and accepted decisions.

#### Scenario: A new project has learnings on [LEARN-001]
Test-type: Integration
- **WHEN** `init` writes the configuration of a new project
- **THEN** it has `learnings.enabled: true`, and no learning directory or index exists until a first useful note does

#### Scenario: Relevant lesson in a custom documentation root [LEARN-004]
Test-type: Unit
- **WHEN** learnings are enabled under a custom docsRoot with an existing index
- **THEN** the guidance tells the agent to read the index in a separate tool call before opening selected notes, and not to batch or glob-read the collection

#### Scenario: Conflicting or retired guidance [LEARN-005]
Test-type: Unit
- **WHEN** a lesson conflicts with a current accepted decision or is retired
- **THEN** the guidance says that retired notes do not guide work and that even verified lessons never override current project authorities

### Requirement: Turn learnings on in existing projects once
`update` SHALL set `learnings.enabled: true` in a project whose installation has not yet had this one-time switch, keep the rest of `.automa/config.yaml` as written, record the switch in the installation manifest, and report it. A later `false` SHALL stay.

#### Scenario: Updating an older installation [LEARN-002]
Test-type: Integration
- **WHEN** `update` runs in a project installed by an earlier release with `learnings.enabled: false`, and again after the user sets it back to `false`
- **THEN** the first run changes only that value to `true`, records the switch and reports it, and the second run leaves `false` in place

### Requirement: Trace where a lesson was found
The learning note template SHALL ask where a lesson was found: the name of the change, the plan item or milestone, or the file, command and date when it was found by chance. It SHALL name a change in plain text instead of linking its folder.

#### Scenario: A note found by chance [LEARN-003]
Test-type: Unit
- **WHEN** an agent writes a learning note from the installed template
- **THEN** the template has a field for its source, explains both forms and asks for the change's name rather than a link to its folder

### Requirement: Keep learning note front matter to the fields in use
The learning note template SHALL have `status`, `scope`, `lastVerified` and `source` as its only front matter fields. Notes with other fields SHALL stay as written.

#### Scenario: A new note from the template [LEARN-006]
Test-type: Integration
- **WHEN** Automa is installed or updated in a project that has a learning note with `type: learning`
- **THEN** the installed template has only the four fields, and the existing note is unchanged
