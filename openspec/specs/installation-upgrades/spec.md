# installation-upgrades Specification

## Purpose
Let existing OpenSpec projects adopt and upgrade Automa with explicit compatibility checks, reviewable resource changes, and preservation of project-owned work.

## Requirements

### Requirement: Identify the OpenSpec installation being checked
The operation SHALL prefer an OpenSpec npm installation resolvable from the adopting project and otherwise use its PATH installation, including a standalone executable. It SHALL report the selected source and validate that installation's public version output without downloading or upgrading tools. An incompatible selected local installation SHALL fail rather than silently fall back to another version.

#### Scenario: Local and PATH versions differ
- **WHEN** a project-local OpenSpec is available alongside a different PATH version
- **THEN** the local version is checked and reported, even when only the PATH version meets the minimum

#### Scenario: Standalone installation
- **WHEN** no project-local OpenSpec npm package is available and PATH provides a compatible standalone CLI
- **THEN** its public version output can satisfy compatibility without requiring a local npm installation

### Requirement: Preview the intended resource operation
Init and update previews SHALL identify installed and target Automa versions, checked tool versions, and paths to create, replace, or delete. Existing documented JSON fields and exit-code conventions SHALL remain usable. A preview SHALL be read-only and apply SHALL revalidate current inputs rather than treating an earlier preview as authorization to overwrite new edits.

#### Scenario: Preview followed by unchanged apply
- **WHEN** a supported project previews and then applies with unchanged relevant inputs
- **THEN** the changed resource paths match the preview
- **AND** a repeated completed operation has no pending resource changes

#### Scenario: Local edit after preview
- **WHEN** a conflicting local resource edit is made after preview
- **THEN** apply rejects the conflict before changing resources or publishing ownership

### Requirement: Adopt without replacing project authority
Init SHALL require an initialized OpenSpec project and preserve existing authored documents, configuration, specs, changes, acceptance identities, and agent integrations. It SHALL reject unowned destination collisions, including identical content. Existing OpenSpec defaults SHALL change only through explicit default selection. An older supported Automa installation SHALL be directed to update.

#### Scenario: Existing project adopts Automa
- **WHEN** an initialized OpenSpec project has authored records but no Automa ownership manifest
- **THEN** init installs only the agreed generated resources and missing initialization files
- **AND** existing project-owned content and its paths remain unchanged

#### Scenario: Existing generated-looking file is unowned
- **WHEN** an installation destination already exists without recorded Automa ownership
- **THEN** init or update rejects the collision without silently adopting it

### Requirement: Upgrade only supported installation versions
The target release SHALL declare its supported source versions and manifest representation. Update SHALL support published 0.1.0, published 0.2.0, and same-release resource refresh, preserving existing ownership checks. Unsupported, malformed, prerelease, or newer installation manifests SHALL fail with guidance and no automatic migration or downgrade. Check and uninstall SHALL interpret manifests supported by the target release consistently with that ownership policy.

#### Scenario: Upgrade from a supported published version
- **WHEN** a valid published 0.1.0 or 0.2.0 installation is updated to the candidate release
- **THEN** unchanged owned resources are refreshed, new resources are added, and unchanged retired resources are removed
- **AND** authored content, configuration bytes, active and archived changes, reserved acceptance IDs, and allocation continuity are preserved

#### Scenario: Unsupported source or downgrade
- **WHEN** an installation has an unsupported source version or is newer than the running target package
- **THEN** update rejects it and explains the supported route without applying upgrade changes or relabeling its manifest
- **AND** any preceding transaction recovery is reported separately from the rejected upgrade

### Requirement: Preserve recoverable ownership during upgrades
Update SHALL preflight path safety and ownership conflicts and publish the new manifest only after resource changes. It SHALL preserve existing rollback and interrupted-transaction recovery behavior. Dry runs SHALL refuse pending recovery without performing it; compatibility failures SHALL leave recovery untouched. Recovery restores the prior transaction state and does not establish a successful upgrade.

#### Scenario: Conflicting owned or retired resource
- **WHEN** a resource differs from its recorded ownership hash and the accepted target content, or a retired owned resource has local edits
- **THEN** the update is blocked without silently overwriting or deleting it

#### Scenario: Interrupted or failed application
- **WHEN** applying an otherwise compatible upgrade fails or encounters a valid pending journal
- **THEN** rollback or recovery restores original files, deletions, and manifest under the existing transaction contract
- **AND** a preview performs no recovery writes and reports the required action

