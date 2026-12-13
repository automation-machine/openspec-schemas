# Design

## Context

[Decision 044: Keep the vision and goals in known places](../../../../docs/decisions/044-vision-and-goals-in-known-places.md) set where the vision and goals live and let an agent draft them from existing sources. The proposal records why the owner changed that.

## Decisions

- **Replace the drafting requirement.** "Mark drafted intent until the owner confirms it" (PCTX-005) is removed and replaced by "Let the owner state the vision and goals" (PCTX-008), because its meaning changes: the agent no longer drafts from sources. The draft note survives for suggestions the owner has not confirmed.
- **Define a goal in the content requirement.** The existing "Describe a vision and goals by their content" requirement gains the definition, with a new scenario (PCTX-007).
- **Noticing change is its own requirement** (PCTX-009), separate from "Leave conflicts with the vision to the judge" (PCTX-006). A conflict concerns one request; a shift concerns direction over time. Both leave the decision to the owner, and neither is recorded or checked by Cliewen.
- **No detection in code.** Noticing a shift is judgment, so it is guidance only; nothing counts requests or compares work with goals.

## Risks

- An agent may still write a vision itself, or may raise shifts too often. The agent trial reruns the draft case and adds a case for a shift.
