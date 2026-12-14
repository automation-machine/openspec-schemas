# operations-guidance Specification

## Purpose

Make OpenSpec's own archive skill reach Cliewen's acceptance step. OpenSpec reads only the project's `operations.archive.guidance` for archive, so `init` and `update` add one entry that starts with "Cliewen:" and `uninstall` removes it, leaving the rest of `openspec/config.yaml` as written.

## Requirements

### Requirement: Write Cliewen's archive guidance into the project's operations
`init` and `update` SHALL write one entry under `operations.archive.guidance` in `openspec/config.yaml`. The entry SHALL start with "Cliewen:", apply to changes that use a Cliewen schema, and tell the agent to archive only a result the judge accepted and to apply the closure guidance after the archive.

#### Scenario: Install writes the entry beside the project's own [OPSG-001]
Test-type: Integration
- **WHEN** `init` runs in a project whose `operations.archive.guidance` already lists its own entry, and again in a project without an `operations` key
- **THEN** the first file keeps its own entry and gains one entry that starts with "Cliewen:", and the second file gains the whole structure, and comments in both survive

#### Scenario: A file that cannot be edited safely is refused [OPSG-002]
Test-type: Integration
- **WHEN** `init` or `update` runs and `operations` or `operations.archive.guidance` is not the expected shape
- **THEN** the command fails with a message naming the key and writes nothing

### Requirement: Leave the rest of the config as written
Every other character of `openspec/config.yaml` SHALL stay as written, including comments and flow-style lists. A config that selects an external store with `store:` SHALL stay unchanged, because OpenSpec reads operations from the store.

#### Scenario: A config that selects a store stays unchanged [OPSG-006]
Test-type: Integration
- **WHEN** `init` or `update` runs in a project whose `openspec/config.yaml` has a `store:` key, and in one without it
- **THEN** the first file stays byte for byte as written and the second gains the entry, with flow-style lists and comments elsewhere in the file unchanged

### Requirement: Keep the entry current
`update` SHALL replace a "Cliewen:" entry whose text differs from the installed text, add a missing one, and report no write when it is current.

#### Scenario: Update replaces only Cliewen's entry [OPSG-003]
Test-type: Integration
- **WHEN** `update` runs with an older "Cliewen:" entry and a project entry in the list, and then runs again
- **THEN** the first run replaces the older entry in place and leaves the project entry unchanged, and the second run reports no write to `openspec/config.yaml`

### Requirement: Remove only Cliewen's entry
`uninstall` SHALL remove entries that start with "Cliewen:", and `guidance`, `archive` and `operations` when they become empty, and SHALL keep every other entry.

#### Scenario: Uninstall leaves the project's guidance [OPSG-004]
Test-type: Integration
- **WHEN** `uninstall` runs in a project with a project entry and a Cliewen entry, and in a project with only the Cliewen entry
- **THEN** the first keeps the project entry and loses the Cliewen entry, and the second no longer has an `operations` key

### Requirement: Say what the agent must do at archive
The entry SHALL name the accepted result as the condition for archiving, say to request acceptance and stop otherwise, and point to `.cliewen-openspec/closure.md` for the acceptance steps and for the work after the archive, including integration.

#### Scenario: The installed text carries the archive rules [OPSG-005]
Test-type: Unit
- **WHEN** an agent reads the installed entry and `.cliewen-openspec/closure.md`
- **THEN** the entry names accepted results, stopping, the closure file and the Cliewen schemas, and `closure.md` holds the acceptance request steps and the integration setting
