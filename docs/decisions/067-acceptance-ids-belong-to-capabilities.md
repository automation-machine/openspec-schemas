---
type: decision
category: architecture
status: accepted
---
# Acceptance IDs belong to capabilities

Accepted by an Automa maintainer on December 20, 2026 ("Jeg gør alt det du foreslåt"; on Decision 071: "Enig omkring 071. Brugeren skal spørges.").

## Context

An acceptance ID, such as `PRICE-001`, links an acceptance criterion to its tests and evidence ([Decision 065: Agree the evidence before the code, and say what it proves](065-agree-the-evidence-before-the-code.md)). The link only holds if an ID is never reused and never changes meaning. One prefix for a whole project cannot tell capabilities apart, a counter per prefix restarts when a prefix is renamed, and two clones or two agents can hand out the same number. Two earlier records covered allocation and its coordination in a team.

## Considered options

- **One prefix and counter for the whole project.** IDs say nothing about where a criterion belongs.
- **A counter per prefix.** Renaming a prefix looks like a new sequence, and numbers can be reused.
- **A sequence per capability, allocated through one registry, with shared coordination as a choice.** Chosen.

## Decision

**A capability owns its sequence.** `ac.capabilities` maps each capability of the change engine to a prefix. The number sequence belongs to the capability; the prefix is how it is shown and can be renamed. A prefix is chosen for the capability, never derived silently from a change title. Numbers are padded to three digits by default (`ac.padding`).

**IDs are allocated when specs are written** and never reclaimed. Allocation goes through a registry that is committed with the project. Renaming a prefix with `automa ac rename-prefix` changes the configuration and the registry in one step that can be recovered: after `EXP-017`, renaming to `EXPORT` gives `EXPORT-018`, and existing scenarios and tests keep their IDs. A prefix that a capability has used stays reserved to it, also after the mapping is removed, and a retired prefix allocates nothing.

**Existing numbers survive.** Earlier counters are never discarded, and adopting coordination keeps existing sequences, registry paths, reserved prefixes and IDs.

**Local by default, shared by choice.** A project allocates locally until it chooses Git-backed coordination with `automa ac coordinate`, which previews before it publishes a shared authority. The number of people is not the test: one developer can run several agents at once, and a team can take turns. With coordination on:

- one authority handles allocation, prefix ownership and renames;
- an ID is returned only after the reservation is confirmed and saved locally;
- a request can be retried and recovered, and a published number is never reclaimed;
- when the authority cannot be reached, is in an invalid state or Git cannot locate the repository's own runtime directory, allocation fails instead of falling back to local numbers;
- local writers take turns, and a lock left by an interrupted writer is not taken over automatically;
- the coordination settings belong to the project and are kept apart from the feature settings.

**An existing ID authority wins.** A project that already allocates acceptance IDs keeps its authority, and Automa does not start a competing counter. [Decision 066: Keep durable documentation in known places](066-keep-durable-documentation-in-known-places.md) states the same rule for existing ledgers in general.

## Consequences

- A mismatch between configuration and registry stops allocation, and `automa check` reports it.
- In local mode, two clones or branches can still hand out the same number; resolving that is the user's job, or the reason to turn coordination on.
- Every client in a coordinated project needs a release with the coordination commands. Rewriting the allocator's Git history breaks its guarantee.
- Adapters for an existing project's own registry, offline ranges and external providers are not built.
- The lifecycle of an acceptance ID is one of the flows drawn in milestone 6.1 of [the change engine plan](../plans/change-engine.md); the steps here are checked again then.

## Related records

This record supersedes:

- [Decision 005: Let capabilities own persistent AC sequences](005-capability-owned-ac-identities.md)
- [Decision 029: Keep local acceptance IDs and offer explicit Git coordination](029-optional-git-ac-coordination.md)

It carries the rule from [Decision 042: Let the OpenSpec lifecycle govern every flow](042-flows-follow-the-openspec-lifecycle.md) that IDs are allocated when specs are written. [Configuration](../configuration.md#acceptance-criterion-ids) has the commands.
