---
type: decision
status: proposed
---
# Investigation recommendation

## Outcome and reasoning

Delivery handoff: stay on OpenSpec, and build the trace and the flow check on its lifecycle hooks.

The owner asked for a proof of concept that Automa can work with traceable flows inside OpenSpec on OpenSpec's terms, and said the project would consider leaving OpenSpec if it could not. It can. OpenSpec 2.4.1 hands the actor an instruction at each of its lifecycle hooks, and an Automa command run from that instruction records what the repository shows. No OpenSpec command is wrapped or replaced. A check then replays the records and compares them with the repository. In [the investigation](investigation.md), a person played by a script, Claude Code and OpenCode each left a complete trace for a tracked change, and Codex CLI left four of five records, which the check reported.

The same model covers the direct route with one record that holds the reason, so every change belongs to a run and says why it happened.

Owner decisions recorded with this investigation, all from December 20, 2026:

- The vision in [docs/vision.md](../../../docs/vision.md) is confirmed: Automa runs development as flows, every run leaves a trace, and the heart is the check that the flow was run and the intent followed.
- Everything is tracked. The direct route stays and is recorded as a deliberate choice.
- Automa covers the same work as spec-driven development and is the layer that makes it verifiable, not a spec-driven framework itself.
- Automa supports new and existing projects, and in an existing project it establishes what is missing.
- The change engine can be replaced without changing a project's durable documentation. Accepted specs are not kept twice: they stay in `openspec/specs/` and are copied only when a project migrates.
- Automa does not depend on one agent harness, and expects agents to run on reasoning models.
- A judge always decides from structured input.

Whether to stay on OpenSpec is the owner's decision, made by accepting or changing this recommendation.

## Evidence and remaining uncertainty

Nine scripted runs behaved as expected: the followed tracked run and the direct run pass, and an archive without acceptance, skipped steps, a commit with no run, a file changed outside a run, a full bypass and an edited record are each reported. Agent runs with three hosts cost 2.62 dollars in reported cost. Of the twelve criteria, ten are met, and two are met in part: a factory and concurrent runs were not tried, and nothing yet establishes the vision, goals and decisions that an existing project lacks.

Remaining uncertainty, in the investigation's own words: a record depends on the actor following OpenSpec's instruction; the trace is unsigned; the check compares paths and not content; order inside one action can raise a false alarm; squash and rebase merges were not tried; nothing checks that a change serves a goal; Spec Kit was not examined.

Two findings concern Automa as it is today. `automa decision check` rejects a correctly followed flow once the trace is written after acceptance, and Automa has no decision point through which flow findings reach a judge.

## Consequences and follow-up

- The first Delivery change lets the trace change after acceptance. The next ones add the record command, the lifecycle actions written by `init` and `update`, the direct record, `automa flow check` and the decision point for its findings.
- Adoption becomes a flow that reports what an existing project lacks and drafts it for the owner to confirm.
- [The change engine plan](../../../docs/plans/change-engine.md) is revised from the list in the investigation: milestone 6.2 becomes the rewrite of the decision records, and the key custody investigation waits until the unsigned trace is in the product.
- The prototype stays with this change as the worked example. It is not product code.

## Durable record

[Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md) is proposed by the agent from this investigation; the owner accepts or changes it. The vision and the draft goal [A project can check that every change followed its flow](../../../docs/goals/every-change-follows-its-flow.md) carry the rest.
