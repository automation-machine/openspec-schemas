---
type: decision
category: process
status: accepted
---
# Test the CLI contract on every commit and run agent trials for changed guidance

## Context

An external agent drives the engine through its CLI and machine-readable output, so that contract must be reliable. Agent trials with Claude Code, Codex and OpenCode catch guidance that agents misread, but they are costly, vary between runs and depend on vendors.

## Decision

Deterministic tests of the CLI and its JSON output run on every commit and are the basis for trust.

Agent trials with Claude Code, Codex and OpenCode run the scenarios affected by changed skill text, schema instructions or flows. A code change that leaves agent-facing text unchanged needs no agent trial. The owner may request a full run at any time, for example before a minor release.

## Status and consequences

The owner confirmed this on December 11, 2026 and judged the cost of change-scoped trials worth paying.

This refines [Decision 022: Use targeted agent trials for major changes and each release](022-proportionate-agent-validation.md) by tying trials to changed agent-facing text. Decision 022's minimum of one representative reviewed success per release cycle remains.
