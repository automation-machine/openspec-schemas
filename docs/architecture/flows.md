---
type: architecture
---
# Flows: the backbone of Automa

Automa is built around its flows. A flow is a fixed route that everyone can see and follow, much like a CI pipeline: people talk about Automa in terms of its flows, a change to how Automa works starts as a change to a flow, and Automa can check afterwards whether a change followed its route. This page explains the model. [Decision 057: Make flows the backbone of Automa](../decisions/057-flows-are-the-backbone-of-automa.md) records the choice, and [the change engine plan](../plans/change-engine.md), milestone 6, orders the work to get there.

**Status.** Today the flows exist as agent guidance in the schemas, decision points in the CLI and a hand-drawn diagram in [the change flow guide](../guide/change-flow.md). The format for writing them down was proven by the investigation `prototype-flow-format` (archived December 18, 2026). Writing every flow in that format, deriving the guidance and the CLI from it, and checking changes against it are planned in milestones 6.1 to 6.5.

## Why flows

Automa serves two settings. In spec-driven development, a person judges each change. In an AI software factory, a judge agent can take that role, and everything the factory automates is a workflow. Both need the same thing: a route that is explicit, versioned and verifiable, instead of a process that exists only as text an agent hopefully follows.

Making the route explicit gives three things:

- **A common language.** A discussion about Automa becomes a discussion about a step in a flow, such as whether acceptance comes before or after CI.
- **Control and evidence.** A judge is a control point at a fixed place in the route, and the traces in the repository show whether the route was followed.
- **Room to improve.** A process that exists as data can be changed deliberately. Later, an agent may propose a better flow from what projects have learned; such a proposal is a change to a flow, which a judge accepts like any other change. This is a direction, not planned work.

## Two kinds of flows

| Kind | What it describes | Who changes it | Example |
|---|---|---|---|
| **Lifecycle** | The states one thing can be in, and the transitions allowed between them: a fixed state diagram. | Only its owner, in a new version. A project's configuration does not change it. | An OpenSpec change, a decision request, an installation |
| **Workflow** | What a person or agent does. Workflows move things through their lifecycles. | The project, through configuration: it chooses branches and turns steps on or off. | Delivery, closure, release |

A workflow can only do what the lifecycles of its things allow. That gives a second check: a workflow step that would move a thing into a state its lifecycle does not allow is wrong.

## Two layers

```mermaid
flowchart TB
  subgraph OS["OpenSpec layer: read-only"]
    L["Lifecycle of a change<br/>explore, propose, apply, verify, sync, archive"]
    P["Processes: planning, the apply loop, archiving"]
  end
  H{{"Hook points: the boundary<br/>schemas, context and rules, operations guidance,<br/>lifecycle actions, presets"}}
  subgraph AU["Automa layer"]
    AL["Automa's lifecycles<br/>decision request, installation, acceptance ID"]
    AW["Automa's workflows<br/>route, judges, closure, verification, release"]
  end
  OS --> H --> AU
```

- **The OpenSpec layer** is OpenSpec's lifecycle of a change and its processes. Automa does not control them; it describes them read-only, so its own flows can name where they attach and a check notices when a new OpenSpec version changes something Automa relies on.
- **Hook points** are the places where Automa may attach: the schemas Automa supplies, `context` and `rules`, `operations.apply` and `operations.archive` guidance, lifecycle actions and presets. They are the boundary between Automa and its change engine. [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](../decisions/058-keep-openspec-a-replaceable-change-engine.md) keeps that boundary narrow, so that another engine, or Automa itself, could provide the same lifecycle and hook points. Each Automa release records the OpenSpec version it was developed and tested on, and every new OpenSpec version is reviewed against the read-only description. A planned architecture page lists each hook point with the OpenSpec version that introduced it.
- **The Automa layer** holds Automa's own lifecycles and workflows. Each workflow names the hook point it attaches to. As [Decision 061: Verify that a flow was followed from signed step records](../decisions/061-verify-flows-from-signed-step-records.md) proposes, not yet accepted, an Automa command may also run an OpenSpec-owned step such as archive as the effect of a flow transition and hand out the guidance for that step; OpenSpec still owns the step and its lifecycle.

## Judges are control points

