---
type: decision
category: architecture
status: proposed
---
# Keep durable documentation in known places

<!-- Proposed by the agent in batch 1 of the rewrite of the decision records for Automa. An Automa maintainer accepts or changes it. -->

## Context

When the reasons for a change disappear with a conversation, the next contributor has to guess which behavior was intended. The vision asks that a project's [durable documentation](../glossary.md#projects-and-documentation) stays where the project keeps it, and does not change when the change engine is replaced. Four earlier records said where documents live, how existing ones are treated, and how intent is used. One required a person's agreement where the vision speaks of a judge, and one left the vision and goals uncreated in an existing project.

## Considered options

- **Keep product knowledge inside the change engine's folders.** It would move or be lost when the engine is replaced.
- **Let each agent decide where to write.** Nobody, person or agent, would know where to look.
- **Fixed places under one documentation folder that the project chooses.** Chosen.

## Decision

**One documentation folder.** Durable documentation lives under `docsRoot`, which is `docs/` by default and can be set as a whole.

| What | Where | Who states it |
|---|---|---|
| Vision | `vision.md` | The owner |
| Goals | `goals/<slug>.md`, without numbers or status | The owner |
| Decision records | `decisions/`, numbered with at least three digits | Whoever makes the choice; a judge accepts it |
| Architecture, design, guides, testing records, learnings, plans | Their own folders, created only when useful | The actor doing the work |

Accepted specs are the exception: they stay with the change engine, in `openspec/specs/` today, and are copied to `docsRoot` only when a project leaves it ([Decision 046: Export accepted specs when a team leaves OpenSpec](046-export-accepted-specs-when-leaving.md)).

**The owner states the vision and goals.** An agent asks and proposes wording, and never derives them from the code. A draft by an agent starts with a note, and only the owner's confirmation removes it. A goal is an outcome for the product, never a feature or a plan item. Unknown intent stays unknown.

**A decision record holds a choice of the project.** Its status is `proposed`, `accepted`, `rejected` or `superseded`. The judge of the decision accepts it. A superseded record keeps its reasoning and links to its replacement, and the replacement links back.

**Intent is read before work is proposed.** Agents read the vision and goals before proposing or scoping work. When a request conflicts with them, the agent says so and the judge decides. A new wish may fit the product and still not belong in the current change; the agent keeps the two apart and does not rewrite a goal to justify work that drifted. A change may name the goal it serves.

**Existing documents keep their addresses.** Automa never renames, moves or renumbers an existing document to normalize it. It reads a project's naming and numbering rules before it creates a record, uses an existing ledger or allocation tool where there is one, and does not reinterpret a project's own statuses.

**In an existing project, Automa says what is missing.** Adoption reports a missing vision, goals and decision records, and drafts them for the owner to confirm. Planned; today installation creates none of them.

**Every fact has one home.** A document links to where a fact lives and does not copy it. Documents are created when they are useful, not for every task, and each change updates the documents it affects. New durable Markdown carries frontmatter that says what type it is; existing documents adopt it gradually.

## Consequences

- A project can replace the change engine, or remove Automa, and still explain why a behavior was accepted.
- Specs and goals are not mapped to each other. A change can name its goal; nothing checks that a change serves one.
- The adoption flow is drawn in milestone 6.1 of [the change engine plan](../plans/change-engine.md); the last rule here is checked again then.
- Structure is checked only as far as `automa docs check` goes: links, optional frontmatter and Mermaid syntax ([Decision 033: Check documentation with independent advisory defaults](033-read-only-documentation-checks.md)).

## Related records

When accepted, this record supersedes:

- [Decision 006: Preserve existing project authorities and document addresses](006-preserve-existing-project-authorities-and-paths.md)
- [Decision 007: Keep durable knowledge in lightweight Markdown records](007-durable-documents-and-general-decision-records.md). Its "human agreement is required for acceptance" becomes the judge of the decision. Its diagram rule stays in Decision 011 until that is rewritten.
- [Decision 025: Explain intent and journeys without duplicating specs](025-product-intent-and-user-journeys.md). Describing a journey across capabilities stays optional, as there.
- [Decision 044: Keep the vision and goals in known places](044-vision-and-goals-in-known-places.md), with its amendments of December 13 and December 20, 2026.
