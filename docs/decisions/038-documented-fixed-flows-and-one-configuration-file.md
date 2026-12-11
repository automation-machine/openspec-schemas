---
type: decision
category: documentation
status: superseded
---
# Document each fixed flow as a diagram kept in step with the code

Superseded on December 11, 2026 by [Decision 042: Let the OpenSpec lifecycle govern every flow](042-flows-follow-the-openspec-lifecycle.md). Fixed flows, one diagram page per flow and the consistency check continue. "All configuration lives in one YAML file" is replaced: settings that OpenSpec offers stay in OpenSpec, and Cliewen's file holds only the rest. The text below preserves the original decision.

## Context

The workflows are spread across schema instructions and skill text. A user cannot see where decisions happen or which setting controls them, and nobody can propose an improvement to a process they cannot see. A factory is itself a flow, so the engine's flows should be as visible as the factory's.

## Decision

Flows stay fixed in code. Users do not define flows in YAML.

Each flow, such as change, acceptance, planning and the inbox, gets one documentation page with a Mermaid diagram. The diagram marks every decision point and names the configuration field that controls it. Diagrams show decision-level structure, not every step.

Flow and code may both change, but they change together: a deterministic check fails when a decision point in code is missing from its diagram, or the reverse. The existing Mermaid syntax check in `docs check` is the starting point.

All configuration lives in one YAML file containing only settings and their values, including the `ask` or `auto` policy for each decision point.

## Status and consequences

The owner confirmed this on December 11, 2026 and rejected configurable flows. Keeping flows fixed is what lets the check stay deterministic.

This extends [Decision 011: Prefer Mermaid for diagrams](011-mermaid-and-plain-text-diagrams.md) and [Decision 033: Check documentation with independent advisory defaults](033-read-only-documentation-checks.md).
