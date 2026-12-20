---
type: decision
category: architecture
status: accepted
---
# Stay ignorant of who does the work

## Context

Automa serves people, AI agents in any host, and the orchestrators of a software factory. [Decision 053: Make every feature look the same in every agent](053-features-look-the-same-in-every-agent.md) asks for the same experience in every agent, and the [vision](../vision.md) leaves the assignment and coordination of agents to the factory. Research into how others keep an agent to a workflow found mechanisms tied to one host, such as hooks that a single agent host runs before a tool call. Building on them would make Automa work differently depending on who acts.

## Decision

The owner decided on December 19, 2026 that Automa is agent-ignorant:

- Automa does not know or care who or what does the work. A person, an agent in any host and a factory's orchestrator are treated alike.
- Automa observes two things: what its own commands record, and what is left in the repository. Both are the same for every actor.
- Mechanisms in the core are therefore independent of the actor: commands that anyone can run, Git hooks and CI, which run whoever commits or pushes, and checks over the repository.
- Mechanisms tied to one host or agent are not part of the core, and no flow or check depends on them. If such a mechanism is ever offered, it is an optional adapter that adds convenience and nothing the core relies on.
- Guidance for agents is plain text, delivered through OpenSpec's extension points and readable by any agent. A check never assumes that the guidance was followed; it looks at the evidence.

## Consequences

- Verifying that a flow was followed is a check over repository evidence, and it works the same for a person, an agent or a factory.
- Recording happens as a side effect of Automa's commands and through Git hooks and CI, never through a feature of a particular agent host.
- The research into how others verify workflows, planned in [the change engine plan](../plans/change-engine.md), studies host-specific mechanisms for what they teach, but the candidates for Automa's core are limited to actor-independent ones.
- A declared label such as the `via` of a decision answer says how the answer arrived. It is not a way for Automa to behave differently per actor.

## Amendment: guidance from Automa commands (December 20, 2026)

Withdrawn the same day by [Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md): OpenSpec hands out the instruction at each lifecycle hook, so Automa commands neither wrap OpenSpec-owned steps nor hand out step guidance. The text below is kept for history.

The owner decided on December 20, 2026, from the investigation `pilot-flow-evidence-in-toto`: guidance for a flow step may be plain text handed out by an Automa command for that step, with a receipt, as [Decision 061: Verify that a flow was followed from signed step records](061-verify-flows-from-signed-step-records.md) proposes, as well as through OpenSpec's extension points. The rest of this decision stands: commands, Git and CI stay actor-independent, and a check never assumes that the guidance was followed.

## Amendment: commands and checks, no Git hooks or shipped CI (December 20, 2026)

<!-- Proposed by the agent in batch 1 of the rewrite of the decision records for Automa. An Automa maintainer accepts or changes it. -->

This record names "commands that anyone can run, Git hooks and CI" as the mechanisms of the core, and says recording happens through Git hooks and CI. Automa installs no Git hook and ships no CI ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](047-report-and-guide-enforcement-is-the-projects.md)). The mechanisms of the core are commands that anyone can run and checks over the repository; recording happens through Automa's commands at the change engine's hook points ([Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md)). A project may run the checks in its own CI or Git hooks. The rest of this record stands.
