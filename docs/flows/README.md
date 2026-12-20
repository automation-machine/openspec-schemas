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

The flows of the decision request, verification and acceptance IDs, installation and the maintainer workflows are not written yet; they are the remaining groups of milestone 6.1 of [the change engine plan](../plans/change-engine.md).
