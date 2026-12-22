# Proposal

## Why

Automa asks authors to fill in front matter that nobody uses. Its decision template has `type: decision` and `category: architecture`, and its learning template has `type: learning`. The folder already shows the type, the index of decision records groups them by subject, and the CLI never reads `category`. It reads `type` only to refuse a Combined change whose `decision.md` lacks `type: decision`.

An Automa maintainer benchmarked front matter, concluded that it is generally not worth its cost, and accepted [Decision 072: Use front matter only for facts that a reader or tool uses](../../../../docs/decisions/072-front-matter-only-for-facts-that-are-used.md). This change implements it.

## What Changes

- Automa's templates for decision records, learning notes and the decisions of Discovery and Combined changes no longer contain `type` or `category`. A new decision record starts with `status` alone.
- The guidance no longer asks for the two fields.
- `automa check` accepts a Combined `decision.md` without `type`. It still requires a valid `status` and `outcome`, and a file that has `type` still passes.
- `automa specs export` writes `exportedFrom` without `type: spec`. The next export rewrites existing copies once. The `spec-export` requirement asks only for front matter that names the source, so it does not change.
- `automa init` writes the documentation README of a new project without front matter. Today it writes `type: overview`.
- This repository's current documents lose `type` and `category`. Archived changes and the records in `docs/testing/`, `docs/releases/` and `docs/analysis/` are history and stay as written. Six documents in `docs/testing/` are still in use and are cleaned too; `design.md` lists them.

`automa docs check` does not change. A project may keep its own front matter and its own rules for it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decision-capture`: the templates and guidance for decisions use only the fields that are read, and a Combined decision needs no `type`.
- `project-learnings`: the learning note template has only the fields used to choose and verify a note.
- `installation-upgrades`: `init` writes the documentation README without front matter.

## Impact

- **Users:** existing documents keep working without migration. `update` installs the new templates. A project with a `metadataRules` entry that requires `type` or `category` gets findings on new records, and a failing check under `enforce`, until it changes the rule. The example in `docs/configuration.md` shows such a rule today, so the changelog names the fix. It also says that the first export after the upgrade rewrites every copy.
- **Code:** `src/core.ts`, `src/spec-export.ts`, the templates and instructions under `schemas/`, four trial scripts that check `type`, and tests.
- **Documentation:** `docs/guide/existing-projects.md`, `docs/configuration.md`, Decision 066 and `CHANGELOG.md`, plus the front matter of current documents. No path or title changes. The examples in two other guides change with the next release, as `design.md` explains.
- **Riskiest assumption:** that nothing outside this repository reads `type`. Automa cannot see that. Existing files keep the field, so only new files could surprise such a tool.
