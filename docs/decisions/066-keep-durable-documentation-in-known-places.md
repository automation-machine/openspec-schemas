---
type: decision
category: architecture
status: accepted
---
# Keep durable documentation in known places

Accepted by an Automa maintainer on December 20, 2026 ("ja, jeg accepterer").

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
| Decision records | `decisions/`; in a new project numbered with at least three digits | Whoever makes the choice; a judge accepts it |
| Architecture, design, guides, testing records, learnings, plans | Their own folders, created only when useful | The actor doing the work |

Accepted specs are the exception: they stay with the change engine, in `openspec/specs/` today, and are copied to `docsRoot` only when a project leaves it ([Decision 046: Export accepted specs when a team leaves OpenSpec](046-export-accepted-specs-when-leaving.md)).

**The owner states the vision and goals.** A vision and goals are optional: a project works without them. An agent asks the owner and proposes wording, and never derives them from the code or other existing sources. A draft by an agent starts with a note that says what the wording is based on, such as the owner's own statements, and only the owner's confirmation removes it. A goal is an outcome for the product, never a feature, a plan item or a process step. Unknown intent stays unknown. Only the owner changes the vision and goals: when work keeps pointing beyond them, the agent points out the shift, proposes a change and asks the owner.

**A decision record holds a choice of the project.** Its status is `proposed`, `accepted`, `rejected` or `superseded`, and `inferred` for a decision an agent derived from the existing system, with its evidence named ([Decision 050: Record product decisions as decision records](050-record-product-decisions.md)). The judge of the decision accepts it. A superseded record keeps its reasoning and links to its replacement, and the replacement links back.

**Intent is read before work is proposed.** Agents read the vision and goals before proposing or scoping work. When a request conflicts with them, the agent says so and the judge decides. A new wish may fit the product and still not belong in the current change; the agent keeps the two apart, puts a deferred wish in the project's plan or inbox, and does not rewrite a goal to justify work that drifted. A change may name the goal it serves. What the owner wants, what was delivered and what was observed in use are kept apart: an archive, a test result or a journey diagram is no claim that users succeeded.

**Existing documents keep their addresses.** Automa never renames, moves or renumbers an existing document to normalize it. It reads a project's naming and numbering rules before it creates a record, uses an existing ledger or allocation tool where there is one, and does not reinterpret a project's own statuses.

**In an existing project, Automa says what is missing.** Planned: adoption reports a missing vision, goals and decision records. For the vision and goals it asks the owner and proposes wording. For choices that the existing system already shows, it writes `inferred` decision records for a judge to confirm. Today installation creates none of them. The glossary's "Automa compliant" describes a project that has them; a project may still choose to work without a vision and goals.

**Every fact has one home.** A document links to where a fact lives and does not copy it. Documents are created when they are useful, not for every task, and each change updates the documents it affects. A document carries front matter only for facts that a reader or tool uses, such as the status of a decision ([Decision 072: Use front matter only for facts that a reader or tool uses](072-front-matter-only-for-facts-that-are-used.md)). Behavior and acceptance IDs stay in the specs and are not repeated in other documents. A facility that is turned off adds no work, and turning it off deletes nothing the project wrote.

## Consequences

- A project can replace the change engine, or remove Automa, and still explain why a behavior was accepted.
- Specs and goals are not mapped to each other. A change can name its goal; nothing checks that a change serves one.
- The adoption flow is drawn in milestone 6.1 of [the change engine plan](../plans/change-engine.md); the rule on existing projects is checked again then.
- Structure is checked only as far as `automa docs check` goes: links, optional frontmatter and Mermaid syntax ([Decision 033: Check documentation with independent advisory defaults](033-read-only-documentation-checks.md)).

## Related records

This record supersedes:

- [Decision 006: Preserve existing project authorities and document addresses](006-preserve-existing-project-authorities-and-paths.md)
- [Decision 007: Keep durable knowledge in lightweight Markdown records](007-durable-documents-and-general-decision-records.md). Its "human agreement is required for acceptance" becomes the judge of the decision. Its diagram rule stays in Decision 011 until that is rewritten.
- [Decision 025: Explain intent and journeys without duplicating specs](025-product-intent-and-user-journeys.md). A journey across capabilities may be described when it helps a consequential decision: the starting need, the steps, how failure is recovered, the intended outcome and links to the specs. It stays optional.
- [Decision 044: Keep the vision and goals in known places](044-vision-and-goals-in-known-places.md), with its amendments of December 13 and December 20, 2026. The December 20 amendment said adoption drafts a missing vision, goals and decision records for the owner to confirm. This record narrows that: for the vision and goals the agent asks the owner and proposes wording, and decision records that adoption infers are confirmed by a judge.
