# Investigation proposal

## Question and motivation

What is Automa, and what must it be able to do? In particular: what does a run of a flow record, what is that record checked against, and how does a project answer "was the flow run, and was our intent followed?"

The owner restated the vision on December 20, 2026. Automa is flow-driven in the way CI is, which makes the work more deterministic and gives evidence a fixed place. It supports spec-driven development with OpenSpec and should work with Spec Kit, and it is more than that. It should serve a software factory, and in the long run a dark factory that runs without people in the loop. Code is generated from evidence. Everything is traced, on the direct route as well as the tracked one. A judge is a person or an agent, and so is a developer. It fits a solo developer and a team. Everything is a flow. The owner named the heart of Automa as the part that sets it apart from its predecessor: it is far more traceable, and it can check that flows were run and that the intent was followed.

Three observations in the repository show that this heart is not yet written down:

- [The vision](../../../../docs/vision.md) opened with "Automa extends OpenSpec" and did not mention flows. The owner confirmed the new text, which is part of this change, on December 20, 2026.
- [The investigation that piloted signed step records](../2026-12-20-pilot-flow-evidence-in-toto/decision.md) tested how a trace is protected against forgery before the project had defined what a trace holds for each route and what it is compared with. It ran only the tracked route.
- [Decision 043: Let the judge choose the route without a record](../../../../docs/decisions/043-the-judge-chooses-the-route.md) says the route choice is not recorded, and direct work leaves no Automa record today. The owner now asks that both routes are traced.

The owner added four points the same day:

- Everything is tracked, so a project can see why a change happened and how. The direct route may stay, but taking it must be recorded as a deliberate choice.
- Automa supports new and existing projects, and adopting it must be easy in both.
- A project can replace the spec-driven framework under Automa without changing its durable documentation, which stays in the project's documentation folder (`docsRoot`, `docs/` by default).
- The owner wants a proof of concept that Automa can work with traceable flows inside OpenSpec on OpenSpec's terms. If it cannot, the project considers not using OpenSpec.

The owner also stated that Automa must not depend on one agent harness, such as Claude Code, Copilot CLI, Codex CLI, Cursor or OpenCode, and should support most of them, and that the models agents run on should be reasoning ("thinking") models. The owner asked whether accepted specs should live under `<docsRoot>/specs` instead of `openspec/specs/` while OpenSpec is used.

The owner agreed that Automa's scope is the same work as spec-driven development, from intent to an accepted and integrated change, and that Automa is the layer that makes it verifiable, not a spec-driven framework itself. The owner expects to rewrite the decision records, many of which date from the predecessor, once the heart is defined.

Until the heart is defined, later work is built on a moving base: the plan's remaining milestones, the review of every decision record, and the guide and site.

## Scope and constraints

The investigation produces six results: five on paper with a worked example, and a proof of concept.

1. **The vision.** The owner confirms or corrects the draft in `docs/vision.md`. Only the owner states the vision; the agent asks and sharpens.
2. **What Automa must be able to do.** Each point of the owner's statement becomes a capability that can be checked, marked as working today, planned or open. Example: "both routes are traced" becomes "after a direct change lands, a project can list what was changed, by which run of which flow, and what evidence it carried".
3. **The trace model.** What one run of a flow records, step by step, for the tracked route and for the direct route: which steps leave a record, what the record holds, and where it lives. The model is unsigned.
4. **The check.** Two questions kept apart. *Was the flow run?* compares the trace with the flow definition. *Was the intent followed?* follows the links from goals and decisions to specs, acceptance criteria, evidence and code. For each, the investigation says what a command can decide and what stays a judge's call.
5. **Consequences.** A list of the plan milestones and decision records that the answers change. The list is the input to milestone 6.2 of [the change engine plan](../../../../docs/plans/change-engine.md); this change rewrites none of them.
6. **The proof of concept.** A throwaway prototype in this change folder runs both routes in a small fixture project with OpenSpec's own workflows, records the trace model from result 3 and checks it. It answers whether Automa can attach through OpenSpec's hook points alone, or needs to wrap or replace OpenSpec's commands, which [the pilot](../2026-12-20-pilot-flow-evidence-in-toto/decision.md) allowed without testing whether it was necessary.

The investigation also gives a recommendation on the scope question, for the owner to decide, and names every piece of durable documentation that does not live under `docsRoot` today, such as the accepted specs in `openspec/specs/`.

Constraints:

