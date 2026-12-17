## MODIFIED Requirements

### Requirement: Trace where a lesson was found
The learning note template SHALL ask where a lesson was found: the name of the change, the plan item or milestone, or the file, command and date when it was found by chance. It SHALL name a change in plain text instead of linking its folder.

#### Scenario: A note found by chance [LEARN-003]
Test-type: Unit
- **WHEN** an agent writes a learning note from the installed template
- **THEN** the template has a field for its source, explains both forms and asks for the change's name rather than a link to its folder
