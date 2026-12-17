# spec-export Specification

## Purpose

Keep accepted specs readable without OpenSpec: export them to the project documentation on demand and before uninstall, and warn while no export exists.

## Requirements

### Requirement: Export accepted specs to the documentation
`cliewen-openspec specs export` SHALL copy each `openspec/specs/<capability>/spec.md` to `<docsRoot>/specs/<capability>/spec.md`. Each copy SHALL start with frontmatter that names its source and a note that it is an export, and SHALL keep the spec text, with relative links rewritten to resolve from the new place. The command SHALL read and write files only, support `--dry-run` and `--json`, and write all copies in one recoverable transaction.

#### Scenario: First export [SPEX-001]
Test-type: Integration
- **WHEN** a project with two specs, one in a nested capability and one with a relative link to `docs/`, runs `specs export`
- **THEN** both copies exist under `<docsRoot>/specs/` with the source frontmatter and the note, the link resolves from the copy, and `docs check` reports no broken link

#### Scenario: Export after OpenSpec is removed [SPEX-002]
Test-type: Integration
- **WHEN** `specs export` runs with no OpenSpec installed and no network
- **THEN** it writes the copies

#### Scenario: Preview [SPEX-003]
Test-type: Integration
- **WHEN** `specs export --dry-run --json` runs
- **THEN** it lists the files it would write and delete, and no file changes

### Requirement: Keep exports in step with the specs
A new export SHALL replace earlier copies, delete copies whose spec no longer exists, and leave unchanged copies alone. A file in `<docsRoot>/specs/` that an export did not write SHALL stop the export with no file changed.

#### Scenario: Export again [SPEX-004]
Test-type: Integration
- **WHEN** one spec changes, one is removed, and `specs export` runs again, and then a third time
- **THEN** the second run replaces the changed copy and deletes the removed one, and the third run writes nothing

#### Scenario: A file the export did not write [SPEX-005]
Test-type: Integration
- **WHEN** `<docsRoot>/specs/` holds a file without the export frontmatter at a path the export would write
- **THEN** the export fails, names the file, and changes nothing

### Requirement: Keep the specs when uninstalling
`uninstall` SHALL include the export in the same transaction that removes resources, so both happen or neither does, and its preview SHALL list the copies.

#### Scenario: Uninstall exports first [SPEX-006]
Test-type: Integration
- **WHEN** `uninstall --dry-run --json` and then `uninstall --json` run in a project with specs
- **THEN** the preview lists the copies among its writes, and after the run the copies exist and the installed resources are gone

#### Scenario: Export conflict stops uninstall [SPEX-007]
Test-type: Integration
- **WHEN** the export would overwrite a file it did not write
- **THEN** uninstall fails with the export's message and no file changes

### Requirement: Warn when specs have no export
`check` SHALL report the warning `specs-not-exported` when `openspec/specs/` holds at least one spec and `<docsRoot>/specs/` holds no export. The warning SHALL not fail the check.

#### Scenario: Specs without an export [SPEX-008]
Test-type: Integration
- **WHEN** `check` runs in a project with specs before and after `specs export`, and in a project without specs
- **THEN** only the first run reports `specs-not-exported`, as a warning, and every run keeps the same `ok` value
