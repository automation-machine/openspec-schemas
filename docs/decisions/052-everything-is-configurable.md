---
type: decision
category: product
status: accepted
---
# Make every part of Cliewen configurable

## Context

Cliewen already has many settings in `.cliewen-openspec/config.yaml`, such as `features`, `learnings.enabled`, `writing.humanizer` and `decisionPoints`, but some behavior has no setting. External skills will be added as optional parts ([Decision 051: Lean on maintained skills above a fixed baseline](051-lean-on-maintained-skills.md)).

## Decision

Every part of Cliewen can be configured, and a user can turn the use of each external skill on and off in the configuration. The owner decided this on December 17, 2026.

Defaults stay as they are, so a project that sets nothing keeps today's behavior.

## Consequences

- New behavior comes with a setting, a default and a documented example.
- Behavior without a setting today must be reviewed. Known cases are `decisionPoints.accept-change.policy`, which accepts only `ask`, and the rule that never renames existing documents. The [feature list in milestone 6](../plans/change-engine.md) is where each one is found and given a setting or an explicit reason.
