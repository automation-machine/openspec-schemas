---
type: decision
category: product
status: accepted
---
# Record product decisions as decision records

## Context

Cliewen asked for decision records only at the design step and at an investigation's decision step. Agents also make and meet decisions in conversation, while implementing, and in existing code that nobody documented. [The decision capture investigation](../../openspec/changes/archive/2026-12-16-capture-decisions/investigation.md) found that without guidance an agent recorded none of them, including a credential stored on disk.

## Decision

An agent records a decision when it matters for the product: it shapes architecture, design, security, data, dependencies, interfaces or contracts, or is hard to reverse and costly to change. Choices that can be undone cheaply with little effect, and process steps, are not recorded.

| Source | Status of the record |
|---|---|
| The user states the decision, or answers the agent's question about it | `accepted`, quoting the user's words |
| The agent makes the choice while working | `proposed`, and the user is asked to accept it |
| The agent derives it from the existing system, where nobody wrote it down | `inferred`, naming the evidence, and the user is asked to confirm it |

At each OpenSpec step, the agent also reviews the conversation since the last record for decisions that were made there. A decision made in chat is then caught when the work becomes a change, and a requirement that embodies a decision is caught when the spec is written.

A quirk, a hole or surprising behavior in a framework, tool or workflow and its workaround, is a learning note. Learning notes are on by default, as the owner decided on December 16, 2026, and `update` turns them on in existing projects and says so. When a project has turned them off, the agent tells the user about the quirk and offers to turn them on. A learning note links to the change, plan item or milestone where it was found when there is one; otherwise it states where and how it was found, such as the file, command and date. A workaround the product relies on is also a decision.

The agent's handoff names each record it wrote or updated, with its status and path.

## Consequences

- Records reach people and agents who come later, also in brownfield projects.
- A change's `design.md` links to records instead of holding product decisions alone.
- A conversation that leads to no change needs no record. It may at most leave an idea or a to-do in the project's inbox for later.
- New projects get `learnings.enabled: true`, and `update` sets it in existing projects.

## Amendment: the judge accepts (December 20, 2026)

<!-- Proposed by the agent in batch 1 of the rewrite of the decision records for Automa. An Automa maintainer accepts or changes it. -->

Where this record says a decision is `accepted` when the user states, chooses or confirms it, and that the user is asked to accept a proposed record or confirm an inferred one, read the judge of the decision ([Decision 064: A judge decides from a decision request](064-a-judge-decides-from-a-decision-request.md)). In a project with one developer that is the user; in a factory it may be a judge agent. Accepting a decision record is not a control point and needs no decision request. The installed guidance and the record template still say "user" and are brought in line with the product change that follows. The rest of this record stands.
