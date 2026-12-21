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

## Amendment: the mechanism, as a prototype showed it works (December 21, 2026)

Accepted December 21, 2026, by an Automa maintainer ("ja, jeg accepterer"), from [the investigation design-the-trace-and-flow-check](../../openspec/changes/archive/2026-12-21-design-the-trace-and-flow-check/investigation.md), where a prototype was tried in six iterations against fifty-six scripted cases, runs by three agent hosts and five independent reviews.

[The trace and the flow check](../architecture/trace.md) describes the mechanism and its limits. It settles what this record left open and changes four of its points.

- **A record notes content, not only paths.** For each work path that differs from the integration branch it notes the Git hash of the content now and of what the path held before. It also notes the rules in force for the change, read from the commit the run started from: whether its schema has tasks and where the documentation lives.
- **The check reads one commit, not a range.** Every work path that differs from a baseline commit must hold content that a record saw, or a clean merge of recorded changes that started from the same content; every run must have built on explained content; every tracked change must have followed its route; and every change folder must be what the judge accepted. In a clone with the full history the answer does not depend on the clone, on the order of integration or on which commits survive a merge.
- **What is work.** Everything except the trace's own files, decision files, review records and a change's own folder. The files Automa installs are work, so `init` and `update` record what they write. A change's folder is frozen once the judge accepts; only its links may change.
- **The direct route** is carried to the actor by a block that Automa manages in the project's agent file. A direct record can be written afterwards for one commit.
- **A judge's waiver is a record** that notes the content the judge let stand, and a revert takes out only what the judge's request listed. This replaces the earlier wording that a check "reconciles" and that a missing record cannot be repaired: for a direct change it can.
- **The record command refuses** to record the start of apply on a plan that is not approved.

The rule that work after the archive needs a run of its own stands. So does the limit that the trace is unsigned and does not stop a forged record.
