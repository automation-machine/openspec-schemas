---
type: decision
category: product
status: superseded
---
# Require OpenSpec 2 or newer

Superseded on December 20, 2026 by [Decision 069: Supported Node and OpenSpec versions](069-supported-node-and-openspec-versions.md).

## Context

Cliewen's documentation and its release check ask for OpenSpec 1.15.0 or newer, and the tests install OpenSpec 1.15.0, 1.17.0 and 2.0.0. Everything built since OpenSpec 2 arrived targets version 2: the custom schemas, the native skills in `.agents/skills/`, the `operations` guidance that [Decision 045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance](045-attach-cliewen-steps-to-openspec-operations.md) writes, and the agent trials. Nothing observed on OpenSpec 1.x covers those parts.

## Decision

Cliewen requires OpenSpec 2.0.0 or newer. It is tested with OpenSpec 2.4.1, the latest release when this was decided. Newer minor versions are expected to work, and a feature that needs a later minor version, such as lifecycle actions from 2.3, stays optional.

## Consequences

- A project on OpenSpec 1.x upgrades OpenSpec before it upgrades Cliewen. Published Cliewen versions keep their own requirements.
- The 1.15.0 and 1.17.0 routes leave the tests, and the documentation names OpenSpec 2.0.0 as the minimum.
- The Node requirement does not change with this decision. OpenSpec 2.1.1 and newer need Node 22.20 or newer on their own.

## Amendment: OpenSpec 2.3 for the trace (December 20, 2026)

[Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md) records each step through lifecycle actions, which OpenSpec introduced in 2.3. When the trace is built, the minimum rises from 2.0.0 to 2.3.0.
