---
type: decision
category: product
status: accepted
---
# Optional skills and learnings above a fixed baseline

Accepted by an Automa maintainer on December 20, 2026 ("Jeg gør alt det du foreslåt"; on Decision 071: "Enig omkring 071. Brugeren skal spørges.").

## Context

External agent skills, such as a writing or review skill, do some tasks better than Automa's own instructions and are maintained by others. Automa must still work where they are missing. Lessons a project learns should be found when they matter, without loading the whole history and without depending on one host's memory. Two earlier records covered skills and learnings.

## Considered options

- **Keep all guidance in Automa.** Predictable, and Automa must keep pace with what skills already do well.
- **Depend on skills, with no baseline.** The smallest instructions, and a project without the skill loses the behavior.
- **A fixed baseline in Automa, with skills used when enabled, and learnings in the project's own documentation.** Chosen.

## Decision

**Automa works without any external skill.** The baseline stays in Automa and is always installed: the workflows, specs and acceptance IDs, evidence, decisions and acceptance, and enough writing and testing guidance to work alone. Each part of it can be turned off ([Decision 052: Make every part of Cliewen configurable](052-everything-is-configurable.md)).

**Every external skill is optional.** Planned for milestone 11: Automa detects the skills the host exposes, tells the user where each would be used, and asks before enabling it, and the user turns each one on or off in the configuration. Today only Humanizer has a setting, and Automa scans no skill directories. Where an enabled skill covers a task, Automa's instructions point to it instead of repeating it, and recommend it to the user. Automa does not bundle a skill or copy its rules.

**Automa never installs or updates a skill.** Planned for milestone 11: Automa checks at intervals whether an enabled skill has a newer version and tells the user, who decides whether to update. Installing or updating stays the user's action. This settles a difference between the two records it replaces: Decision 051 had Automa install an update after asking, and Decision 020 left installation to the user. This record follows Decision 020.

**Humanizer is the first skill with a setting.** `writing.humanizer` is `auto` by default, or `on` or `off`. With `auto` or `on`, the agent uses Humanizer when the host exposes a usable one, and reports once per session whether it used it, found it but could not use it, found it absent, or could not tell. It claims use only after reading and applying the skill. A failed load of a guessed name does not show that the skill is absent. A missing skill never blocks work, a suggestion to install it comes at most once per session, and a refusal is respected. With `off`, nothing about Humanizer is said.

**Learnings live in the project and are on by default.** `learnings.enabled` is `true` and notes live in `learnings/` under `docsRoot`. Before planning or editing, an agent reads the index first, in its own step, and opens only the notes it selects. Explicit maintenance of the learnings may also open affected historical notes. A note records a useful observation, says whether it is tentative or verified, and is retired without deleting its history. Current requirements and accepted decisions always outrank a lesson. A lesson that keeps coming back is promoted into a test, a rule or durable documentation.

## Consequences

- A skill can change between versions; the baseline keeps the workflow working, and the user decides each update.
- Automa cannot verify a learned fact, guarantee natural prose or detect a skill through one universal probe. Whether a host exposes a skill is observed, not assumed.
- Which other skills to support, how often to look for updates and how to detect a version on each host are decided in milestone 11 of [the change engine plan](../plans/change-engine.md).
- The installer owns the learning template; notes, indexes and configuration belong to the project, and turning learnings off deletes nothing.

## Related records

This record supersedes:

- [Decision 020: Add optional project learnings and Humanizer support](020-optional-learnings-and-humanizer.md). Its learnings were opt-in; [Decision 050: Record product decisions as decision records](050-record-product-decisions.md) turned them on by default.
- [Decision 051: Lean on maintained skills above a fixed baseline](051-lean-on-maintained-skills.md)
