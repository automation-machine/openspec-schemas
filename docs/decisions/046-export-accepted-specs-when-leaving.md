---
type: decision
category: product
status: accepted
---
# Export accepted specs when a team leaves OpenSpec

## Context

[Goal: Product knowledge outlives the tools](../goals/knowledge-outlives-the-tool.md) says a team can still read its accepted specs after removing Cliewen and OpenSpec, even if it deletes `openspec/`. OpenSpec 2.4.1 keeps specs only at `openspec/specs/`: the path is fixed in its code and no setting changes it. A link or junction from `openspec/specs/` to another directory would not be tracked reliably by Git on Windows.

## Decision

Cliewen provides `cliewen-openspec specs export`, a one-way copy of each accepted spec to the project's documentation, under `<docsRoot>/specs/`. `uninstall` runs it first, so leaving Cliewen keeps the specs. A guide describes leaving OpenSpec, and `check` warns when specs exist and no copy does.

The copy is made when it is needed, not after every archive. OpenSpec keeps `openspec/specs/` as the working home while the team uses it, and the copy carries a note that it is an export.

## Alternatives

- **A mirror that updates on every archive** protects a team that deletes `openspec/` without running anything. It costs an extra push per change, because the acceptance check allows only `openspec/` and decision files after acceptance, and it needs a drift check for the copy. It can be added later if teams delete the folder without exporting.
- **A setting in OpenSpec** would move the home itself. Cliewen does not control it. If OpenSpec adds one, this decision is reconsidered.

## Consequences

- A team that removes `openspec/` without running the export or `uninstall` loses its specs, apart from Git history. The guide and the `check` warning are the protection against that.
- The format of the exported files is documented, so a reader needs neither tool.
