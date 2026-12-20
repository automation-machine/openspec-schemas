---
type: decision
category: product
status: superseded
---
# Let the OpenSpec lifecycle govern every flow

Superseded on December 20, 2026 by [Decision 063: Build on a change engine through its hook points](063-build-on-a-change-engine-through-its-hook-points.md).

## Context

[Decision 038: Document each fixed flow as a diagram kept in step with the code](038-documented-fixed-flows-and-one-configuration-file.md) put all configuration in one Cliewen file. OpenSpec has its own configuration, so that rule invites duplicates. While milestone 2 of [the change engine plan](../plans/change-engine.md) was planned on December 11, 2026, two problems showed up:

- A proposed Cliewen setting, `propose.pace`, would have chosen between writing one planning artifact at a time and writing them all at once. OpenSpec already offers that choice: users install workflows with `openspec config profile` and pick `continue` or `ff`.
- The Combined schema asked for plan approval after `decision.md`, before specs and tasks existed. The approval therefore did not cover the plan that was implemented.

The flow diagrams also did not show which steps belong to OpenSpec and which belong to Cliewen. [Decision 023: Extend OpenSpec through its conventions](023-openspec-native-planning-and-closure.md) and [Decision 037: Let OpenSpec own the format and the engine own decisions](037-openspec-owns-format-engine-owns-decisions.md) already divide ownership, but neither applies the division to flows or settings.

## Decision

**The OpenSpec lifecycle governs.** Every Cliewen flow follows OpenSpec's phases: explore (optional), propose, apply, verify, sync and archive. Cliewen does not add, skip or reorder phases. It adds judge steps between phases, checks, and Git integration after archive.

**Division of work:**

| Area | Owner |
|---|---|
| Change format, planning artifacts, specs, sync and archive | OpenSpec |
| Order of planning artifacts | OpenSpec, running the schemas Cliewen supplies |
| One artifact at a time or all at once | OpenSpec workflow profile and the command the user runs |
| Schema choice, project context, per-artifact rules, apply and archive guidance | OpenSpec configuration in `openspec/config.yaml` |
| Judge steps (decision requests and their policies), Git integration, acceptance criteria IDs, evidence, test types, documentation and CI checks | Cliewen, in `.cliewen-openspec/config.yaml` |

**Judge steps sit at phase boundaries.** Plan approval comes at the end of propose, once every planning artifact of the change's schema exists, whichever OpenSpec command wrote them. Acceptance of the result comes after verification: OpenSpec's verify where that workflow is installed, and Cliewen's closure review. Archive follows acceptance.

**No redundant settings.** A setting that OpenSpec offers is configured only in OpenSpec. `.cliewen-openspec/config.yaml` holds only settings for concepts OpenSpec does not have. When Cliewen needs an OpenSpec value, it reads OpenSpec's configuration. Before a Cliewen setting is added, OpenSpec's project and global configuration are checked for an existing one.

**Flow pages mark ownership.** Each flow page draws OpenSpec phases, Cliewen steps and judge steps in three distinct styles, with a legend, so a reader can see which steps OpenSpec fixes. Judge steps name their decision point and the setting that controls it.

**Kept from Decision 038:** flows stay fixed in code; each flow has one page with a Mermaid diagram; a deterministic check keeps diagrams and code in step.

## Status and consequences

The owner accepted this on December 11, 2026, together with the plan for milestone 2 (`add-candidate-bound-acceptance`). It supersedes Decision 038. The change flow page, `docs/guide/change-flow.md`, is the first flow page that follows it.

- Combined asks for plan approval after `tasks.md` instead of after `decision.md`. Both schemas allocate acceptance criteria IDs when specs are written; the Combined-only rule that held them back until approval is removed. The `status:` line in `decision.md` repeats the queue's answer, so setting it does not make the approval stale. The owner chose this simpler variant on December 11, 2026, while milestone 2 was implemented.
- The user chooses step-by-step or fast-forward planning in OpenSpec, not in Cliewen.
- Whether this rule is followed is an agent and review responsibility for now. A check that compares Cliewen's settings with OpenSpec's is possible later.
- Configurable flows remain out of scope for now, as in Decision 038. Allowing them needs a new decision. [Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md) allows them on December 18, 2026.
