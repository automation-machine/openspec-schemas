---
status: accepted
---
# Use front matter only for facts that a reader or tool uses

Accepted by an Automa maintainer on December 22, 2026 ("Ja, den beslutning er accepteret"). The change `remove-type-and-category-front-matter` implements it.

## Context

New durable documents carried YAML front matter with a `type`, and decision records also a `category`. The folder and title nearly always say what type a document is, and the index of decision records groups them by subject. Automa's CLI reads `type` in one place, the `decision.md` of a Combined change, only to require the value `decision`. It never reads `category`. `automa init` also writes `type: overview` in the documentation README of a new project.

The maintainer benchmarked front matter in Markdown files on December 22, 2026 and concluded that it is not worth its cost in general. The results are not in this repository.

## Considered options

- **Keep `type` and `category`.** Every author maintains fields that repeat the folder and the index.
- **Remove all front matter.** The status of a decision would then have to be found in prose, and `automa check` and `automa specs export` would need another place for the values they read.
- **Keep a field only when it holds a fact that the path and title do not show, and a reader or tool uses it.** Chosen.

## Decision

Automa's templates and guidance use these fields and no others:

| Document | Fields | Used for |
|---|---|---|
| Decision record | `status` | Seeing whether the decision applies |
| Decision of a Discovery change | `status` | Seeing whether the judge agreed |
| Decision of a Combined change | `status`, `outcome` | `automa check` reads both and stops a delivery that is not accepted |
| Learning note | `status`, `scope`, `lastVerified`, `source` | Choosing the notes that apply, and checking them |
| Exported spec | `exportedFrom` | Protecting files that the export did not write |

Other documents get no front matter from Automa. Formats owned by others, such as `SKILL.md`, keep what they require.

A project's own front matter stays valid. Automa does not remove or rewrite it, and `automa docs check` still checks its syntax and the project's own rules.

## Consequences

- A project whose `documentationChecks.metadataRules` require `type` or `category` must drop that requirement or add the field to new records itself.
- Existing documents with `type` or `category` keep working and need no migration.

## Related records

- Amends [Decision 066: Keep durable documentation in known places](066-keep-durable-documentation-in-known-places.md), which said that new durable Markdown carries front matter that states its type.
- Amends [Decision 015: Keep combined investigation and delivery behind explicit agreement](015-combined-workflow-and-approval-boundaries.md), which said that a Combined decision declares `type: decision`.
- [Decision 033: Check documentation with independent advisory defaults](033-read-only-documentation-checks.md) stands: front matter is optional, and projects may set rules for it.
