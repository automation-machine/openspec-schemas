# Proposal

## Why

Cliewen still accepts OpenSpec 1.15.0, but everything built since OpenSpec 2 targets version 2, and nothing observed on 1.x covers it. [Decision 048: Require OpenSpec 2 or newer](../../../../docs/decisions/048-require-openspec-2.md) raises the minimum to 2.0.0.

OpenSpec keeps accepted specs only in `openspec/specs/`. A team that removes OpenSpec and deletes `openspec/` loses its specs, apart from Git history. [Decision 046: Export accepted specs when a team leaves OpenSpec](../../../../docs/decisions/046-export-accepted-specs-when-leaving.md) adds a one-way export to the project's documentation, run by `uninstall`, so product knowledge outlives the tools.

## What Changes

- `init` and `update` require OpenSpec 2.0.0 or newer. A project on OpenSpec 1.x gets an error that names the detected version and tells it to upgrade OpenSpec first. Published Cliewen versions keep their own minimums.
- The tests stop installing OpenSpec 1.15.0 and 1.17.0. Packed tests use the minimum, 2.0.0, and the rest use the development dependency, 2.4.1.
- New command `cliewen-openspec specs export [--dry-run] [--json]` copies each `openspec/specs/<capability>/spec.md` to `<docsRoot>/specs/<capability>/spec.md`:
  - each copy starts with frontmatter that names its source and a note that it is an export;
  - relative links are rewritten so they still resolve from the new place;
  - a new run replaces earlier copies and removes copies whose spec is gone;
  - a file in the target that the export did not write stops the export, and nothing changes;
  - the command reads files only, so it works after OpenSpec is removed.
- `uninstall` runs the export first, in the same transaction, and its preview lists the copies.
- `check` warns `specs-not-exported` when `openspec/specs/` holds specs and `<docsRoot>/specs/` has no export.
- A new guide page explains how to leave OpenSpec. The minimum version changes in the documentation.

## Capabilities

### New Capabilities

- `spec-export`: the export command, its run by `uninstall`, and the `check` warning.

### Modified Capabilities

- `installation-upgrades`: the OpenSpec minimum becomes 2.0.0.

## Impact

- `src/release.ts`, `src/core.ts`, a new `src/spec-export.ts`, `src/cli.ts`, tests, `scripts/prepare-*-trial.mjs`, the guides, `docs/configuration.md`, `README.md` and `CHANGELOG.md`.
- Projects on OpenSpec 1.x must upgrade OpenSpec before they upgrade Cliewen.
- Projects that have never exported see a new warning from `check`.
