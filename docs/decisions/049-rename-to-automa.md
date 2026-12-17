---
type: decision
category: product
status: accepted
---
# Rename Cliewen to Automa

## Context

The product is called Cliewen in its documentation, while its package, command, repository and GitHub organization are `cliewen-openspec`. Its schemas are `cliewen-delivery`, `cliewen-discovery` and `cliewen-all`, built on the internal shared foundation `cliewen-base` ([Decision 002: Distinguish the shared base from selectable workflows](002-base-and-workflow-names.md)). The earlier Go tool is also called Cliewen, and `cliewen.dev` belongs to it. [The change engine plan](../plans/change-engine.md) left the name to its last milestone.

## Decision

The owner decided on December 16, 2026:

- The product is named **Automa**, short for *Automation Machine*: AutoMa. The owner chose it because the full name shortens to the product's name, and the same words name the GitHub organization `automation-machine` and the site `automation-machine.dev`.
- Its repository is `https://github.com/automation-machine/openspec-schemas`.
- Its GitHub Pages site is served from `automation-machine.dev`, which the owner has bought.
- `cliewen.dev` will later point to `https://github.com/automation-machine/openspec-schemas`.
- The schemas are renamed:

| Today | Future |
|---|---|
| `cliewen-discovery` | `automa-discovery` |
| `cliewen-delivery` | `automa-delivery` |
| `cliewen-all` | `automa-all` |
| `cliewen-base` (internal) | `automa-base` (internal) |

- The command is `automa`, and the folder each project holds, today `.cliewen-openspec/`, becomes `.automa/`. The owner settled both on December 16, 2026; a web search found no other tool that uses a `.automa/` folder.

## Package name and timing

The owner decided on December 17, 2026:

- The npm package is `@automation-machine/automa`, because `automa` is taken on npm by an unrelated release tool. The command stays `automa`.
- Every package of the family is published under the npm organization `@automation-machine`, including future packages that are not part of Automa.
- The rename happens now, before the remaining feature milestones, so new work uses the final names and projects moved in the migration milestone change their folder only once.

- The repository moves by GitHub's transfer and rename, which keeps issues and history and redirects the old addresses.
- The guide site is built by an organization site repository, `automation-machine/automation-machine.github.io`, as it is today for `cliewen-openspec`, leaving room for a shared site for the whole family.
- The first release of `@automation-machine/automa` is 0.9.0, following `cliewen-openspec` 0.8.2.
- `cliewen-openspec` is deprecated on npm with a message that points to the new package; no version is removed.

How existing projects move is designed in the rename change.

## Consequences

- An active change names its schema in `.openspec.yaml`, and a project's `openspec/config.yaml` names its default schema. Renaming the schemas therefore needs a migration in `update`, or the old names must keep working for a while.
- Existing documents keep their file names and their history, including decision records that say Cliewen.
- Other tools also install a command named `automa`: the npm package `automa` and the Rust crate `automa-cli`. A project that installs one of them next to Automa gets two commands with the same name, and the one that wins depends on how they are installed.
