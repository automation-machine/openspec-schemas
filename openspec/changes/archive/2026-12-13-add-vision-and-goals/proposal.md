# Proposal

## Why

Neither an agent nor a newcomer can find out why this product exists, whom it serves, or which goals a change should serve. The [README](../../../../README.md) says what the package installs, and [the change engine plan](../../../../docs/plans/change-engine.md) says what to build next, but neither states the direction. An agent that must judge whether work is in scope either asks the owner every time or infers direction from the code, and code shows what a system does, never why anyone wanted it.

The Go tool kept one vision file and one file per goal ([product intent capability](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-009-product-intent)). [Decision 025: Explain intent and journeys without duplicating specs](../../../../docs/decisions/025-product-intent-and-user-journeys.md) gives agents guidance to reuse existing product context, but it deliberately added no goal file and no place to look.

This change is milestone 4a of the plan. The owner placed vision and goals before plans and the inbox on December 12, 2026, because the inbox and the next-work command need goals to relate to.

## Question, scope, and investigation limits

**Question:** Where do a project's vision and goals live, whether specs need to point to goals, and how much should Cliewen do beyond guidance, without inventing intent or adding ceremony to routine work?

**In scope:** the location and shape of a vision and of goals; whether and how specs and goals are connected; agent guidance for writing a vision with the owner or drafting one from existing sources; how this relates to Decision 025; and a vision and initial goals for this repository, written with the owner.

**Out of scope:** plans, the next-work command and the inbox (milestones 4b and 4c); use cases, since Decision 025's journeys already cover paths across capabilities; any check of whether the intent is right, which only a judge can decide.

**Investigation limits:** read-only inspection of this repository, its specs and decisions, OpenSpec's spec format, and the Go tool at commit `de3c3c8`. No experiments outside disposable local directories.

## Decision criteria

1. An agent starting work finds the product's direction without asking, in a known place.
2. No intent is invented: text an agent drafts stays marked as a draft with its sources until the owner confirms it.
3. Nothing duplicates OpenSpec specs, and routine work needs no new document, approval or check.
4. Specs and OpenSpec's format stay unchanged.
5. Cliewen does not record, check or police the judge's choice of direction.
6. The simplest structure that meets 1 to 5 wins.

## Decisions for the owner

The recommendation is listed first.

- **D1. Where the vision lives.**
  - **A (recommended):** one file, `vision.md` under `docsRoot`, with short sections: what the product is, whom it serves, the problem, in and out of scope, and constraints on direction. One known place lets agents and the later next-work command find it.
  - **B:** wherever the project already states it, such as the README, found through guidance as Decision 025 does today.
- **D2. How goals are stored.**
  - **A (recommended):** one file per goal under `docsRoot/goals/`, named by a short slug with no number, holding who wants it, why, and what success looks like. A goal in the folder is agreed direction; an unagreed idea belongs in the inbox (milestone 4c). Goals have no status field, since Git history shows when one was added or removed.
  - **B:** one `goals.md` with a section per goal. Fewer files, but links to a goal become heading anchors that break when a heading changes.
  - **C:** numbered goals with a status (`proposed`, `accepted`) as in the Go tool.
- **D3. How specs and goals are connected.** The owner first chose A. The [investigation](investigation.md#experiments) showed that A does not work in OpenSpec 2.1.1, and the owner then chose E on December 12, 2026: a goal is direction for the whole product, and a map from goals to specs would need upkeep with every new capability.
  - **E (chosen):** no link. Agents read the vision and goals as context before proposing work. A proposal's Why may name the goal a change serves in plain text; nothing checks it.
  - **A:** a link to each goal in the spec's `## Purpose` section.
  - **B:** a list of goals in metadata, which OpenSpec's spec format does not define.
  - **C:** each goal file links to the specs that serve it.
- **D4. What Cliewen checks.**
  - **A (recommended):** nothing new in this change. Guidance and the existing documentation check of `docsRoot` are enough.
  - **B:** a form check, as in the Go tool: one vision at its address, each goal with its sections.
- **D5. This repository's own vision.**
  - **A (recommended):** an agent drafts the vision and the first goals from the README, the plan and the decisions, cites the sources, marks the draft, and the owner corrects and confirms it at plan approval.
  - **B:** a short interview with the owner first, then the draft.
- **D6. Decision 025.** A new decision amends it: a project that keeps a vision and goals keeps them in the places from D1 and D2. Its other rules stay: reuse before creating, keep unknown intent unknown, and no ceremony for routine work.

## What Changes

<!-- Updated after the investigation and the owner's answers to D1 to D6. -->

- Guidance in the installed product-context reference tells agents where to find and keep a vision and goals, to read them before proposing work, and how to draft them without inventing intent.
- The guide explains the vision and goals with an example.
- This repository gets `docs/vision.md` and its first goals, confirmed by the owner.
- A new decision amends Decision 025.

## Capabilities

### New Capabilities

None expected.

### Modified Capabilities

- `product-context`: where a vision and goals live, when agents read them, and how drafts are marked until confirmed.

## Impact

- `schemas/base/instructions/product-context.md` and the guide pages about product context.
- New files in this repository: `docs/vision.md` and `docs/goals/`.
- A new decision record and an amendment note in Decision 025.
- No change to the CLI, configuration or OpenSpec files of adopting projects.
