---
type: decision
category: process
status: accepted
---
# Keep plans in the repository and collect ideas in one inbox

## Context

[Decision 023](023-openspec-native-planning-and-closure.md) lets a project choose an external ticket system or a lightweight local plan. The owner also wants a home for work that is not planned: ideas with no order, todos to do "some time", and learnings found along the way, including problems in this tool worth reporting upstream.

## Decision

Plans and milestones live in the repository as files, versioned with what they promise. A factory or agent reads them without signing in anywhere. A plan may change until it is complete, and changing an unfinished plan is a decision under [Decision 036](036-explicit-decision-requests.md). A ticket-system adapter that mirrors plans waits until a concrete user needs it.

Unplanned items go into one inbox. Each item has a type: `idea`, `todo`, `learning` or `issue`. Items can be promoted to a plan change, a todo, an idea or an upstream issue, or dropped. When no planned work remains, the inbox offers the candidates to make concrete.

Agents capture learnings during work when they meet something worth keeping, and in a fixed step when a change closes, which may record none. Capturing needs no decision; promotion does when it changes a plan or sends something outside the repository.

## Status and consequences

The owner confirmed this on December 11, 2026. One inbox avoids three lists that each go stale.

This narrows Decision 023's planning choice to in-repository plans and extends [Decision 020: Add optional project learnings](020-optional-learnings-and-humanizer.md) with capture and promotion. Neither is superseded.
