---
type: decision
category: product
status: accepted
---
# Select focused context by default

Accepted by an Automa maintainer on December 20, 2026 ("Jeg gør alt det du foreslåt"; on Decision 071: "Enig omkring 071. Brugeren skal spørges.").

## Context

Correct specs alone may not show an agent the decision, constraint or lesson that applies to its task, and reading everything fills its context with what does not. OpenSpec already gives inventories of specs and instructions. Two earlier records made focused selection optional and then turned it on by default.

## Considered options

- **Read everything relevant-looking.** Unrelated context crowds out what matters.
- **A retrieval command or document graph in Automa.** More machinery, and a second index beside the project's own.
- **Guidance that starts from the change engine's own inventories and the project's own indexes, on by default.** Chosen.

## Decision

**Guided by default.** `contextSelection.mode` is `guided` for a new installation and when the setting is missing; an explicit `off` is kept. `update` does not write the default into an existing configuration, so a project that omitted the setting gets guided selection when it adopts the new release.

**Start from what the change engine provides.** An agent reads the change engine's inventories and focused overviews before full specs. It then selects further project knowledge by task, scope and status, using the project's existing indexes, filenames, folder roles, headings and frontmatter, and the host's own tools. Documents without frontmatter and custom folder layouts work; selection creates no metadata requirement.

**Current authority wins.** Selection keeps the reading the change engine requires and the index-first rule for learnings ([Decision 071: Optional skills and learnings above a fixed baseline](071-optional-skills-and-learnings-above-a-fixed-baseline.md)). A turned-off or retired lesson is not read in ordinary work, even inside a selected folder. A conflict that matters, or missing information, is said out loud.

**The project can narrow it.** `contextSelection.roots` and `exclude` are relative to the project, and `maxFiles`, 8 by default, is an advisory budget for extra records.

**No extra ceremony.** Selection adds no command, schema, document graph or required artifact. A routine task adds no report and no approval step; a useful handoff stays short.

## Consequences

- Selection is guidance. Its budget is not counted and its exclusions are not enforced; whether an agent selects well needs observation, and one observed attempt was only partly successful.
- Planning and document maintenance keep their own switches.

## Related records

This record supersedes:

- [Decision 030: Make focused context selection optional and native-first](030-optional-native-first-context-selection.md)
- [Decision 031: Enable focused context selection by default](031-guided-context-selection-default.md)
