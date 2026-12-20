---
type: decision
category: architecture
status: superseded
---
# Let OpenSpec own the format and the engine own decisions

Superseded on December 20, 2026 by [Decision 063: Build on a change engine through its hook points](063-build-on-a-change-engine-through-its-hook-points.md).

## Context

The owner considered three shapes: only custom schemas inside OpenSpec, a fully separate engine with its own format, or a split. OpenSpec is widely used for spec-driven development and has a stable change and spec format. It has no hooks: running `openspec archive` directly skips any extension step, and schemas cannot be composed at runtime. Its own releases have moved files, as when OpenSpec 2 moved skills to `.agents/skills`.

## Decision

OpenSpec owns the change and spec format, synchronization and archive. This project's CLI reads that format and owns the decision queue from [Decision 036](036-explicit-decision-requests.md), candidate-bound acceptance, traceability from intent through criteria to evidence, evidence assessment and the deterministic check.

Enforcement happens outside OpenSpec, because OpenSpec offers no hook to stop work: the CLI refuses to bind or answer a request that does not fit, and `decision check` fails an integration that lacks an accepted result. The check prevents the integration only where the host requires it, such as a GitHub ruleset that requires the `decision-check` job. Without such a rule it detects the problem after the push, and the failing run shows which change lacks acceptance. Code that reads OpenSpec's format sits behind one adapter, so an OpenSpec upgrade changes the adapter and not the decision layer.

## Status and consequences

Amended on December 12, 2026 by the change `add-candidate-bound-acceptance`: enforcement prevents an integration where the host requires the check and detects it otherwise. See [the change flow](../guide/change-flow.md).

The owner confirmed this split on December 11, 2026. The project keeps OpenSpec's ecosystem and conventions while the part it alone provides stays in its own code.

This keeps [Decision 023: Extend OpenSpec through its conventions](023-openspec-native-planning-and-closure.md): OpenSpec still owns changes, specs, synchronization and archive. It narrows Decision 023's "projects retain approval policies" as described in Decision 036.
