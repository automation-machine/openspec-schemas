---
type: decision
category: architecture
status: proposed
---
# Build on a change engine through its hook points

<!-- Proposed by the agent in batch 1 of the rewrite of the decision records for Automa. An Automa maintainer accepts or changes it. -->

## Context

Automa covers the same work as spec-driven development and makes it verifiable; it is not a spec-driven framework itself ([the vision](../vision.md)). It runs on a [change engine](../glossary.md#projects-and-documentation), today OpenSpec, that owns changes and specs. Four earlier records each stated a part of the boundary between the two, written for Automa's predecessor: who owns what, where the steps attach, and which settings belong where. This record states the boundary once.

## Considered options

- **Only custom schemas inside the change engine.** Everything Automa does would be agent guidance, and nothing could be checked afterwards.
- **A separate engine with its own change and spec format.** Automa would own everything and lose OpenSpec's ecosystem and conventions.
- **A split at the hook points.** Chosen: the change engine owns the format, and Automa owns what it alone provides.

## Decision

**The change engine owns the change.** OpenSpec owns the format of changes and specs, the order of planning artifacts, synchronization and archive. Its lifecycle governs a tracked change: explore, propose, apply, verify, sync and archive. Automa adds, skips and reorders no phase.

**Automa owns what makes the work verifiable.** That is the flows, the judge steps and their decision requests, the trace and the flow check, acceptance IDs, evidence, the documentation and CI checks, and integration with Git after archive.

**Automa attaches only at hook points.** With OpenSpec these are:

| Hook point | What Automa attaches |
|---|---|
| Custom schemas | The Delivery, Discovery and Combined workflows and their instructions, including plan approval in the apply instruction |
| `operations.archive` guidance in `openspec/config.yaml` | Archive only an accepted result, then close and integrate |
| Lifecycle hooks, from OpenSpec 2.3 | One record per step of a tracked change ([Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md)) |

`init` and `update` write Automa's entries, `uninstall` removes them, and everything else in the file stays the project's. Automa wraps and replaces no command of the change engine.

**The direct route runs outside the change engine's lifecycle.** A direct change has no OpenSpec change, so no OpenSpec phase applies to it. It is recorded by Automa's own command (Decision 062).

**No setting twice.** A setting that the change engine offers is configured only there, and Automa reads it. `.automa/config.yaml` holds only settings for concepts the change engine does not have. Before a setting is added, the change engine's configuration is checked for one that exists.

**One adapter reads the change engine's format.** Code that reads OpenSpec's files sits behind one adapter, so a new OpenSpec version changes the adapter and nothing else.

**A change is a coherent result.** Whether work needs a change is judged when it is scoped and again as understanding grows. A change is one result that can be understood and verified together; small tasks do not each become a change. Changes follow the change engine's naming, and Automa adds no ticket-prefix naming.

**Automa reports.** It guides inside the change engine's flow and reports with exit codes, and the project decides what a failed check stops ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](047-report-and-guide-enforcement-is-the-projects.md)).

## Consequences

- A person or agent who uses OpenSpec the normal way stays inside Automa's flows, because the steps arrive through OpenSpec's own hook points.
- What Automa needs from any change engine is short: a change whose state shows in the repository, hook points at create, apply and archive, and accepted specs in readable files ([Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](058-keep-openspec-a-replaceable-change-engine.md)).
- A step reaches the actor as an instruction, so it can be skipped. The flow check reports what was skipped; nothing prevents it.
- Where the judge steps sit and what each answer authorizes is in [Decision 064: A judge decides from a decision request](064-a-judge-decides-from-a-decision-request.md). How minimum versions are raised is in [Decision 048: Require OpenSpec 2 or newer](048-require-openspec-2.md) until its rewrite.

## Related records

When accepted, this record supersedes:

- [Decision 023: Extend OpenSpec through its conventions](023-openspec-native-planning-and-closure.md)
- [Decision 037: Let OpenSpec own the format and the engine own decisions](037-openspec-owns-format-engine-owns-decisions.md)
- [Decision 042: Let the OpenSpec lifecycle govern every flow](042-flows-follow-the-openspec-lifecycle.md). Its rule that flows stay fixed in code is not carried over: [Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md) derives the code from the flow definitions.
- [Decision 045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance](045-attach-cliewen-steps-to-openspec-operations.md)

Not carried over from Decision 023: keeping future work in one planning authority, which [Decision 040: Keep plans in the repository and collect ideas in one inbox](040-plans-in-repository-and-one-inbox.md) covers, and maintaining documentation around archive, which [Decision 066: Keep durable documentation in known places](066-keep-durable-documentation-in-known-places.md) covers.
