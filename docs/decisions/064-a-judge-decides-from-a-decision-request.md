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

## Amendment: what the flows settled (December 20, 2026)

<!-- Proposed by the agent from the investigation establish-the-change-flows, from choices an Automa maintainer made on December 20, 2026 while the flows were reviewed. An Automa maintainer accepts or changes it. -->

Writing the flows under [docs/flows](../flows/README.md) settled six points of this record.

- **A change without tasks has no plan approval.** For a schema that tracks no tasks, such as Discovery, the planning artifacts are the result, and the judge sees them at acceptance.
- **Asking again.** When what a judge approved or accepted changes before it lands, the judge is asked again and the flow waits where it is. After the archive a requested change is new work, with a run of its own.
- **One review before a judge is asked.** The request and what it covers are reviewed in a clean context, a fresh context that sees only the repository and the draft of the request. Its result is a review record that the request names. If the agent host offers no clean context, the request says so and the flow goes on. This replaces the review at closure, and `features.review` turns it off.
- **The status of a change's decision artifact is not a decision of its own.** In a Combined change plan approval binds `decision.md`, and in a Discovery change acceptance does. The Combined schema no longer stops while that file says `proposed`.
- **Choosing the route is the actor's assessment.** The record of the direct route states the reason, so a judge can see afterwards that the route was chosen deliberately.
- **Flow findings in closure are waived or reverted.** Repair is not offered there, because a missing record of an earlier step cannot be written afterwards. Revert means the work does not stay on the integration branch: before integration it is not integrated and the flow ends as rejected; after integration a commit takes it out, as a direct run with its own record.
