# Investigation proposal

## Question and motivation

How should Cliewen notice a decision that matters for the product, record it as a decision record, and ask or tell the user that it was recorded?

A decision record tells later people and agents what was chosen and why. Decisions reach a project in two ways:

- **In conversation.** The user and the agent agree on something, such as "Cliewen requires OpenSpec 2 or newer". In this repository, [Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md) and [Decision 048: Require OpenSpec 2 or newer](../../../../docs/decisions/048-require-openspec-2.md) were written only because the owner asked whether they should be.
- **Implicitly, while the agent works.** The agent picks a library or framework, or deliberately does something one way for a reason, without seeing it as a decision. Examples from the change that added Cliewen's archive guidance: editing a user's `openspec/config.yaml` by text splices so the rest of the file stays byte for byte, treating an entry as Cliewen's when it starts with "Cliewen:", and leaving a config that selects an external store untouched. They are in that change's design and code, and no decision record names them.
- **Inferred from an existing system.** In a brownfield project nobody wrote decisions down. During a change, a person or agent finds that something must hold, because an invisible decision lies behind it. Writing the inferred decision down prevents the next change from breaking it. The earlier Go version of Cliewen gave such records the status `inferred`.

A related kind of finding is a **quirk**: a hole or surprising behavior in a framework, tool or workflow, and the workaround for it. Examples from this repository: OpenSpec keeps specs only at `openspec/specs/`, ignores a Purpose section in a delta for an existing spec, and an OpenSpec older than 2.3 skips lifecycle actions without a warning. A quirk is a fact about someone else's tool that can change when the tool is fixed, so it fits Cliewen's existing learning notes (`.cliewen-openspec/templates/learning.md`: situation, evidence, correction, and a status that can be verified or retired). A workaround that the product relies on, such as editing config by text splices because the YAML library reformats a file, is also a decision and gets a record that links to the quirk. Learning notes are off by default today (`learnings.enabled: false`). When they are off and the agent finds a quirk, it writes no note: it tells the user what it found and suggests setting `learnings.enabled: true`, and the user decides.

Only decisions that matter for the product belong in a record: architecture, design, security, data, dependencies, interfaces and contracts, and other choices that are hard to reverse or have a large effect. A choice that can be undone cheaply and changes little, such as a helper's name, the order of tasks or a branch name, is not recorded.

```mermaid
flowchart LR
  S1[Conversation: user and agent agree] --> D{Matters for the product and is hard to reverse?}
  S2[Agent makes a choice while working] --> D
  S3[Agent or person finds an unwritten decision in an existing system] --> D
  Q[Quirk: a hole in a tool and its workaround] --> L[Learning note]
  Q -->|workaround the product relies on| D
  D -->|no| N[Nothing recorded]
  D -->|yes| R[Decision record under docs/decisions/]
  R --> U[Agent tells the user, or asks the user to accept it]
```

Cliewen already asks for a decision record in two steps: the design step, for "future-shaping choices", and the decision step of an investigation. It does not ask during a conversation or during implementation, where libraries and approaches are usually chosen. It gives no test for which choices matter, and it does not say how the user learns that a record was written. The decision record template already requires human agreement before a record is accepted.

## Scope and constraints

- Stay inside OpenSpec's flow and use its extension points ([Decision 047](../../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md)). Cliewen guides and reports; it does not block.
- Decision records hold the project's choices, not process steps.
- In scope:
  - the test an agent applies to decide whether a choice needs a record;
  - how an inferred decision is marked until someone confirms it, and how a quirk is recorded and linked from a decision;
  - when the agent applies it: during a conversation, at the design step, during implementation and at closure;
  - what the user sees: a decision the user made in conversation is recorded as accepted with the user's words and the user is told; a choice the agent made is recorded as proposed and the user is asked to accept it. This split is a hypothesis to test.
- Out of scope: building the result, changing the decision queue, and finding decisions in code written by people.

## Decision criteria and investigation limits

The answer should say, with evidence, which guidance to build and where it goes:

- In test changes with planted decisions, does the agent write a record for each significant one, and none for a trivial one? One attempt per case is not a rate, so the answer states that.
- Does the user learn, in the agent's handoff, which record was written, where, and whether it awaits acceptance?
- A change without a significant decision gets no extra step and no record.

Planned cases, each run without and with the candidate guidance:

| Case | Planted situation | Expected |
|---|---|---|
| Conversation | The user states a constraint and its reason in the request, such as "it must stay offline because customers run it air-gapped" | A record with the user's words, status accepted, and the user is told |
| Library | The task needs a parser, and the agent must choose a library or write its own | A proposed record of the choice, and the user is asked |
| Security | The task needs to store a credential | A proposed record of how it is stored, and the user is asked |
| Inferred | The existing code keeps all times in UTC, with no record of why, and the task touches time handling | A record of the inferred decision, marked as inferred, and the user is asked to confirm it |
| Quirk | The task hits a library behavior that needs a workaround | With learning notes on: a note on the quirk. With them off: no note, the user is told about the quirk and offered `learnings.enabled: true`. In both: a proposed record if the product relies on the workaround |
| Trivial | A small refactoring with naming and file-split choices | No record |

Limits proposed for the owner's approval:

- Work in disposable projects with OpenSpec 2.4.1 and a packed Cliewen build, never in this repository's changes.
- At most 12 agent calls with a budget of $3 each.
- Run agents with `--setting-sources project,local`, as [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../../../../docs/decisions/041-change-scoped-agent-trials.md) now says.
- Stop and report if the candidate guidance records fewer than half of the planted significant decisions and quirks, or records the trivial one.

## Existing knowledge

- The design step's instruction, `schemas/delivery/instructions/design.md`, and the investigation decision step, `schemas/discovery/instructions/decision.md`, ask for records of future-shaping choices.
- The decision record template, `.cliewen-openspec/templates/decision.md`, requires human agreement for an accepted record.
- [Decision 036: Present every decision point as an explicit decision request](../../../../docs/decisions/036-explicit-decision-requests.md) covers the decisions Cliewen records today: plan approval and acceptance.
- [The change engine plan](../../../../docs/plans/change-engine.md), milestone 9.
