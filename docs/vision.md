# Vision

## What the product is

Cliewen extends [OpenSpec](https://openspec.dev/) to help people and agents trace what a product does back to why it was built. It connects goals and decisions to specifications, implementation and evidence so a reviewer can see what changed, what supports each claim and what remains uncertain.

The long-term goal is to support the entire development phase, including work carried out by agents in a fully automated software factory.

## Whom it serves

Individual developers and teams use Cliewen to build and maintain software. Architects and reviewers need to understand the consequences of a change before accepting it. New contributors, agents and auditors need to recover the reasoning later, even if the original team and tools are gone.

## The problem

Agents can produce plausible changes faster than people can review them. A passing test tells a reviewer little if it checks the wrong behavior. When the reasons for a change disappear with a conversation, the next contributor has to guess which behavior was intentional.

## What it is for

The repository documentation is authoritative for product intent, decisions and expected behavior. Each change updates the documents it affects. Current specs describe accepted behavior, decision records preserve the reasons for important choices, and Git records how the documents evolved.

Cliewen aims to make the links from intent to acceptance criteria and evidence machine-checkable. For example, a project may require an export to omit private fields. A check can confirm that a linked test passed for the proposed revision. A reviewer still needs to judge whether the test examines the exported fields or merely checks that a file exists.

## In and out of scope

Cliewen supports development from vision and goals through architecture, design and specs to code, configuration, documentation and verification. An existing project should be able to adopt it one change at a time, marking inferred intent for review.

In a software factory, Cliewen provides the development workflow, checks and decision requests. The factory assigns and coordinates agents. Infrastructure, deployment and project scheduling are outside Cliewen's scope.

## Constraints on direction

- Build on [OpenSpec's conventions](decisions/023-openspec-native-planning-and-closure.md) through [custom schemas](architecture/README.md#technology-and-openspec-integration). Use the CLI for checks and decisions that schemas cannot express.
- Keep product knowledge in readable, documented formats that remain usable without either tool.
- Keep the work proportional to the change. A small correction should require only the context, documentation and checks it affects.
- Distinguish recorded claims, verified facts and judgments about whether the evidence is sufficient. State what remains unverified.
- The project decides who may judge intent and accept work. A person or an authorized agent can answer a [decision request](decisions/036-explicit-decision-requests.md). When policy allows an automatic decision, the record must still explain the outcome.

## What success looks like

- A reviewer can [explain the purpose of a change and identify gaps in the evidence](goals/accepted-work-is-traceable.md) without the original conversation.
- A team can start with one feature in an established project. A year later, [the documentation still reflects the team's intent](goals/docs-are-the-source-of-truth.md).
- A team can [remove Cliewen and OpenSpec](goals/knowledge-outlives-the-tool.md) and still explain why a behavior was accepted.

## Open questions

- As a repository grows, how can agents find enough context to avoid missing an important dependency?
- How can a project assess whether an automated reviewer is sufficiently independent of the agent that produced the work?
- How much effort does it take to keep the record accurate for a solo developer and for a factory making many changes at once?
