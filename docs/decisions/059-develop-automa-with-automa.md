---
type: decision
category: process
status: accepted
---
# Develop Automa with Automa, with the same experience as its users

## Context

This repository installs Automa and uses it to develop Automa. Rules for how work is done, such as reviewing a change in a clean context before the judge or writing down what was agreed in conversation, were added to `AGENTS.md`. Those rules reach only this repository. A project that installs Automa does not get them, so the experience here differs from the one Automa's users get, and using Automa on itself no longer shows how Automa works for them.

[Decision 016: Serve user projects with a clear boundary for maintainer tooling](016-user-projects-and-maintainer-tooling.md) keeps maintainer tools out of user requirements. This decision covers the other direction: rules about how work is done must not stay in maintainer files.

## Decision

The owner decided on December 19, 2026 that both of these hold, and that agents keep them apart:

- **We develop Automa with Automa.** This repository installs Automa like any project, and its changes go through OpenSpec's workflows and Automa's installed guidance instead of around them, so that gaps in Automa show up here first.
- **Users get the same experience as we do.** Developers and teams who install Automa get the same flows, guidance and checks that this repository uses.

So:

- A rule about how work is done belongs in the product: in Automa's flows, schemas, installed guidance or CLI, where `init` and `update` deliver it to every project.
- `AGENTS.md` and the maintainer documentation hold only what concerns maintaining Automa itself, such as the release procedure, the language of the repository and how Automa's own flows are changed.
- When this repository needs a rule before the product has it, the rule may stand in `AGENTS.md` for a while, marked as temporary and naming the plan item that moves it into the product. The difference is then visible and has an end.

## Consequences

- The capture of what is agreed in conversation and the clean-context review before a judge are product work in milestone 6.1 of [the change engine plan](../plans/change-engine.md). Until then they stand in `AGENTS.md` as temporary rules.
- Agents in this repository drive changes through OpenSpec's workflows and `openspec instructions`, including `explore` for open design conversations, rather than writing change artifacts by hand.
- When a new rule comes up, the first question is whether it is product behavior or a maintainer matter.
