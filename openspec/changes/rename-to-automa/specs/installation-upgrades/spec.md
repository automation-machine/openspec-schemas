# Spec Delta

## ADDED Requirements

### Requirement: Move a Cliewen installation to Automa
`update` SHALL move a project installed by `cliewen-openspec` to Automa in one recoverable transaction: files from `.cliewen-openspec/` to `.automa/`, installed `cliewen-*` schemas to `automa-*`, the schema names in `openspec/config.yaml` and in every change's `.openspec.yaml`, archived or not, and an evidence report path inside `.cliewen-openspec/` in the moved `config.yaml`. Its preview SHALL list each write and delete. Other archived files and authored files SHALL stay unchanged.

#### Scenario: A published installation moves [INST-007]
Test-type: Integration
- **WHEN** a project installed by published `cliewen-openspec`, with active Delivery, Discovery and Combined changes and Cliewen as default schema, runs `automa update --dry-run` and then `automa update`
- **THEN** the preview lists the moves and changes nothing, and after the update `.automa/` holds the configuration, registry and decision files, the configuration names `.automa/evidence.json` as its report, `.cliewen-openspec/` is gone, the active and archived changes and the default use `automa-*`, `openspec schema validate` passes for each, and the other archived files and authored files are unchanged

#### Scenario: Both folders exist [INST-008]
Test-type: Integration
- **WHEN** a project holds both `.cliewen-openspec/` and `.automa/`
- **THEN** `update` fails, names both folders, and changes nothing

#### Scenario: An old schema file has local edits [INST-009]
Test-type: Integration
- **WHEN** an installed `cliewen-*` schema file differs from its recorded hash
- **THEN** `update` reports the conflict and changes nothing
