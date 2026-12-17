---
type: decision
category: product
status: accepted
---
# Make every feature look the same in every agent

## Context

Cliewen runs inside different agent hosts, such as Claude Code, Codex CLI and OpenCode. When an agent writes a feature's output in its own words, the same feature looks different from host to host, and a user who switches agent must learn it again. Some features already avoid this: `decision show` and `check` print their own output, which the agent passes on.

## Decision

Every feature looks the same to the user, whichever agent runs it. The owner decided this on December 17, 2026.

- What a feature shows the user, such as lists, questions, statuses and results, comes from the CLI or from a fixed template in the schemas, and the agent shows it unchanged.
- Agent instructions name the command or template to use, and do not ask the agent to compose that output itself.
- Agent trials compare a feature's output across the supported hosts.

## Consequences

- Features whose output is written by the agent today, such as the Humanizer status and handoffs, must be reviewed. The [feature list in milestone 6](../plans/change-engine.md) records for each feature where its output comes from.
- Settings, which every part of Cliewen has ([Decision 052: Make every part of Cliewen configurable](052-everything-is-configurable.md)), are listed and changed through the CLI for the same reason.
