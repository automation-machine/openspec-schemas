---
type: decision
category: process
status: superseded
---
# Keep two routes and let direct work carry a task list

Superseded on December 12, 2026 by [Decision 043: Let the judge choose the route without a record](043-the-judge-chooses-the-route.md). Two routes, one question and the optional task list for direct work continue. Recording the choice of direct and the override decision are dropped: the judge's choice is final. The text below preserves the original decision.

## Context

Work takes the direct route when it leaves the accepted contract unchanged and the tracked route when it changes it. The owner considered a third "lean" route: an ordered task list that is not tracked. Direct work already needs no tracking, so the missing piece is a list of tasks that survives across sessions.

## Decision

Keep exactly two routes. One question chooses between them: does the work change the accepted contract? Direct work may carry an optional ordered task list, for example an inbox todo with subtasks, without becoming tracked.

Choosing direct is a decision with `auto` policy by default under [Decision 036](036-explicit-decision-requests.md). Choosing direct against a tracked recommendation is an override decision with its risk recorded.

## Status and consequences

The owner confirmed this on December 11, 2026. A third route would make the choice harder without adding a distinct question.
