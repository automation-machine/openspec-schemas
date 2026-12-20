---
type: decision
category: product
status: superseded
---
# Keep the vision and goals in known places

Superseded on December 20, 2026 by [Decision 066: Keep durable documentation in known places](066-keep-durable-documentation-in-known-places.md).

## Context

[Decision 025: Explain intent and journeys without duplicating specs](025-product-intent-and-user-journeys.md) tells agents to reuse existing product context, but it named no place to look. An agent that has to judge whether work fits the product either asks the owner or guesses from the code. Milestone 4a of [the change engine plan](../plans/change-engine.md) gives the direction a known home before plans and the inbox build on it.

## Decision

A project may keep its vision in `vision.md` and its goals in `goals/<slug>.md` under `docsRoot`. Both stay optional, and installation creates neither.

- A vision says what the product is, whom it serves, the problem it solves, what is in and out of scope, and constraints on direction.
- A goal says who wants it, why, and what success looks like. Goal files have slug names without numbers or status and hold agreed direction only.
- Agents read both before proposing or scoping work. When a request conflicts with them, the agent says so and the judge decides.
- Specs and goals are not linked. A goal is direction for the whole product; a map from goals to specs would need upkeep with every new capability. A proposal may name the goal it serves in plain text.
- A vision or goal that an agent drafts starts with a note naming its sources. Only the owner's confirmation removes it.

Amended on December 13, 2026 by [the change that lets the owner own the vision and goals](../../openspec/changes/archive/2026-12-13-let-the-owner-own-vision-and-goals/proposal.md): the owner states the vision and goals, and an agent asks and proposes wording instead of drafting them from existing sources. A goal is an overall goal for the product, project or repository, never a feature, plan item or process step. The vision and goals change rarely; when work keeps pointing beyond them, the agent points out the shift, proposes a change and asks the owner.

The rest of Decision 025 stands: reuse existing context before creating documents, keep unknown intent unknown, and add no ceremony to routine work.

## Status and consequences

The owner chose these options on December 12, 2026 and approved the plan on December 13, 2026, in [the change that adds vision and goals](../../openspec/changes/archive/2026-12-13-add-vision-and-goals/decision.md). That change also found that OpenSpec 2.1.1 ignores a `## Purpose` section in a delta for an existing spec, so goal links in specs were not an option either way.

This amends Decision 025. Nothing checks the vision or goals beyond the existing documentation check, and nothing detects a goal that no longer matches the work.

## Amendment: adoption and links to goals (December 20, 2026)

[Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md) amends this record. When Automa is adopted in an existing project, it reports a missing vision, goals and decision records and drafts them for the owner to confirm, so they are no longer left uncreated. A change may link to the goal it serves. The owner still states the vision and goals.
