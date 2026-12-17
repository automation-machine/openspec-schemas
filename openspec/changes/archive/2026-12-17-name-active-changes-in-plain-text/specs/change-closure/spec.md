## ADDED Requirements

### Requirement: Name active changes in plain text
Writing and closure guidance SHALL tell agents that documents outside `openspec/changes/` name an active change in plain text and link to specs and decision records instead of into the change folder. Closure guidance SHALL repair links only inside the archived change after archive.

#### Scenario: Guidance names the change instead of linking it [CLOSE-005]
Test-type: Unit
- **WHEN** an agent reads the installed writing guidance and closure reference
- **THEN** they say that documents outside `openspec/changes/` name an active change in plain text and do not link into its folder
- **AND** the closure reference repairs links only inside the archived change and asks for no edit outside the change after archive

#### Scenario: Guidance that repairs moved links anywhere is reported [CLOSE-006]
Test-type: Unit
- **WHEN** the closure reference asks for repair of moved-file links without limiting it to the archived change, or the writing guidance lacks the plain-text rule
- **THEN** the check names the missing rule
