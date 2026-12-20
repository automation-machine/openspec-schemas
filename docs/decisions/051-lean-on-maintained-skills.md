---
type: decision
category: product
status: superseded
---
# Lean on maintained skills above a fixed baseline

Superseded on December 20, 2026 by [Decision 071: Optional skills and learnings above a fixed baseline](071-optional-skills-and-learnings-above-a-fixed-baseline.md).

## Context

Cliewen carries its own instructions for work that external agent skills also do, such as writing style, testing and review. Those skills are maintained by others and improve over time, while Cliewen's copies must be maintained here and take space in every instruction the agent reads. Only Humanizer has a setting today ([milestone 11 of the change engine plan](../plans/change-engine.md)).

## Decision

Cliewen uses external skills for tasks they do better, and keeps a fixed baseline of its own instructions that works without any of them.

- Every external skill is optional. Cliewen detects the skills the agent host exposes, tells the user where each would be used, and asks before enabling it. The user turns each skill on or off in the configuration ([Decision 052: Make every part of Cliewen configurable](052-everything-is-configurable.md)).
- Where an enabled skill covers a task, Cliewen's instructions point to the skill instead of repeating it, and recommend the skill to the user.
- Cliewen checks at intervals whether an enabled skill has a newer version. It tells the user and asks before installing it; it never installs or updates a skill on its own.
- The baseline stays in Cliewen: the workflow, specs and acceptance IDs, evidence, decisions and acceptance, and enough writing and testing guidance to work when no skill is installed. The baseline is always installed, and each of its parts can be turned off ([Decision 052: Make every part of Cliewen configurable](052-everything-is-configurable.md)); the owner confirmed this reading on December 17, 2026.

The owner decided this on December 17, 2026.

## Alternatives

- **Keep all guidance in Cliewen.** Predictable, but Cliewen must keep up with what the skills already do well, and the instructions keep growing.
- **Depend on skills without a baseline.** The smallest instructions, but a project without the skills, or with an incompatible version, loses the behavior.

## Consequences

- A skill can change between versions. The baseline keeps the workflow working, and the user decides each update.
- How often to check for updates, and how to detect a version on each host, is decided in the milestone 11 investigation.
