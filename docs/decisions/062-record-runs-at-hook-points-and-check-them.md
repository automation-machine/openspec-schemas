---
type: decision
category: architecture
status: accepted
---
# Record every run at the change engine's hook points and check it against the repository

Accepted by the owner on December 20, 2026 ("ja"), from [the investigation that defined the heart of Automa](../../openspec/changes/archive/2026-12-20-define-the-heart-of-automa/decision.md).

## Context

The owner's vision of December 20, 2026 makes one check the heart of Automa: was the flow run, and was our intent followed? Every change must be tracked, on the direct route as well as the tracked one, whoever does the work, and Automa must work inside OpenSpec on OpenSpec's terms or the project considers another change engine. The investigation `define-the-heart-of-automa` tested a trace model with a script, Claude Code, Codex CLI and OpenCode in a project that had code and no specs.

## Considered options

- **Reconstruct the route from artifacts.** No records are written. The order of steps rests on timestamps and on which commits survive a merge, and a direct change leaves no reason.
- **Let Automa commands own the transitions,** as [Decision 061: Verify that a flow was followed from signed step records](061-verify-flows-from-signed-step-records.md) proposes. Complete, but Automa wraps OpenSpec's commands, and anyone who uses OpenSpec the normal way is outside the flow.
- **Record at the hook points and reconcile.** Chosen: it wraps no OpenSpec command and has no rule for one kind of actor.

## Decision

- **A run is one piece of work going through one flow.** Every change belongs to a run. Both routes are runs of the change flow.
- **One record per step, written by an Automa command.** The command notes what the repository shows at that moment: the state of the change, the judge's answers, the tasks and the paths that differ from the integration branch. It does not take the actor's word. Records live in the repository, one file per run, and each holds a digest of the record before it.
- **The tracked route is recorded at the change engine's hook points.** With OpenSpec these are its lifecycle hooks: `init` and `update` attach an action to each, and OpenSpec hands the instruction to the actor. Automa wraps and replaces no OpenSpec command.
- **The direct route stays and leaves one record** with the reason for the change and the paths it changed, so taking it is a recorded choice. [Decision 043: Let the judge choose the route without a record](043-the-judge-chooses-the-route.md) dropped the record for three reasons: it repeats a choice already made, CI cannot see what it would protect, and it produces files nobody reads. The owner's requirement that every change says why it happened outweighs them: the record now holds the reason and the paths, which nothing else holds, the flow check reads it, and the cost is one small file per direct change.
- **A flow check compares a range of commits with its records and with the repository.** It reports work that no run recorded, steps that are missing or out of order, steps taken before the judge answered, and whatever the repository shows that no record explains. It reports with an exit code, and enforcement stays the project's choice ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](047-report-and-guide-enforcement-is-the-projects.md)).
- **Findings reach a judge as a decision request,** because a judge always decides from structured input.
- **The trace is unsigned at first.** It shows edits to earlier records of a run. It does not protect the last record, the single record of a direct run or records removed from the end, and it does not stop a forged one. Signing is a later layer over the same records.

## Consequences

- A project can see why each change happened and how, including small direct ones.
- A record depends on the actor following the change engine's instruction at the right moment. A skipped record leaves the trace incomplete; the check reports it and a judge decides. A record written late is caught only where the repository still shows it.
- Work after the archive, such as learning notes, has no hook and needs a run of its own.
- The check compares paths and not content, and it cannot tell whether a change serves a goal.
- A change engine must offer three things: a change whose state is visible in the repository, hook points that hand the actor an instruction at create, apply and archive, and accepted specs in readable files.
- The acceptance check must let the trace change after acceptance, and Automa needs a decision point for flow findings.

## Related records

- Supersedes [Decision 043: Let the judge choose the route without a record](043-the-judge-chooses-the-route.md).
- Amends [Decision 048: Require OpenSpec 2 or newer](048-require-openspec-2.md): lifecycle actions need OpenSpec 2.3.
- Amends [Decision 044: Keep the vision and goals in known places](044-vision-and-goals-in-known-places.md) where adoption drafts a missing vision and goals.
- Amends [Decision 045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance](045-attach-cliewen-steps-to-openspec-operations.md): lifecycle actions carry the trace.
- Makes the amendments of December 20, 2026 to [Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md), [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](058-keep-openspec-a-replaceable-change-engine.md) and [Decision 060: Stay ignorant of who does the work](060-stay-ignorant-of-who-does-the-work.md) unnecessary: Automa commands do not need to wrap OpenSpec-owned steps or hand out step guidance.
- Changes what [Decision 061: Verify that a flow was followed from signed step records](061-verify-flows-from-signed-step-records.md) builds on: its signing applies to these records, and commands do not own the transitions.

## Amendment: what the flows settled (December 20, 2026)

<!-- Proposed by the agent from the investigation establish-the-change-flows, from choices an Automa maintainer made on December 20, 2026 while the flows were reviewed. An Automa maintainer accepts or changes it. -->

Writing the flows under [docs/flows](../flows/README.md) settled four points of this record.

- **Bookkeeping is not work.** A record explains the work of a run: code, tests, specs, documentation and the project's configuration. Decision files, review records, the trace and the run's own change folder are Automa's bookkeeping; they may be written at any step and need no record to explain them. Lessons and plan updates are work, so they are written before acceptance and not after the archive. The rule that work after the archive needs a run of its own stands.
- **The last record explains the run.** Each record notes every path that differs from the integration branch, so the last record also explains work done between earlier records. A record can repeat when OpenSpec hands out a hook again.
- **Where the flow check runs.** In closure, before a tracked change is integrated, and wherever the project chooses. It does not run on the direct route, which stays one command: the record. A direct change without a record is found from the repository alone: the commits on the integration branch after the newest record are the ones without one.
- **The action at `change.create.before`** has the actor clean up finished work. `init` and `update` attach it with the five record actions, all in `auto` mode. The action at `change.apply.before` writes its record only when the plan is approved; otherwise the actor asks for approval and stops.
