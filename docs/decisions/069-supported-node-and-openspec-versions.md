---
type: decision
category: compatibility
status: accepted
---
# Supported Node and OpenSpec versions

Accepted by an Automa maintainer on December 20, 2026 ("Jeg gør alt det du foreslåt"; on Decision 071: "Enig omkring 071. Brugeren skal spørges.").

## Context

Automa runs on Node and on its change engine, OpenSpec. A project needs to know which versions work before it installs, and Automa must not change a project's tools behind its back. Two earlier records set the minimums, and a third held the rule for raising them.

## Considered options

- **Support every version that happens to work.** Nothing is tested on the old ones, and their behavior is guessed.
- **Install or upgrade what a project lacks.** Convenient, and it changes a project's tools without asking.
- **State tested minimums, check them before writing, and leave upgrades to the project.** Chosen.

## Decision

**The minimums today:**

| Tool | Minimum | Why |
|---|---|---|
| Node | 22.12.0 | The included Mermaid parser needs it. Node 20 is past its end of life. |
| OpenSpec | 2.0.0 | Everything Automa attaches to targets OpenSpec 2: the schemas, the skills in `.agents/skills/` and the `operations` guidance. It is tested with 2.4.1. |

When the trace of [Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md) is built, the OpenSpec minimum rises to 2.3.0, where lifecycle hooks were introduced.

**A release states its minimums before it writes anything.** `init` and `update` reject an unsupported Node or OpenSpec version before they change a file, including before they recover an interrupted transaction. A release may raise a minimum, and says so in the changelog. Releases already published keep their own requirements.

**Upgrading is the project's action.** Automa never installs or upgrades Node, OpenSpec or any other tool. Checking a project installs nothing.

**Newer minor versions are expected to work.** A feature that needs a later minor version stays optional until the minimum rises to it.

**What Automa needs ships with it.** The Mermaid parser for `automa docs check` is a dependency of the package, so diagram checks need no separate setup. The diagram check stays a setting of its own ([Decision 033: Check documentation with independent advisory defaults](033-read-only-documentation-checks.md)).

**A minimum is tested, not assumed.** Each minimum is tested on the exact version on Windows and Linux, together with a newer one; passing on a newer version alone does not show that the minimum works. Each release records the OpenSpec version it was developed and tested on ([Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](058-keep-openspec-a-replaceable-change-engine.md)).

## Consequences

- A project on OpenSpec 1.x upgrades OpenSpec before it upgrades Automa.
- OpenSpec 2.1.1 and newer need Node 22.20 or newer on their own, so the effective Node minimum can be higher than Automa's.
- macOS is not tested natively.

## Related records

This record supersedes:

- [Decision 032: Require Node 22.12+ and include the Mermaid parser](032-node-22-minimum-and-bundled-diagram-checks.md)
- [Decision 048: Require OpenSpec 2 or newer](048-require-openspec-2.md), with its amendment of December 20, 2026

It carries the rule from [Decision 023: Extend OpenSpec through its conventions](023-openspec-native-planning-and-closure.md), which [Decision 063: Build on a change engine through its hook points](063-build-on-a-change-engine-through-its-hook-points.md) held until this record, that a release states its minimums before `init` or `update` writes and that upgrading stays the project's action.
