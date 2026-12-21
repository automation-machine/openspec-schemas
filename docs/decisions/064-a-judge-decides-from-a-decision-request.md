---
type: decision
category: architecture
status: accepted
---
# A judge decides from a decision request

Accepted by an Automa maintainer on December 20, 2026 ("ja, jeg accepterer").

## Context

A [judge](../glossary.md#who-is-who) is whoever decides at a control point: a person, a judge agent or a policy. A question asked in a conversation disappears with the session, and a factory cannot find or answer it. The vision asks that a judge always decides from structured input, whoever the judge is. Earlier records described the request, the review material and what an agreement covers in three places, and two of them assumed the judge is a person.

## Considered options

- **Ask in the conversation.** Nothing remains to audit, and only the agent in the session can answer.
- **A separate mechanism per kind of decision.** Plan approval, acceptance and flow findings would each have their own format and command.
- **One request format and one queue for every control point.** Chosen.

## Decision

**Every control point creates a decision request.** It holds a title a reader understands without knowing the identifier, the question, the options with the effect of each, the evidence, the risks, and a recommendation with its reason. Before it is sent, the author checks that an unfamiliar reader can understand the problem, the practical change and the decision needed.

**The judge answers through one command.** The answer records who answered, through what, and why. Automa does not tell a person in a terminal from an agent acting for a person or a factory's judge agent. The identity is declared, not verified.

**The project sets a policy for each point.** Each control point has a policy: `ask` waits for an answer, and `auto` decides when stated conditions hold. A new installation sets every point to `ask`. Today neither existing point defines conditions, so `auto` cannot be set yet, and the configuration says whether a point asks, not which person or agent answers. An automatic decision writes the same record with its reason and evidence. Sending anything outside the repository, such as reporting an issue upstream, is always a decision.

**An answer binds to what was judged.** Plan approval binds to the files of the plan, and acceptance binds to the tree that lands. A changed plan or result needs a new answer.

**The control points:**

| Control point | Where | What the answer authorizes |
|---|---|---|
| Plan approval | At the end of planning, once every planning artifact of the change's schema exists | Implementation of that plan, and nothing after it |
| Acceptance of the result | After verification and review, before archive | Archive and integration, as the project's integration setting says, without asking again |
| Flow findings | When the flow check reports findings ([Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md)) | Repair, waive with a reason, or revert. Planned; this point does not exist yet. |

A judge also decides outside control points, for example when accepting a decision record or choosing to prototype; those need no decision request.

Choosing the route is not a control point: the direct route leaves a record with its reason instead (Decision 062).

**No gate without a decision in it.** A step that needs no judgment gets no request. Before asking a person to do something by hand, the actor automates what the available tools allow, and asks only for the judgment, access or authority that remains. Missing access or failed automation is reported as a limit; it does not show that a task needs a person. Automation does not replace a person's own impression of the product, and it does not get around an authorization that is required. Manual steps are looked at again as tools improve.

**Observations keep their source.** What a person or an agent observed is recorded with who observed it, what was checked, on which version, and its limits. Details that are not known are marked unknown, examples are marked as examples, and an agent's observation is not presented as a person's. When later changes make an observation historical, it keeps the context it was made in. A note about an observation does not prove that it happened, and it does not count as automated verification. Observing that something works, accepting a change and authorizing a release are three different acts, and one does not imply another.

## Consequences

- A factory can list pending requests, answer them by policy or agent, and leave the same records as a person does.
- A judge is trusted: Automa recommends and records, and does not check the judge's choice against its own recommendation.
- Because identity is declared, a record shows who was named as answering. Projects that need more rely on their host's controls.
- Flow findings need a third decision point in the product; today only plan approval and acceptance exist.

## Related records

This record supersedes:

- [Decision 026: Make human review useful without routine approval gates](026-meaningful-human-review-and-verification.md). Its wording "human involvement" becomes the judge.
- [Decision 036: Present every decision point as an explicit decision request](036-explicit-decision-requests.md). Its `auto` policy for choosing the direct route is not carried over.

It carries two choices from records that other new records replace: that judge steps sit at phase boundaries, from Decision 042, and what an agreement authorizes, from [Decision 015: Keep combined investigation and delivery behind explicit agreement](015-combined-workflow-and-approval-boundaries.md). Decision 015 said that agreement to implement authorizes neither archive, push nor a pull request, and that still holds for plan approval. This record changes one point and replaces Decision 015's sentence on it: acceptance of the result now authorizes the archive and the integration together, by push or by pull request as the project's `acceptance.integration` setting says. This is how the installed closure guidance already works. Decision 015 itself stays accepted until its own rewrite in batch 3.

## Amendment: flow findings and the accepted change (December 21, 2026)

Accepted December 21, 2026, by an Automa maintainer ("ja, jeg accepterer"), from [the investigation design-the-trace-and-flow-check](../../openspec/changes/archive/2026-12-21-design-the-trace-and-flow-check/investigation.md), where a prototype was tried in six iterations against fifty-six scripted cases, runs by three agent hosts and five independent reviews.

- **The decision point for flow findings.** Its request names the commit that was checked and lists what the judge decides on. The answers are waive and revert. A waiver covers exactly what the request listed. Work without a record is let stand by its content in that commit, so work added afterwards is not covered; a finding about a step, a record or a decision is let stand by what it is about, so a later occurrence is a new finding. A revert takes out the listed paths and nothing else. Repair is not an answer: a direct change without a record is simply recorded afterwards, and a missing step of a tracked change cannot be recorded late.
- **Acceptance binds the change folder.** When the judge is asked to accept, the content of the change folder is noted, and from the judge's acceptance on the folder may not change except for its links. A change that a judge let stand without acceptance is held to the content the judge saw in the same way. The command that requests acceptance notes it.
- **A change without tasks has no plan approval, and may change documentation only.** Whether a change needs plan approval is read from its schema. A change whose schema has no tasks, such as Discovery, only investigates: anything it changes outside the documentation folder and Automa's two data files is a finding.
- **Asking again after the archive.** When the judge asks for changes after the archive, the actor makes them in place and writes the last record again, and the judge is asked once more.
