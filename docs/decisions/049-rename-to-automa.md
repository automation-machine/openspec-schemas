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

- The product is named **Automa**.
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

- The command is probably `automa`. The owner named it as likely, not as settled.

## Not yet decided

- The npm package name.
- The name of the `.cliewen-openspec/` folder that each project holds, and of the configuration inside it.
- When the rename happens, and how existing projects move.

## Consequences

- An active change names its schema in `.openspec.yaml`, and a project's `openspec/config.yaml` names its default schema. Renaming the schemas therefore needs a migration in `update`, or the old names must keep working for a while.
- Existing documents keep their file names and their history, including decision records that say Cliewen.
