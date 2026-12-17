# Spec Delta

## ADDED Requirements

### Requirement: Require OpenSpec 2 before installation changes
Every init and update invocation SHALL check the running Node version and selected OpenSpec CLI against the target Cliewen release's declared minimums before project-file mutation, including automatic journal recovery. Previews SHALL perform the same checks without writing files. This delivery SHALL require Node 22.12.0+ and OpenSpec 2.0.0+; published releases SHALL retain their own declared minimums.

#### Scenario: Exact minimums [INST-001]
Test-type: Integration
- **WHEN** init or update runs on stable Node 22.12.0 with a selected OpenSpec that reports 2.0.0
- **THEN** the operation proceeds to ownership and change planning and identifies the checked versions

#### Scenario: OpenSpec 1.x [INST-002]
Test-type: Integration
- **WHEN** init or update runs with a selected OpenSpec that reports 1.17.0
- **THEN** it fails with the detected version, the 2.0.0 minimum and the advice to upgrade OpenSpec first, and no project files change

#### Scenario: Missing, unsupported, or unidentifiable tools [INST-003]
Test-type: Integration
- **WHEN** a required tool is absent, reports an unsupported prerelease, or cannot report a valid version within a bounded time
- **THEN** the operation fails with detected values where available, required minimums, and an actionable remedy
- **AND** no project files, including a pending recovery journal, are changed

#### Scenario: Tool changes after an earlier successful check [INST-004]
Test-type: Integration
- **WHEN** init or update runs after the available tool versions have changed
- **THEN** current versions are checked again without reusing a persistent success cache

#### Scenario: Older runtime with pending recovery [INST-005]
Test-type: Integration
- **WHEN** init or update runs on Node 20 or stable Node 22.11 with a pending recovery journal
- **THEN** it explains the Node 22.12.0+ requirement and leaves all project files and the journal unchanged

#### Scenario: Upgrading a published installation on OpenSpec 2 [INST-006]
Test-type: Integration
- **WHEN** a project installed by published 0.1.0, 0.2.0 or 0.3.0 runs `update` with OpenSpec 2.0.0
- **THEN** the update succeeds and keeps project configuration and authored files

## REMOVED Requirements

### Requirement: Check release compatibility before installation changes
**Reason**: The OpenSpec minimum moves from 1.15.0 to 2.0.0 ([Decision 048: Require OpenSpec 2 or newer](../../../../../../docs/decisions/048-require-openspec-2.md)). The requirement returns as "Require OpenSpec 2 before installation changes", with acceptance IDs on each scenario.
**Migration**: A project on OpenSpec 1.x upgrades OpenSpec before it upgrades Cliewen.
