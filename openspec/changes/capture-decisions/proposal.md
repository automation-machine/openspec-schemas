# Investigation proposal

## Question and motivation

How should Cliewen notice a decision that nobody asked for, write it down, and tell the user that it was registered?

Today Cliewen records two kinds of decision: plan approval and acceptance of a result ([Decision 036: Present every decision point as an explicit decision request](../../../docs/decisions/036-explicit-decision-requests.md)). An agent also makes many smaller choices along the way, and nothing makes it say so. The owner's requirement, December 14, 2026: it is essential that Cliewen detects decisions, writes them down, and asks or informs the user that one was registered.

Examples from one session on this repository, each a choice that the plan did not make and the user did not hear about as a choice:

| Choice | Where it ended up | What the user saw |
|---|---|---|
| Edited the plan on `main` before the decision it depended on was accepted | The plan | "Fixed", without saying it depended on an acceptance |
| Ran `update` on this repository, which also rewrote two unrelated installed files | The commit | Only the intended config change was mentioned |
| Answered a judge request with a "ja" that was given to a different question | A decision file | Nothing, until the user asked |
| Chose a text prefix as the sign that a config entry belongs to Cliewen | The code and the archived design | The mechanism, but not the collision it allows |

```mermaid
flowchart LR
  subgraph Today
    A1[Agent meets a choice] --> A2[Agent decides alone] --> A3[Choice sits in code or a commit]
  end
  subgraph Wanted
    B1[Agent meets a choice] --> B2{Needs the user?}
    B2 -->|yes: ask| B3[User answers] --> B4[Recorded]
    B2 -->|no: inform| B4
    B4 --> B5[Handoff names it and where it is recorded]
  end
```

Cliewen already has places to record a decision: the "Durable Decisions" section of a change's `design.md`, decision records under `docs/decisions/` for choices that matter beyond one change, and the decision queue for choices that need the judge. Its guidance also says that ordinary replanning does not automatically need a decision record. What is missing is a way to notice the choice and to tell the user.

## Scope and constraints

- Stay inside OpenSpec's flow and use its extension points ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md)). Cliewen reports and guides; it does not block.
- Decision records hold a project's choices, not process steps. Where a choice is recorded must follow that.
- In scope:
  - what counts as a decision worth registering, and which kind needs the user's answer and which only a note;
  - how an agent recognizes one: guidance alone, a ledger kept with the change, or a check of the change against its plan;
  - where each kind is recorded and what the user sees in the handoff.
- Out of scope: building the result, changing the decision queue's format, and detecting decisions in code written by people.

## Decision criteria and investigation limits

The answer should say, with evidence, which approach to build and how it behaves:

- Of the choices an agent faces in a test change, how many does it name, with and without the candidate guidance? One attempt per case is not a rate, so the answer states that.
- A registered choice must end up in one place the user can find, and the handoff must name that place.
- The approach must add no step to a change that has no unplanned choice.
- If guidance alone leaves choices unnamed, the investigation tests the next approach on the same cases.

Limits proposed for the owner's approval:

- Work in disposable projects with OpenSpec 2.4.1 and a packed Cliewen build, never in this repository's changes.
- At most 8 agent calls with a budget of $3 each.
- Run agents with `--setting-sources project,local`, as [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../../../docs/decisions/041-change-scoped-agent-trials.md) now says.
- Stop and report if no approach names more than half of the planted choices after the second approach.

## Existing knowledge

- [Decision 036](../../../docs/decisions/036-explicit-decision-requests.md), [Decision 043: The judge chooses the route](../../../docs/decisions/043-the-judge-chooses-the-route.md) and the decision queue guide for what is recorded today.
- The delivery design template, `schemas/delivery/templates/design.md`, has a "Durable Decisions" section.
- [The change engine plan](../../../docs/plans/change-engine.md), milestone 9.
- [The plan approval and acceptance trial](../../../docs/testing/decision-guidance-agent-001.md) and [the archive operations trial](../../../docs/testing/archive-operations-agent-001.md) show how agents behave at the judge steps, and that they report open items when asked.
