# Proposal

## Why

The product is renamed from Cliewen to Automa ([Decision 049: Rename Cliewen to Automa](../../../docs/decisions/049-rename-to-automa.md)). The owner moved the rename ahead of the remaining feature work, so new work uses the final names and projects moved later change their folder only once. The repository already moved to `automation-machine/openspec-schemas` on December 17, 2026.

## What Changes

- The npm package becomes `@automation-machine/automa` 0.9.0, and its command `automa`. The schemas become `automa-delivery`, `automa-discovery` and `automa-all`, built on the internal `automa-base`, and the project folder `.automa/`.
- `automa update` moves a project installed by `cliewen-openspec` in one recoverable transaction, and its preview lists every step:
  - `.cliewen-openspec/` becomes `.automa/`, keeping configuration, the acceptance ID registry, decision requests, review records and other project files;
  - the installed `cliewen-*` schemas are replaced by `automa-*`;
  - active changes and the default in `openspec/config.yaml` name the new schemas;
  - the archive guidance entry that starts with "Cliewen:" starts with "Automa:".
  Archived changes keep their history unchanged.
- `decision check` accepts a candidate that moved the folder, reading the base from `.cliewen-openspec/` and the candidate from `.automa/`.
- Names that other clones of a project share stay as they are: the Git branch `cliewen/ac-allocator` used for acceptance ID coordination, and the lock folder `cliewen-ac` inside `.git`.
- The CLI, schema instructions, guides, README, configuration reference and `AGENTS.md` say Automa and use the new addresses. The permanent specs use the new names. Decision records, test reports, release notes and archived changes keep their history.
- The guide site moves to `automation-machine.dev`, built by `automation-machine/automation-machine.github.io`; `cliewen-openspec.github.io` redirects to it.
- `CHANGELOG.md` explains the move for adopting projects.

## Capabilities

### New Capabilities

- `product-identity`: the package, command, folder and schema names, and the names that stay.

### Modified Capabilities

- `installation-upgrades`: `update` moves a Cliewen installation to Automa.

## Impact

- Nearly every source, schema, test and guide file changes its names. Behavior is otherwise unchanged.
- Projects upgrade with `npm install --save-dev @automation-machine/automa`, then `npx automa update`. The old package stays installable and is deprecated at release.
- This repository moves its own `.cliewen-openspec/` folder with the new `update` as part of the change.
