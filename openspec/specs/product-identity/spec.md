# product-identity Specification

## Purpose

Keep the product's name consistent after the rename from Cliewen to Automa: new installations and user-facing text use Automa, and acceptance and acceptance ID coordination continue across the move.

## Requirements

### Requirement: Use the Automa names
The package SHALL be `@automation-machine/automa` with the command `automa`. `init` SHALL create `.automa/` and install `automa-delivery`, `automa-discovery` and `automa-all`. CLI output, errors and schema instructions SHALL name Automa and `automa`.

#### Scenario: A new installation [IDNT-001]
Test-type: Integration
- **WHEN** a project installs the packed package and runs `automa init`
- **THEN** the `automa` command runs, `.automa/` and the three `automa-*` schemas exist, and no `.cliewen-openspec/` or `cliewen-*` schema is created

#### Scenario: No old name in what users read [IDNT-004]
Test-type: Unit
- **WHEN** the CLI help, the CLI's messages and the installed schema instructions are scanned
- **THEN** they contain no `cliewen`, apart from text that explains the move from Cliewen and the fallback in "Continue acceptance ID coordination under the new name"

### Requirement: Check acceptance across the move
`decision check` SHALL read the base revision's configuration and decisions from `.cliewen-openspec/` when it has no `.automa/`, and SHALL treat `.automa/decisions/` and `.automa/reviews/` like their old paths when it decides what may change after acceptance.

#### Scenario: The move is accepted [IDNT-002]
Test-type: Integration
- **WHEN** the base has `.cliewen-openspec/` and the candidate moved it to `.automa/` and holds an accepted change, and when a second candidate also edits a guide after acceptance
- **THEN** the first check passes and the second fails for the guide

### Requirement: Continue acceptance ID coordination under the new name
Acceptance ID coordination SHALL use the Git branch `automa/ac-allocator`, and the lock folder inside `.git` SHALL be `automa-ac`. When the remote has no `automa/ac-allocator` but has `cliewen/ac-allocator`, coordination SHALL start from the old branch's latest commit, so numbering continues.

#### Scenario: Coordination after the rename [IDNT-003]
Test-type: Integration
- **WHEN** a remote holds only `cliewen/ac-allocator` with allocated IDs, and an upgraded clone allocates the next ID
- **THEN** the new ID follows the old high-water mark, and the remote then holds `automa/ac-allocator`
