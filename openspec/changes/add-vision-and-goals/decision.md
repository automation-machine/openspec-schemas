---
type: decision
status: proposed
outcome: delivery
---
# Outcome and chosen approach

## Recommendation and reasoning

Deliver a known place for a project's vision and goals, with guidance that tells agents to read them before proposing work. The owner chose option A for D1, D2, D4, D5 and D6 in the [proposal](proposal.md#decisions-for-the-owner) and option E for D3 on December 12, 2026. The [investigation](investigation.md#uncertainty-and-recommendation) explains why D3 changed: OpenSpec 2.1.1 cannot carry a goal link in a spec's Purpose, and a list of specs in each goal would be upkeep for every new capability. Goals describe direction for the whole product, so agents need to find them, not trace each capability to one.

## Approach and alternatives

| Choice | Selected |
|---|---|
| D1 Vision | One file, `vision.md` under `docsRoot`. |
| D2 Goals | One file per goal under `docsRoot/goals/`, named by a short slug, with no number and no status. |
| D3 Specs and goals | No link. A proposal's Why may name the goal a change serves in plain text. |
| D4 Checks | Nothing new. |
| D5 This repository | An agent drafts the vision and first goals from existing sources; the owner corrects and confirms them at plan approval. |
| D6 Decision 025 | A new decision amends it. |

Agreed behavior:

- **The vision** has short sections: what the product is, whom it serves, the problem it solves, what is in and out of scope, and constraints on direction.
- **A goal** says who wants it, why, and what success looks like. A goal in `goals/` is agreed direction. An idea nobody has agreed to does not go there; the inbox in milestone 4c will hold such ideas. Git history shows when a goal was added or removed.
- **Both stay optional.** A project without them works as before, and routine work needs neither, as the [product-context spec](../../specs/product-context/spec.md) already requires. An existing authoritative source, such as a product brief, can still serve instead, under Decision 025's reuse rule.
- **Agents read them.** Before proposing or scoping work, an agent reads `vision.md` and the goals when they exist and uses them to judge whether the work fits the product's direction. When a request conflicts with the vision, the agent says so and lets the judge decide; it does not refuse the work or record the conflict.
- **Drafts are marked.** When an agent drafts a vision or goal, the file starts with a note saying that it is a draft, which sources it came from, and that the owner has not confirmed it. The owner's confirmation removes the note. An agent never removes it on its own or fills gaps with invented intent; unknown parts stay marked as unknown.
- **This repository** gets `docs/vision.md` and its first goals, drafted from the [README](../../../README.md), [the change engine plan](../../../docs/plans/change-engine.md), [Decision 035: Consolidate Cliewen into this repository as a change engine](../../../docs/decisions/035-consolidate-into-one-change-engine-repository.md) and the [Cliewen mapping](../../../docs/cliewen-mapping.md). They are submitted as drafts with the specs and tasks, and the owner's plan approval confirms or corrects them.
- **Guidance and docs.** The installed product-context reference (`schemas/base/instructions/product-context.md`) and the guide page about product context describe the places, the reading step and draft marking, with an example. Decision 044, a new record, amends Decision 025 to name the places.

Alternatives are compared in the [investigation](investigation.md#alternatives).

## Risks and verification

- **Agents may skip the files.** Guidance alone does not make an agent read them. A deterministic test checks that the installed guidance names the places and the reading step; whether agents follow it needs an agent trial under [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../../../docs/decisions/041-change-scoped-agent-trials.md), and the owner decides when it runs.
- **A draft may be mistaken for agreed direction.** The draft note guards against this, and nothing checks it; the owner confirms the content.
- **Goals may go stale.** Nothing detects a goal that no longer matches the work. Milestone 4b, plans and next work, will read goals and may surface this.
- **Verification.** `openspec validate`, the existing test suite, a test of the installed guidance text, and `cliewen-openspec docs check` on the new and changed documents.

## Approval and remaining uncertainty

The owner chose D1 to D6 in conversation on December 12, 2026, as recorded above. No approval has been recorded. Specs and tasks follow, and the whole plan, including the draft vision and goals, is submitted as one `approve-proposal` request after `tasks.md`.

Approval will authorize implementing the tasks, accept Decision 044, and confirm the vision and goals as the owner corrected them. It does not authorize archive or push; those follow the judge's acceptance of the result.

## Durable record and follow-up

- `product-context` is modified: where a vision and goals live, the reading step and draft marking.
- Decision 044, planned at `docs/decisions/044-vision-and-goals-in-known-places.md`, amends Decision 025.
- Milestones 4b and 4c build on the goals.
