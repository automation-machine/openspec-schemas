---
type: decision
category: architecture
status: proposed
---
# A judge decides from a decision request

<!-- Proposed by the agent in batch 1 of the rewrite of the decision records for Automa. An Automa maintainer accepts or changes it. -->

## Context

A [judge](../glossary.md#who-is-who) is whoever decides at a control point: a person, a judge agent or a policy. A question asked in a conversation disappears with the session, and a factory cannot find or answer it. The vision asks that a judge always decides from structured input, whoever the judge is. Earlier records described the request, the review material and what an agreement covers in three places, and two of them assumed the judge is a person.

## Considered options

- **Ask in the conversation.** Nothing remains to audit, and only the agent in the session can answer.
- **A separate mechanism per kind of decision.** Plan approval, acceptance and flow findings would each have their own format and command.
- **One request format and one queue for every control point.** Chosen.

## Decision

**Every control point creates a decision request.** It holds a title a reader understands without knowing the identifier, the question, the options with the effect of each, the evidence, the risks, and a recommendation with its reason. Before it is sent, the author checks that an unfamiliar reader can understand the problem, the practical change and the decision needed.

**The judge answers through one command.** The answer records who answered, through what, and why. Automa does not tell a person in a terminal from an agent acting for a person or a factory's judge agent. The identity is declared, not verified.

**The project says who judges each point.** Each control point has a policy: `ask` waits for an answer, and `auto` decides when stated conditions hold. A new installation sets every point to `ask`. An automatic decision writes the same record with its reason and evidence. Sending anything outside the repository, such as reporting an issue upstream, is always a decision.

**An answer binds to what was judged.** Plan approval binds to the files of the plan, and acceptance binds to the tree that lands. A changed plan or result needs a new answer.

**The control points:**

| Control point | Where | What the answer authorizes |
|---|---|---|
| Plan approval | At the end of planning, once every planning artifact of the change's schema exists | Implementation of that plan, and nothing after it |
| Acceptance of the result | After verification and review, before archive | Archive and integration, as the project's integration setting says, without asking again |
| Flow findings | When the flow check reports findings ([Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md)) | Repair, waive with a reason, or revert. Planned; this point does not exist yet. |

Choosing the route is not a control point: the direct route leaves a record with its reason instead (Decision 062).

**No gate without a decision in it.** A step that needs no judgment gets no request. Before asking a person to do something by hand, the actor automates what the available tools allow, and asks only for the judgment, access or authority that remains.

**Observations keep their source.** What a person or an agent observed is recorded with who observed it, what was checked, on which version, and its limits. An observation, an acceptance and a release authorization are three different things.

## Consequences

- A factory can list pending requests, answer them by policy or agent, and leave the same records as a person does.
- A judge is trusted: Automa recommends and records, and does not check the judge's choice against its own recommendation.
- Because identity is declared, a record shows who was named as answering. Projects that need more rely on their host's controls.
- Flow findings need a third decision point in the product; today only plan approval and acceptance exist.

## Related records

When accepted, this record supersedes:

- [Decision 026: Make human review useful without routine approval gates](026-meaningful-human-review-and-verification.md). Its wording "human involvement" becomes the judge.
- [Decision 036: Present every decision point as an explicit decision request](036-explicit-decision-requests.md). Its `auto` policy for choosing the direct route is not carried over.

It carries two choices from records that other new records replace: that judge steps sit at phase boundaries, from Decision 042, and what an agreement authorizes, from [Decision 015: Keep combined investigation and delivery behind explicit agreement](015-combined-workflow-and-approval-boundaries.md). Decision 015 said that archive needs its own authorization after implementation is agreed; that still holds, and acceptance is that authorization.
