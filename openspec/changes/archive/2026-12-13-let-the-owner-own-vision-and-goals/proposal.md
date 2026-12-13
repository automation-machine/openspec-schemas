# Proposal

## Why

The vision and goals guidance lets an agent write a vision and goals itself from a project's README, plans and decisions. It does not say what a goal is, and it does not say when the vision or goals should change.

- In the [vision and goals agent trial](../../../../docs/testing/product-context-agent-001.md), an agent turned three roadmap items into three goals, such as "Report unmatched items". Those are features.
- This repository's own vision and goals were written by an agent the same way. On December 13, 2026, the owner did not recognize any problem statement an agent derived from the sources.

The owner stated on December 13, 2026:

- A vision is the top-level vision for the whole product: what it should ultimately be able to do. Only the user or author of the product can know it, never an agent. An agent can help sharpen it and propose wording.
- A goal is an overall goal for the product, project or repository. It is never a feature or a process step.
- The vision and goals change rarely, perhaps a little at a time. Agents should watch whether they are changing, point it out, propose changes and ask whether the owner wants them. Otherwise they stay as they are.

## What Changes

```mermaid
flowchart LR
  subgraph As-is
    S[README, plans, decisions] -->|agent derives| D1[draft vision and goals] -->|owner confirms| C1[vision and goals]
  end
  subgraph To-be
    O[owner: what should the product ultimately do?] -->|agent proposes sharper wording| P[suggestions] -->|owner chooses or corrects| C2[vision and goals]
    W[work over time] -->|agent notices a shift| Q[agent points it out, proposes a change, asks] -->|owner decides| C2
  end
```

- **The owner states the vision and goals.** When a project has none, the agent asks the owner what the product should ultimately be able to do and whom it serves, then proposes sharper wording. It does not derive a vision or goals from the README, plans or decisions. Text the owner has not confirmed carries the existing draft note.
- **What a goal is.** A goal is an overall goal for the product, project or repository. Features, plan items and process steps are not goals; they serve goals.
- **Noticing change.** The vision and goals change rarely. When work keeps pointing beyond them, or a request suggests that the direction is shifting, the agent says so, proposes a concrete change and asks whether the owner wants it. It changes nothing without the owner's answer. A single conflicting request is still handled as today: the agent points it out and the judge decides.
- This repository's vision and goals get the draft note back, because an agent derived them; the owner replaces them in their own words when ready.
- [Decision 044: Keep the vision and goals in known places](../../../../docs/decisions/044-vision-and-goals-in-known-places.md) gets an amendment, the workflow guide and changelog are updated, and the agent trial gets a rerun of the draft case and a new case for noticing change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `product-context`: who writes the vision and goals, what a goal is, and noticing when they change.

## Impact

- `schemas/base/instructions/product-context.md`, `docs/guide/workflow.md`, Decision 044, `CHANGELOG.md`, `docs/vision.md`, `docs/goals/`, and tests.
- No change to the CLI, configuration or file locations.
