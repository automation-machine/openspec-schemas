# Spec Delta

## ADDED Requirements

### Requirement: Use the Automa names
The package SHALL be `@automation-machine/automa` with the command `automa`. `init` SHALL create `.automa/` and install `automa-delivery`, `automa-discovery` and `automa-all`. CLI output, errors and schema instructions SHALL name Automa and `automa`.

#### Scenario: A new installation [IDNT-001]
Test-type: Integration
- **WHEN** a project installs the packed package and runs `automa init`
- **THEN** the `automa` command runs, `.automa/` and the three `automa-*` schemas exist, and no `.cliewen-openspec/` or `cliewen-*` schema is created

#### Scenario: No old name in what users read [IDNT-004]
Test-type: Unit
- **WHEN** the CLI help, the CLI's messages and the installed schema instructions are scanned
- **THEN** they contain no `cliewen`, apart from the shared names in "Keep names that clones share" and text that explains the move from Cliewen

### Requirement: Check acceptance across the move
`decision check` SHALL read the base revision's configuration and decisions from `.cliewen-openspec/` when it has no `.automa/`, and SHALL treat `.automa/decisions/` and `.automa/reviews/` like their old paths when it decides what may change after acceptance.

#### Scenario: The move is accepted [IDNT-002]
Test-type: Integration
- **WHEN** the base has `.cliewen-openspec/` and the candidate moved it to `.automa/` and holds an accepted change, and when a second candidate also edits a guide after acceptance
- **THEN** the first check passes and the second fails for the guide

### Requirement: Keep names that clones share
The Git branch `cliewen/ac-allocator` that coordinates acceptance IDs, and the lock folder `cliewen-ac` inside `.git`, SHALL keep their names, so clones on older and newer versions keep coordinating.

#### Scenario: Coordination after the rename [IDNT-003]
Test-type: Unit
- **WHEN** the coordination and lock code is loaded
- **THEN** the shared branch is `refs/heads/cliewen/ac-allocator` and the lock folder is `cliewen-ac`
