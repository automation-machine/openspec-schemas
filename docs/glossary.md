---
type: reference
---
# Glossary

The words Automa uses, each defined once. Guides, architecture pages and decision records link here instead of defining a term again. Words that belong to OpenSpec are listed last with a link to OpenSpec's own documentation.

## Who is who

These are roles. One person can hold several of them, and a text still says which role it means.

| Term | Meaning |
|---|---|
| Owner | The product owner: someone who owns the product that a project builds, and states its vision and goals. A product can have several owners. |
| User | A developer, typically a person, who uses Automa alone or as a member of a team that all use Automa. |
| Judge | Whoever decides: a person, a judge agent or a policy. At a control point the judge decides from a decision request; a judge also decides smaller things outside one, such as accepting a decision record. The judge is always the one who decides. A solo developer is user and judge of the same work. |
| Actor | Whoever does the work: a person, an agent or a factory's orchestrator. Automa does not tell them apart. |
| Automa maintainer | Someone who develops Automa itself. The word keeps them apart from the owners of the products that Automa's users build. Documents written before December 20, 2026 say "the owner" for the Automa maintainer. |

Example: in a team of three, one developer writes a change (actor and user), a colleague accepts the result (judge), and the person who set the product's goals is its owner. A solo developer is all of these.

## Flows

| Term | Meaning |
|---|---|
| Flow | A lifecycle or a workflow, defined once as a statechart on its own page. Automa is built around its flows the way a build is built around a CI pipeline. |
| Lifecycle | A fixed state diagram of one thing, such as a change or a decision request. Only its owner changes it, in a new version. |
| Workflow | What an actor does. A workflow moves things through their lifecycles, and configuration chooses its branches. |
| Subflow | A step of a flow that is a flow of its own, drawn as a box inside the box. |
| Control point | A step where the flow waits for a judge. A change has two today: plan approval and acceptance of the result. |
| Decision request | What a judge decides from: a title, a question, the options with their effects, evidence, risks and a recommendation. |
| Route | The way a piece of work goes through the change flow: *direct* for small work, *tracked* for work that goes through a change with a plan. Both will be recorded; today only the tracked route leaves decision files. |

## Tracing

| Term | Meaning |
|---|---|
| Run | One piece of work going through one flow. Every change belongs to a run. |
| Record | One entry in a run's trace, written by an Automa command. It notes what the repository shows at that step and does not take the actor's word. |
| Trace | The records of a run, kept in the repository. From it a check can tell which steps happened and in what order. |
| Flow check | The check that compares a range of commits with its records and with the repository. It reports work that no run recorded and steps that are missing or out of order. Planned as `automa flow check`. |
| Work | What a project owns and a run changes: code, tests, specs, documentation and the project's configuration. Every piece of work belongs to a run and is explained by a record. |
| Bookkeeping | What Automa writes about a run: decision files, review records and the trace itself. Bookkeeping is not work and needs no record to explain it. |
| Evidence | What shows that an acceptance criterion holds for the revision under review, such as a test result linked to the criterion. Evidence supports a judge's decision; whether it is sufficient is the judge's call. |
| Acceptance criterion | A scenario in a spec that states one checkable behavior. Its acceptance ID, such as `PRICE-001`, links it to tests and evidence. |

## Projects and documentation

| Term | Meaning |
|---|---|
| Change engine | The spec-driven framework under Automa that owns changes and specs. Today it is OpenSpec, and it can be replaced. |
| Hook point | A place where the change engine lets Automa attach, such as OpenSpec's schemas, operations guidance and lifecycle hooks. Hook points are the boundary between Automa and the change engine. |
| Durable documentation | What a project keeps: the vision, goals, decision records, guides and learnings under `docsRoot`, which is `docs/` by default. It does not change when the change engine is replaced. |
| Vision | What the product is, whom it serves and what is in and out of scope. The owner states it. |
| Goal | An outcome the owner wants, with who wants it, why, and what success looks like. |
| Decision record | A choice that matters for the product, with its reasons. It is `proposed` until a judge accepts it. |
| Existing project | A project that had code before it adopted Automa, also called brownfield. A new project is also called greenfield. |
| Automa compliant | A project that has everything Automa expects: the change engine, Automa's installation with its hook points attached, a vision, goals, decision records and at least one accepted spec. Planned: Automa reports what is missing. |
| Software factory | A setup where agents carry out development and a judge may be an agent. In a dark factory no person is in the loop. |

## OpenSpec's words

Automa uses these as OpenSpec defines them. See [OpenSpec's documentation](https://openspec.dev/) for detail.

| Term | In short |
|---|---|
| Change | A folder under `openspec/changes/` that holds the plan for one piece of work: a proposal, spec changes, a design and tasks. |
| Spec | The accepted behavior of one capability, in `openspec/specs/`. |
| Capability | A named area of behavior that owns one spec. |
| Schema | The definition of which artifacts a change has and in what order. Automa supplies Delivery, Discovery and Combined. |
| Apply | Implementing the tasks of a change. |
| Archive | Closing a change: its spec changes are merged into the accepted specs and its folder moves to the archive. |
| Lifecycle hook | A named point in OpenSpec's create, apply and archive operations where a project can attach an instruction for the actor. |
