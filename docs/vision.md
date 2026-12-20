# Vision

## What the product is

Automa runs software development as flows. A flow defines the steps of a piece of work, their order and the points where a judge decides, in the way a CI pipeline defines a build. Each run leaves a trace, so a project can check afterwards that the flow was followed and that the work matches the intent behind it.

That check is the heart of Automa: was the flow run, and was our intent followed? A reviewer can see what changed, what supports each claim and what remains uncertain.

Automa supports spec-driven development on top of tools such as [OpenSpec](https://openspec.dev/), which is the change engine it uses today, and it should work with others such as Spec Kit. Automa covers the same work as spec-driven development, from intent to an accepted and integrated change. It is not a spec-driven framework itself: it is the layer that makes that work verifiable, and the flows, the traces and the evidence are Automa's own.

The long-term goal is a software factory in which agents carry out the whole development phase, ending in a dark factory that runs without people in the loop.

## What sets Automa apart

- **Everything is a flow.** Work that Automa supports is described as a flow, never as loose guidance. Flows make the work more deterministic and give evidence a fixed place to attach.
- **Everything is tracked.** A project can see why a change happened and how. The direct route stays for small work, and it is tracked too, so the record shows that taking it was a deliberate choice. The trace links goals and decisions to specs, implementation and evidence.
- **Code is generated from evidence.** What must be shown is agreed before the code is written, and the evidence decides whether the code is accepted.
- **A judge is a person or an agent.** The project decides who may judge at each control point.
- **A developer is a person or an agent.** Automa treats them alike. It does not depend on one agent harness, such as Claude Code, Copilot CLI, Codex CLI, Cursor or OpenCode, and supports most of them. It expects agents to run on reasoning ("thinking") models.
- **It fits a solo developer and a team.** The same flows serve one person and many.
- **It fits a new project and an existing one.** Adopting Automa is easy in both. In an existing project, Automa establishes what is missing, such as the documentation folder, the vision and the goals.
- **The change engine can be replaced.** A project can swap the spec-driven framework under Automa for another without changing its durable documentation. Durable documentation stays in the project's documentation folder, `docs/` by default.

## Whom it serves

Individual developers and teams use Automa to build and maintain software. Architects and reviewers need to understand the consequences of a change before accepting it. New contributors, agents and auditors need to recover the reasoning later, even if the original team and tools are gone.

## The problem

Agents can produce plausible changes faster than people can review them. A passing test tells a reviewer little if it checks the wrong behavior. When the reasons for a change disappear with a conversation, the next contributor has to guess which behavior was intentional.

## What it is for

The repository documentation is authoritative for product intent, decisions and expected behavior. Each change updates the documents it affects. Current specs describe accepted behavior, decision records preserve the reasons for important choices, and Git records how the documents evolved.

Automa aims to make the links from intent to acceptance criteria and evidence machine-checkable. For example, a project may require an export to omit private fields. A check can confirm that a linked test passed for the proposed revision. A reviewer still needs to judge whether the test examines the exported fields or merely checks that a file exists.

## In and out of scope

Automa supports development from vision and goals through architecture, design and specs to code, configuration, documentation and verification. An existing project should be able to adopt it one change at a time, marking inferred intent for review.

In a software factory, Automa provides the development workflow, checks and decision requests. The factory assigns and coordinates agents. Infrastructure, deployment and project scheduling are outside Automa's scope.

## Constraints on direction

- Build on [OpenSpec's conventions](decisions/063-build-on-a-change-engine-through-its-hook-points.md) through [custom schemas](architecture/README.md#technology-and-openspec-integration). Use the CLI for checks and decisions that schemas cannot express.
- Keep product knowledge in readable, documented formats that remain usable without either tool.
- Keep the work proportional to the change. A small correction should require only the context, documentation and checks it affects.
- Distinguish recorded claims, verified facts and judgments about whether the evidence is sufficient. State what remains unverified.
- The project decides who may judge intent and accept work. A person or an authorized agent can answer a [decision request](decisions/064-a-judge-decides-from-a-decision-request.md). When policy allows an automatic decision, the record must still explain the outcome.

## What success looks like

- A reviewer can [explain the purpose of a change and identify gaps in the evidence](goals/accepted-work-is-traceable.md) without the original conversation.
- A project can [check that every change followed its flow](goals/every-change-follows-its-flow.md), whoever did the work.
- A team can start with one feature in an established project. A year later, [the documentation still reflects the team's intent](goals/docs-are-the-source-of-truth.md).
- A team can [remove Automa and OpenSpec](goals/knowledge-outlives-the-tool.md) and still explain why a behavior was accepted.

## Open questions

- As a repository grows, how can agents find enough context to avoid missing an important dependency?
- How can a project assess whether an automated reviewer is sufficiently independent of the agent that produced the work?
- What exactly does a trace record for the direct route and for the tracked route, and what does the check compare it with?
- What does Automa need from a change engine, so that Spec Kit or another tool can take OpenSpec's place?
- How much effort does it take to keep the record accurate for a solo developer and for a factory making many changes at once?
