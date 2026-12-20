---
type: decision
category: process
status: superseded
---
# Test the CLI contract on every commit and run agent trials for changed guidance

Superseded on December 20, 2026: an Automa maintainer decided that this is a plan for this repository and not a decision about the product. Its rules moved to [the rules for validating Automa](../testing/agent-evaluation.md#when-to-run-trials).

## Context

An external agent drives the engine through its CLI and machine-readable output, so that contract must be reliable. Agent trials with Claude Code, Codex and OpenCode catch guidance that agents misread, but they are costly, vary between runs and depend on vendors.

## Decision

Deterministic tests of the CLI and its JSON output run on every commit and are the basis for trust.

Agent trials with Claude Code, Codex and OpenCode run the scenarios affected by changed skill text, schema instructions or flows. A code change that leaves agent-facing text unchanged needs no agent trial. The owner may request a full run at any time, for example before a minor release.

## Status and consequences

The owner confirmed this on December 11, 2026 and judged the cost of change-scoped trials worth paying.

This refines [Decision 022: Use targeted agent trials for major changes and each release](022-proportionate-agent-validation.md) by tying trials to changed agent-facing text. Decision 022's minimum of one representative reviewed success per release cycle remains.

## Amendment: how a trial runs (December 14, 2026)

Trials run isolated from the user's personal setup. Claude Code runs with `--setting-sources project,local`, so the agent sees the project's OpenSpec skills and Claude Code's own and none of the user's personal skills, which otherwise change what the agent does. A case gives the agent a prompt that names an OpenSpec operation, such as "Archive the change", and no Cliewen step, because users start from OpenSpec's own skills. Each case has one attempt, a stated budget and a report under `docs/testing/` that lists its limits. A run that fails because of the trial's own setup is repeated and both runs are kept with the raw events.