- [Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md) and [Decision 060: Stay ignorant of who does the work](../../../../docs/decisions/060-stay-ignorant-of-who-does-the-work.md) stand: one definition per flow, and no mechanism that depends on one agent host.
- [Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md) stands: the check reports, and the project enforces.
- The simplest model wins. Options are compared by how many special rules they leave, and a difference between the two routes needs a reason.

Out of scope: rewriting Automa itself; signing and key custody, so [Decision 061: Verify that a flow was followed from signed step records](../../../../docs/decisions/061-verify-flows-from-signed-step-records.md) stays proposed and its follow-up waits for the trace model; rewriting decision records; the guide and the site; product code; and building support for Spec Kit, where only what Automa needs from a change engine is named.

## Decision criteria and investigation limits

The investigation supports a decision when all of these hold:

1. The owner has confirmed the vision text.
2. Every point of the owner's statement maps to at least one capability with a status, and no capability lacks a point.
3. The trace model is worked through on two real cases from this repository: one archived tracked change and one direct commit. For each, the example shows the records the run would have left.
4. For every step in both examples, the check names what it compares and whether a command or a judge decides.
5. The same model covers a person, an agent and a factory, and a solo developer and a team, without a rule for any one of them.
6. The direct route is tracked as a deliberate choice, and the investigation says what replaces [Decision 043: Let the judge choose the route without a record](../../../../docs/decisions/043-the-judge-chooses-the-route.md).

The proof of concept shows that Automa works inside OpenSpec on OpenSpec's terms when all of these hold. The owner fixed them on December 20, 2026, with the additions marked below, and set a budget of about 15 dollars for agent runs:

7. **A tracked change leaves a complete trace.** A change that is proposed, applied and archived with OpenSpec's own workflows leaves a trace that the check accepts, and no OpenSpec command is replaced.
8. **A direct change leaves a record of the choice.** The check accepts it and can show why the change happened.
9. **Gaps are reported.** An archive without acceptance, a skipped step and a commit that belongs to no run are each reported by the check. Added by the owner: the report reaches a judge as structured input, because a judge always decides from a decision request.
10. **The result does not depend on the actor.** A scripted run that plays a person and a run by at least one agent host give the same results.
11. **The attachment is listed.** Every place where Automa attaches to OpenSpec is a hook point, or the investigation names the exception and what it costs. A trace that needs OpenSpec's commands wrapped or replaced counts against staying on OpenSpec. The owner decides whether to stay on OpenSpec from this result.
12. **Adoption is easy.** The fixture starts as an existing project with code and no specs, and the first tracked change needs no preparation beyond `automa init`. Added by the owner: in an existing project Automa establishes everything that is missing for the project to be Automa compliant, such as the documentation folder, the vision and the goals.

Limits, proposed by the agent for the owner to adjust: results 1 to 5 are analysis and a worked example; the proof of concept is a throwaway prototype with scripted runs and a few agent runs, within a budget the owner sets; one review by an agent in a clean context before the owner judges; and the investigation stops and asks the owner whenever an answer would state or change the vision.

## Existing knowledge

- [Flows: the backbone of Automa](../../../../docs/architecture/flows.md) explains lifecycles, workflows, judges as control points and the replay of traces through a statechart.
- [The investigation that prototyped the flow format](../2026-12-18-prototype-flow-format/decision.md) replayed four real changes from the traces that exist today and listed the steps that leave none.
- [The investigation that piloted signed step records](../2026-12-20-pilot-flow-evidence-in-toto/decision.md) showed that commands can own transitions and write one record per step, and that a gate can reconcile the log with the repository. Those findings are candidates for the trace model; the signing layer is not.
- [Decision 008: Treat evidence as core without overstating what it proves](../../../../docs/decisions/008-evidence-is-core-and-has-explicit-limits.md) and [Decision 019: Use spec-driven development with evidence-first verification](../../../../docs/decisions/019-evidence-first-verification.md) describe the evidence that exists today for acceptance criteria.
- [Decision 036: Present every decision point as an explicit decision request](../../../../docs/decisions/036-explicit-decision-requests.md) gives the judge steps their records.
- [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](../../../../docs/decisions/058-keep-openspec-a-replaceable-change-engine.md) is the starting point for what Automa needs from a change engine.
- The goals [Reviewers can trace accepted behavior to intent and evidence](../../../../docs/goals/accepted-work-is-traceable.md), [Repository documentation keeps product intent current](../../../../docs/goals/docs-are-the-source-of-truth.md) and [Product knowledge outlives the tools](../../../../docs/goals/knowledge-outlives-the-tool.md) are what the capabilities are measured against.