### Requirement: Explain the upgrade boundary and verification
Documentation SHALL distinguish npm package installation, Automa resource update, and native OpenSpec integration update. It SHALL explain source-version support, tool minimums, conflict resolution, recovery, and verification of affected workflows and evidence. Resource upgrade SHALL NOT rewrite product artifacts or claim that preserved evidence proves compatibility with the new package.

#### Scenario: Package installed before resource update
- **WHEN** a developer installs a newer Automa npm package into an existing project
- **THEN** the guide explains how to preview and apply the resource update and review its Git diff
- **AND** it states that npm installation has already changed dependencies and is outside resource-preview rollback

#### Scenario: Recheck after upgrade
- **WHEN** resources have been updated
- **THEN** instructions identify relevant native schema validation and project checks and explain when fresh evidence is needed
- **AND** no OpenSpec integration update, artifact rewrite, or publication is claimed unless separately performed

### Requirement: Keep repository-local installation authority explicit
Init and update SHALL support repository-local OpenSpec 2 projects. Before recovery or writes, they SHALL reject standalone stores and declared external stores lacking both local specs and changes, explaining the cross-repository identity and evidence limitation. A pointer alongside both local directories SHALL retain local authority. Invalid project configuration SHALL fail before mutation.

#### Scenario: External planning authority
- **WHEN** init or update runs in a standalone store or a project declaring a store without both local specs and changes
- **THEN** it fails with an actionable explanation and preserves all files, including a pending recovery journal

#### Scenario: Local authority alongside a pointer
- **WHEN** both local specs and changes exist alongside a store pointer
- **THEN** init and update retain the local authority and preserve the pointer and native integrations

### Requirement: Preserve native OpenSpec 2 integrations
Automa installation, refresh, and removal SHALL preserve native canonical skills and tool links or fallback copies.

#### Scenario: Native skills on OpenSpec 2
- **WHEN** Automa is installed, refreshed, or removed in a repository-local OpenSpec 2 project
- **THEN** native canonical skills and available tool links or fallback copies retain their content and identity

### Requirement: Require OpenSpec 2 before installation changes
Every init and update invocation SHALL check the running Node version and selected OpenSpec CLI against the target Automa release's declared minimums before project-file mutation, including automatic journal recovery. Previews SHALL perform the same checks without writing files. This delivery SHALL require Node 22.12.0+ and OpenSpec 2.0.0+; published releases SHALL retain their own declared minimums.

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

### Requirement: Move a Cliewen installation to Automa
`update` SHALL move a project installed by `cliewen-openspec` to Automa in one recoverable transaction: files from `.cliewen-openspec/` to `.automa/`, installed `cliewen-*` schemas to `automa-*`, the schema names in `openspec/config.yaml` and in each active change's `.openspec.yaml`, and an evidence report path inside `.cliewen-openspec/` in the moved `config.yaml`. Its preview SHALL list each write and delete. Archived changes and authored files SHALL stay unchanged.

#### Scenario: A published installation moves [INST-007]
Test-type: Integration
- **WHEN** a project installed by published `cliewen-openspec`, with active Delivery, Discovery and Combined changes and Cliewen as default schema, runs `automa update --dry-run` and then `automa update`
- **THEN** the preview lists the moves and changes nothing, and after the update `.automa/` holds the configuration, registry and decision files, the configuration names `.automa/evidence.json` as its report, `.cliewen-openspec/` is gone, the active changes and the default use `automa-*`, `openspec schema validate` passes for each, and archived changes and authored files are unchanged

#### Scenario: Both folders exist [INST-008]
Test-type: Integration
- **WHEN** a project holds both `.cliewen-openspec/` and `.automa/`
- **THEN** `update` fails, names both folders, and changes nothing

#### Scenario: An old schema file has local edits [INST-009]
Test-type: Integration
- **WHEN** an installed `cliewen-*` schema file differs from its recorded hash
- **THEN** `update` reports the conflict and changes nothing

### Requirement: Write the documentation README without front matter
When a project has no README in its documentation root, `init` SHALL write one that starts with its title and has no front matter. An existing README SHALL stay as written.

#### Scenario: A new documentation README [INST-010]
Test-type: Integration
- **WHEN** `init` runs in a project without a documentation README, and in one whose README has `type: overview`
- **THEN** the first project gets a README that starts with `# Project documentation`, and the second project's README is unchanged