A judge step is a control point in a workflow: the route stops until the judge answers. Today there are two in a change: plan approval after planning, and acceptance of the result before archive. Who answers is a setting of the control point, not part of the route: a person in spec-driven development, a judge agent in a factory, or a policy that decides automatically. The decision record is the same in each case, so traceability does not depend on who judged. An answer is bound to exactly what was judged; when the plan or the result changes afterwards, the answer no longer applies and the judge is asked again. [Decision 036: Present every decision point as an explicit decision request](../decisions/036-explicit-decision-requests.md) describes the requests.

## Keep every flow simple

A flow should be simple. A top-level flow shows a few large steps; a step that needs detail is a subflow, drawn as a box inside the box, on its own page. When a flow becomes complicated, the design is wrong, and the flow is split or rethought rather than extended. Every flow has a start and final states whose names say how it ended, such as `integrated` or `rejected`.

## Automa does not know who acts

A flow is followed by a person, an agent in any host, or a factory's orchestrator, and Automa treats them alike ([Decision 060: Stay ignorant of who does the work](../decisions/060-stay-ignorant-of-who-does-the-work.md)). It sees only what its own commands record and what is left in the repository, so the core uses mechanisms that do not depend on the actor: commands anyone can run, Git hooks and CI, and checks over the repository. A mechanism tied to one agent host is never required; a check never assumes that guidance was followed.

## One definition, many outputs

Each flow is defined once, on its own page, as a statechart in XState's machine format written as YAML. XState's format descends from the W3C SCXML standard, and its `meta` field carries Automa's own concepts: owner, judge, setting, trace and hook point. Everything else is derived from that definition:

| Output | Status |
|---|---|
| The Mermaid diagram on the same page, generated and never drawn by hand | Proven in the prototype; planned for every flow in 6.1 |
| A check that a change followed its flow | Proven in the prototype; planned as `automa flow check` in 6.4 |
| The agent guidance and the CLI's next step | Planned in 6.4 |
| The settings that choose branches, shown with `config list` | Planned in 6.4 |

## Verifying that a flow was followed

Automa checks a change against its flow from the traces its steps leave in the repository: decision records with their request and answer times, the commit that archives the change, and whether that commit is on the integration branch. The traces are replayed through the flow's statechart; a trace that comes in an order the flow does not allow is reported with the step that waited for something else. `decision check`, which checks today that acceptance came before integration, becomes one case of this.

Only steps that leave a trace can be verified, and each step says whether it leaves one or is guidance only. Replaying real history is also how a flow definition is reviewed: in the prototype, replaying an earlier change found two transitions that the first definition had missed.

## Where the loop is

Most spec-driven tools have "the loop" at their core. In Automa it belongs to OpenSpec: its apply process works through the tasks of a change, "implement tasks, loop until done or blocked", checking each task off as it goes. Automa attaches to that loop through the schema's apply instruction, which asks for each task to be tested before the next one starts (`testing.placement`). Around it sit Automa's own loops: findings in the evidence and closure review send the work back, limited by `review.maxRounds`, and a judge's `request-changes` or `revise` sends the result or the plan back. The outer loop, choosing the next change from the plan, becomes explicit with milestone 4b.

## Terms

| Term | Meaning |
|---|---|
| Flow | A lifecycle or a workflow, defined once as a statechart on its own page |
| Lifecycle | A fixed state diagram of one thing, changed only by its owner |
| Workflow | What a person or agent does; configuration shapes its branches |
| Subflow | A step of a flow that is a flow of its own, drawn as a box inside the box |
| Hook point | A place in OpenSpec where Automa may attach; the boundary to the change engine |
| Control point | A step where the route waits for a judge |
| Judge | Whoever answers a control point: a person, a judge agent or a policy. The judge is always the one who decides |
| User | A developer, typically a person, who uses Automa alone or as a member of a team that all use Automa. A solo developer is both user and judge |
| Owner | The product owner: someone who owns the product a project builds, and states its vision and goals; a product can have several. One person can be owner, user and judge at once |
| Automa maintainer | Someone who develops Automa itself. Older documents in this repository say "the owner" for the Automa maintainer |
| Trace | What a step leaves in the repository, from which a check can tell that it happened |
| Actor | Whoever does the work: a person, an agent or a factory's orchestrator. Automa does not tell them apart |
