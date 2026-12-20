---
type: index
---
# Flows

Automa is built around its flows ([Flows: the backbone of Automa](../architecture/flows.md)). Each page here defines one or more flows as a statechart in XState's machine format, written as YAML in a block marked `yaml flow`, with a Mermaid diagram generated from it. The diagram is never edited by hand. [The glossary](../glossary.md) defines the words.

A page shows a flow as it works **today** and, where it will change, its **target**. The target holds only steps that a decision already asks for.

| Page | Flows | Who owns it |
|---|---|---|
| [OpenSpec: the lifecycle of a change](openspec-change-lifecycle.md) | The six phases of a change | OpenSpec, read-only |
| [OpenSpec: the processes Automa relies on](openspec-processes.md) | Creating a change, the apply loop, archiving | OpenSpec, read-only |
| [OpenSpec: hook points](openspec-hook-points.md) | A list, not a flow: where Automa may attach, and what it attaches | OpenSpec, read-only |
| [Intake and route](intake-and-route.md) | How a piece of work becomes a direct run or a tracked change | Automa |
| [The direct route](direct.md) | Small work without a plan | Automa |
| [The tracked route](tracked-change.md) | A change through OpenSpec's phases, for Delivery, Discovery and Combined | Automa |
| [Closure](closure.md) | Archive, integration and cleanup after acceptance | Automa |
| [The flow check](flow-check.md) | Checking a run against its records, and what a judge does with findings | Automa, target only |

## How to read a diagram

Each step is colored by who performs it.

| Color | Performed by |
|---|---|
| Blue | OpenSpec, or the actor following OpenSpec's own workflow |
| Green | Automa: a command, or guidance Automa installed |
| Yellow | A judge |
| Gray | The actor, with no part played by OpenSpec or Automa |

A step may also show a `subflow`, which is a flow on its own page; a `decision point`, where the flow waits for a judge; and a `record`, which is what the step leaves in the trace of the run. In the YAML, `hook` names the [hook point](openspec-hook-points.md) a step attaches to, `setting` the configuration that controls it, and `trace` what can be observed afterwards; `trace: none` marks a step that leaves nothing to check.

## How to write a flow

These rules come from writing and reviewing the first flows.

1. **Draw a straight line first.** A flow is its main path with the control points on it. Add an arrow back only for a judge's answer or for something that really sends the work back.
2. **Make a repeated pattern a rule.** What recurs in several flows is stated once on this page and not drawn in any diagram. The rules so far: asking again, a review before a judge is asked, applying again, and writing down what was agreed.
3. **Use a subflow only for a real process.** A subflow is a process of its own with at least three steps, or one that several flows use. Two steps in a row are not a subflow.
4. **Draw today from the product.** Each step of today's flow is checked against the installed schemas, the installed guidance or the code, and not against memory or the guide. Where the product contradicts itself, the page says so.
5. **The target follows the accepted decisions.** A step that no decision asks for is a question for an Automa maintainer, marked on the page, and not a step in the diagram.
6. **Nothing without something behind it.** Every step, arrow and end has code, guidance or a decision that makes it happen.
7. **Enter every step twice.** For each arrow that returns to a step or a subflow, check what happens the second time: which records are written again, and which must not be.
8. **Name a record step by its hook.** A step that writes a record is called `record` plus what happened, such as `recordApplyStart`, with the label "Record: apply started" and the event `APPLY_START_RECORDED`.
9. **It must work on a user's machine.** A step relies only on what installs with Automa and is versioned in the user's repository, and on commands run there.
10. **Review each flow for what can be removed.** An actor in a clean context is asked one question about each flow and each subflow: which step, arrow or end can go?

## Work and bookkeeping

A record explains the work of a run: code, tests, specs, documentation and the project's configuration. Automa's own bookkeeping about the run is not work: decision files, review records and the trace. Bookkeeping may be written at any step, also after the last record, and the flow check does not ask a record to explain it. The acceptance check already works this way.

## Asking again

One rule holds for every flow and is not drawn in any diagram: when what a judge approved or accepted changes before it lands, the judge is asked again, and the flow waits where it is.

- If the judge approves or accepts again, the flow goes on from where it waited.
- If the judge asks for changes or rejects, the flow goes where that answer leads from the control point. After the archive there is no implementation step to return to, so the actor makes the changes in place and the judge is asked once more.

Drawing this in each flow took a way back from every later step to the control point. The rule replaces those arrows.

## A review before a judge is asked

> **Draft.** Target; today the review is part of closure and is done by the same actor.

Before a judge is asked, the request and what it covers are reviewed in a clean context: a fresh context that sees only the repository and the draft of the request. The actor opens it with the agent host's own means, such as a subagent or a new session. What the review found goes into a review record, and the request names it, so the judge sees it. If the host offers no clean context, the request says so and the flow goes on. Findings are fixed where the work was done, in planning or in apply, before the judge is asked.

This is one review, on by default and turned off with `features.review`. It belongs to the flow of the decision request, which is not written yet, and it replaces today's review at closure.

## Writing down what was agreed

> **Draft.** Target; today this is a temporary rule in this repository's `AGENTS.md`.

When a conversation settles something, it is written into the repository before the flow goes on: a choice as a decision record, understanding into the architecture or the guide, and work into the plan or the inbox. This holds at every step, most often when an exploration becomes work and while the planning artifacts are written.

## Applying again

> **Draft.** Target.

Every return to implementation runs OpenSpec's apply again, whether it comes from a review finding, a judge who asks for changes or a plan that was approved again. Apply's two records are then written again, so no work is done between records.

The flows of the decision request, verification and acceptance IDs, installation and the maintainer workflows are not written yet; they are the remaining groups of milestone 6.1 of [the change engine plan](../plans/change-engine.md).
