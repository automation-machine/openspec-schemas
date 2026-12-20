---
type: decision
category: architecture
status: accepted
---
# Build on a change engine through its hook points

Accepted by an Automa maintainer on December 20, 2026 ("ja, jeg accepterer").

## Context

Automa covers the same work as spec-driven development and makes it verifiable; it is not a spec-driven framework itself ([the vision](../vision.md)). It runs on a [change engine](../glossary.md#projects-and-documentation), today OpenSpec, that owns changes and specs. Four earlier records each stated a part of the boundary between the two, written when Automa was called Cliewen: who owns what, where the steps attach, and which settings belong where. This record states the boundary once.

## Considered options

- **Only custom schemas inside the change engine.** Everything Automa does would be agent guidance, and nothing could be checked afterwards.
- **A separate engine with its own change and spec format.** Automa would own everything and lose OpenSpec's ecosystem and conventions.
- **A split at the hook points.** Chosen: the change engine owns the format, and Automa owns what it alone provides.

## Decision

**The change engine owns the change.** OpenSpec owns the format of changes and specs, the order of planning artifacts, synchronization and archive. Its lifecycle governs a tracked change: explore, propose, apply, verify, sync and archive. Automa adds, skips and reorders no phase.

**Automa owns what makes the work verifiable.** That is the flows, the judge steps and their decision requests, the acceptance check `automa decision check`, acceptance IDs, evidence, `automa docs check` and `automa ci inspect`, and integration with Git after archive. The trace and the flow check are planned for milestone 6.4 of [the change engine plan](../plans/change-engine.md).

**Automa attaches only at hook points.** With OpenSpec these are:

| Hook point | What Automa attaches |
|---|---|
| Custom schemas | The Delivery, Discovery and Combined workflows and their instructions, including plan approval in the apply instruction |
| `operations.archive` guidance in `openspec/config.yaml` | Archive only an accepted result, then close and integrate |
| Lifecycle hooks, from OpenSpec 2.3 | Planned for milestone 6.4: one record per step of a tracked change ([Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md)) |

`init` and `update` write Automa's entries, `uninstall` removes them, and everything else in the file stays the project's. Today that is the `operations.archive` entry. Automa wraps and replaces no command of the change engine, and it does not ship as an OpenSpec preset, which would move the schemas out of `openspec/schemas/`.

**The direct route runs outside the change engine's lifecycle.** A direct change has no OpenSpec change, so no OpenSpec phase applies to it. It will be recorded by Automa's own command (Decision 062, planned).

**No setting twice.** A setting that the change engine offers is configured only there, and Automa reads it. `.automa/config.yaml` holds only settings for concepts the change engine does not have. Before a setting is added, the change engine's configuration is checked for one that exists. Writing one planning artifact at a time or all at once, for example, is chosen in OpenSpec's workflow profile.

**One adapter reads the change engine's format.** Code that reads OpenSpec's files sits behind one adapter, so a new OpenSpec version changes the adapter and nothing else. This is the rule for new code; several modules read OpenSpec's paths themselves today, and the refactoring in milestone 6.4 brings them in line.

**A flow page shows who performs each step.** It draws the change engine's phases, Automa's steps and judge steps in three styles with a legend, and each judge step names its decision point and the setting that controls it.

**A change is a coherent result.** Whether work needs a change is judged when it is scoped and again as understanding grows. A change is one result that can be understood and verified together; small tasks do not each become a change. Changes follow the change engine's naming, and Automa adds no ticket-prefix naming. A detailed proposal is written when its work becomes actionable, independent changes may proceed in parallel, and a plan is reconsidered when new evidence undermines it. After a change is archived, later work is reassessed against what was actually delivered; a ticket is complete by the project's own criteria, not by the archive alone.

**Automa reports and does not block.** It guides inside the change engine's flow and reports with exit codes, and the project decides what a failed check stops ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](047-report-and-guide-enforcement-is-the-projects.md)).

## Consequences

- A person or agent who uses OpenSpec the normal way stays inside Automa's flows, because the steps arrive through OpenSpec's own hook points.
- What Automa needs from any change engine is short: a change whose state shows in the repository, hook points at create, apply and archive, and accepted specs in readable files ([Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](058-keep-openspec-a-replaceable-change-engine.md)).
- A step reaches the actor as an instruction, so it can be skipped. The planned flow check will report what was skipped; nothing prevents it.
- Where the judge steps sit and what each answer authorizes is in [Decision 064: A judge decides from a decision request](064-a-judge-decides-from-a-decision-request.md). The minimum versions, and the rule that a release states them before it writes anything, are in [Decision 069: Supported Node and OpenSpec versions](069-supported-node-and-openspec-versions.md).

## Related records

This record supersedes:

- [Decision 023: Extend OpenSpec through its conventions](023-openspec-native-planning-and-closure.md)
- [Decision 037: Let OpenSpec own the format and the engine own decisions](037-openspec-owns-format-engine-owns-decisions.md)
- [Decision 042: Let the OpenSpec lifecycle govern every flow](042-flows-follow-the-openspec-lifecycle.md). Its rule that flows stay fixed in code is not carried over: [Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md) derives the code from the flow definitions.
- [Decision 045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance](045-attach-cliewen-steps-to-openspec-operations.md)

The rule that acceptance IDs are allocated when specs are written moves to the record on acceptance IDs in batch 2. Until then that sentence of Decision 042 still applies.

Not carried over from Decision 023: keeping future work in one planning authority, which [Decision 040: Keep plans in the repository and collect ideas in one inbox](040-plans-in-repository-and-one-inbox.md) covers, and maintaining documentation around archive, which [Decision 066: Keep durable documentation in known places](066-keep-durable-documentation-in-known-places.md) covers.

## Amendment: OpenSpec has states, not phases (December 20, 2026)

<!-- Proposed by the agent from the investigation establish-the-change-flows, from choices an Automa maintainer made on December 20, 2026 while the flows were reviewed. An Automa maintainer accepts or changes it. -->

This record says that OpenSpec's lifecycle governs a tracked change as six phases: explore, propose, apply, verify, sync and archive. OpenSpec does not lock its workflows into phases. A change is absent, active or archived, and OpenSpec's workflows create it, work on it and archive it; sync is one of the workflows on an active change, not a phase ([OpenSpec: the change and its hook points](../flows/openspec.md)). Automa still adds, replaces and reorders none of OpenSpec's workflows. The table of hook points gains one row: at `change.create.before` Automa cleans up finished work. Only OpenSpec's skills hand out lifecycle hooks; a change created or archived with OpenSpec's commands alone gets no records.
