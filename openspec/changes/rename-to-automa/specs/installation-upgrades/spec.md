# Spec Delta

## ADDED Requirements

### Requirement: Move a Cliewen installation to Automa
`update` SHALL move a project installed by `cliewen-openspec` to Automa in one recoverable transaction: move every file in `.cliewen-openspec/` to the same path in `.automa/`, replace the installed `cliewen-*` schemas with `automa-*`, rename the schema in active changes and the default in `openspec/config.yaml`, and replace the archive guidance entry. Its preview SHALL list each write and delete, and its result SHALL report the move. Archived changes and authored files SHALL stay unchanged.

#### Scenario: A published installation moves [INST-007]
Test-type: Integration
- **WHEN** a project installed by published `cliewen-openspec`, with active Delivery, Discovery and Combined changes and Cliewen as default schema, runs `automa update --dry-run` and then `automa update`
- **THEN** the preview lists the moves and changes nothing, and after the update `.automa/` holds the configuration, registry and decision files, `.cliewen-openspec/` is gone, the active changes and default use `automa-*`, `openspec schema validate` passes for each, and archived and authored files are unchanged

#### Scenario: Both folders exist [INST-008]
Test-type: Integration
- **WHEN** a project holds both `.cliewen-openspec/` and `.automa/`
- **THEN** `update` fails, names both folders, and changes nothing

#### Scenario: An old schema file has local edits [INST-009]
Test-type: Integration
- **WHEN** an installed `cliewen-*` schema file differs from its recorded hash
- **THEN** `update` reports the conflict and changes nothing
