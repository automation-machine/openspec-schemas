---
type: decision
category: product
status: accepted
---
# Keep plans in the repository and collect ideas in one inbox

## Context

[Decision 023](023-openspec-native-planning-and-closure.md) lets a project choose an external ticket system or a lightweight local plan. The owner also wants a home for work that is not planned: ideas with no order, todos to do "some time", and learnings found along the way, including problems in this tool worth reporting upstream.

## Decision

Plans and milestones live in the repository as files, versioned with what they promise. A factory or agent reads them without signing in anywhere. A plan may change until it is complete. The judge changes it directly, and Git history records the change; it is not a decision request. A ticket-system adapter that mirrors plans waits until a concrete user needs it.

Unplanned items go into one inbox. Each item has a type: `idea`, `todo`, `learning` or `issue`, and the date it was registered. Items have no number: the date is the only order they have until the user chooses which to take next. Items can be promoted to a plan change, a todo, an idea or an upstream issue, or dropped. When no planned work remains, the inbox offers the candidates to make concrete.

Agents capture learnings during work when they meet something worth keeping, and in a fixed step when a change closes, which may record none. Capturing needs no decision; promotion does when it changes a plan or sends something outside the repository.

## Status and consequences

Amended on December 12, 2026 by the owner: a plan change is not a decision request, and inbox items carry a date instead of a number. Decision records hold a project's own choices, such as architecture, frameworks and ways of working, not the steps of Cliewen's process. The same principle as [Decision 043](043-the-judge-chooses-the-route.md) applies: the judge's choice needs no record of its own.

The owner confirmed this on December 11, 2026. One inbox avoids three lists that each go stale.

This narrows Decision 023's planning choice to in-repository plans and extends [Decision 020: Add optional project learnings](020-optional-learnings-and-humanizer.md) with capture and promotion. Neither is superseded.

## Amendment: a plan edit is a direct run (December 20, 2026)

<!-- Proposed by the agent in batch 1 of the rewrite of the decision records for Automa. An Automa maintainer accepts or changes it. -->

This record says the judge changes a plan directly, that Git history records the change, and that, as in Decision 043, the judge's choice needs no record of its own. Decision 043 is superseded by [Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md). The sentence that the judge's choice needs no record of its own no longer holds. A plan edit is still not a decision request, and it is a direct run like any other: once the record command of Decision 062 exists, it leaves one record with its reason. The rest of this record stands.
