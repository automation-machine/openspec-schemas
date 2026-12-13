# Vision

> **Suggestion.** An agent sharpened the owner's words from December 13, 2026. The owner has not confirmed this wording.

## What the product is

An extension of [OpenSpec](https://openspec.dev/) that carries a software product through its whole development phase: from vision and goals, through decisions, architecture and design, to generated code, configuration and documentation. It adds the evidence and traceability that OpenSpec does not provide on its own. It works through OpenSpec's [custom schemas](https://openspec.dev/docs/customize-schemas), which define the artifacts a change produces, their order and their instructions, and adds its own commands only where a schema cannot reach, such as decisions, acceptance and evidence checks. Ultimately it runs inside a software factory, where agents carry out the work from intent to code.

## Whom it serves

Single developers and teams who use OpenSpec, and ultimately software factories, up to fully automated ones. The owner uses it on this repository first.

## The problem

Agents produce plausible work faster than people can check it, and the reasons behind that work live in conversations that disappear. A year later nobody can say which parts of the product were wanted, which decisions shaped them, or whether they work. The knowledge is also locked into whichever tool produced it.

## What it is for

The repository's documentation is the single source of truth:

- the vision and goals;
- decision records for every important choice about the product, such as its architecture, frameworks and ways of working;
- architecture described with the top levels of the C4 model, system context and containers, which Cliewen recommends but does not require; lower levels change quickly and stay out of the durable documentation;
- design documents;
- accepted specs with acceptance criteria and the evidence that they hold.

Every change creates or updates the documentation it affects, so the documentation stays current. All of it is plain Markdown in the repository, so a project can move away from OpenSpec and keep everything essential.

## In and out of scope

In scope: the development phase, ultimately all of it: intent, decisions, architecture, design, specs, generated code, configuration and documentation, and the evidence that accepted behavior works.

Out of scope: infrastructure and deployment, and deciding whether the intent is right, which only the judge can do.

## Constraints on direction

- Build on OpenSpec through its own conventions ([Decision 023: Extend OpenSpec through its conventions](decisions/023-openspec-native-planning-and-closure.md)), without depending on it for anything a project must keep.
- Follow OpenSpec's choice of language, runtime and distribution: TypeScript on Node.js, installed with npm, on the platforms OpenSpec supports.
- Ceremony stays proportional to what changes.
- Nothing that has not been verified is presented as verified.
- Agents prepare the work, and a judge decides. Without a software factory the judge is usually a person; in a fully automated factory it is usually a specialized agent. Cliewen treats both the same way: it asks, and records the answer ([Decision 036: Present every decision point as an explicit decision request](decisions/036-explicit-decision-requests.md)).
