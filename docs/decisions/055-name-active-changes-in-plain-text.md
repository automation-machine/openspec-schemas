---
type: decision
category: product
status: accepted
---
# Name active changes in plain text

## Context

An OpenSpec change lives in `openspec/changes/<name>/` until it is archived, when OpenSpec moves it to `openspec/changes/archive/<date>-<name>/`. Automa's closure guidance asked agents to repair links that the move breaks. When a decision record or a learning note outside the change linked to the change folder, that repair edited a file outside the change after the result was accepted, and `decision check` rejected it as a change to accepted content.

The 0.9.0 release trial hit this conflict. The agent reverted the repair, integrated, and pushed the same repair again as a separate commit. The independent review of the trial flagged this as edits the check had rejected reaching `main` without acceptance.

## Decision

Durable documents outside `openspec/changes/` name an active change in plain text, such as `add-match-since-filter`, and do not link into its folder. They link to specs and decision records instead. Closure guidance repairs links only inside the archived change. The owner chose this on December 17, 2026, from three options, as the option that removes the cause: "Don't link to changes".

The other options were to let `decision check` accept edits that only rewrite links to the archived path, or to make link repairs a separate commit after integration.

## Consequences

- Nothing outside the change breaks when the change is archived, so closure needs no edit outside the change after acceptance.
- A reader finds a change by its name, which the archive folder keeps after its date prefix. A link to an already archived change is stable and stays allowed.
- Links from the change to project documents still break when the folder moves one level deeper. Closure repairs them inside the archived change, which `decision check` allows after acceptance.
