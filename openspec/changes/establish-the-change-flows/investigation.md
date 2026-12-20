# Investigation

The flows of the OpenSpec layer and the change core are written as fourteen statecharts on eight pages under [docs/flows](../../../docs/flows/README.md). This page says how they were checked, what the checks found, what differs between today and the target, and which questions the flows raised.

## Alternatives

**One tracked flow or three.** Delivery, Discovery and Combined could each have their own flow. They differ in one thing that matters to the route: whether the change has tasks to implement. One flow with that single condition was chosen. Discovery then skips plan approval and implementation, because its planning artifacts are its result; the difference has a reason and needs no second flow.

**Subflows by reference or nested.** XState can nest states inside a state. A reference to a flow on its own page was chosen instead (`subflow: closure`), because closure and the flow check are each used from two places, and a page stays short. The scripts replace a referenced step by the subflow's states before a replay.

**What a step without a trace means for a replay.** A replay could demand an event for every step, or stop at the first step that leaves nothing. Here a step marked `trace: none` names the event that leaves it (`next`), and the replay walks through it. A step that leaves a record or a decision waits for it.

## Sources and observations

- **OpenSpec 2.4.1, installed.** Its twelve workflows, six lifecycle hooks and the steps of its create, apply and archive skills. The create hook `change.create.completed` comes before any artifact; apply handles `change.apply.completed` only when all tasks are done; no hook follows `change.archive.completed`.
- **The three installed schemas.** Delivery: proposal, specs, design, tasks. Discovery: proposal, investigation, decision, with no tasks and nothing for apply to track. Combined: proposal, investigation, decision, specs, tasks. The plan approval step lives in the instructions of schemas with tasks.
- **The installed closure guidance** (`.automa/closure.md`) for what happens after acceptance.
- **This repository's history:** the decision files under `.automa/decisions/`, the archive commits and the integration branch.
- **The traces of the proof of concept** in [the investigation that defined the heart of Automa](../archive/2026-12-20-define-the-heart-of-automa/investigation.md): three agent runs kept there, and four scripted runs regenerated from its prototype.

## Experiments

The scripts are in `scripts/`, the traces in `traces/` and the complete output in `results.txt`. They need a folder with `xstate` 5 and `yaml` installed, named by `FLOW_TOOLS`. They are throwaway.

**1. They load.** `render.mjs` loads all fourteen definitions in XState 5 and writes each diagram. `automa docs check` reports no finding for the pages.

**2. The OpenSpec layer matches the installed OpenSpec.** `check-openspec.mjs` compares versions, workflows and lifecycle hooks, and checks that every hook a flow attaches to is a listed hook point.

| Case | Result |
|---|---|
| Installed OpenSpec 2.4.1 | Matches |
| A workflow "review" is added | Reported: no place in the lifecycle |
| The workflow "verify" is removed | Reported |
| The hook `change.archive.completed` is removed | Reported |
| A hook `change.verify.completed` is added | Reported |
| OpenSpec 2.5.0 | Reported for all four flows and the hook list |

**3. Today's flows against history.** `replay-history.mjs` replays every change that has a decision file, nineteen in all, through today's tracked route with closure. Sixteen follow the flow to `integrated`: eight Delivery, one Combined and seven Discovery changes. They include `rename-to-automa`, whose plan was approved twice and whose acceptance was asked twice, and `add-vision-and-goals`, whose acceptance was asked again after the archive.

The first run found two gaps in the definitions, both fixed:

- Closure had no way back when the result changed after acceptance and before the archive (`rename-to-automa`).
- Closure sent a result that changed after the archive back to the tracked route, which would archive it a second time. The judge now accepts the changed result inside closure (`add-vision-and-goals`).

Three changes did not follow the flow, and each is a real deviation:

| Change | What happened |
|---|---|
| `add-candidate-bound-acceptance` (Combined) | The plan was approved before the tasks existed. That was the rule then; this very change moved the approval to after the tasks. |
| `deduplicate-schema-instructions` (Delivery) | Acceptance was requested and no plan approval was ever recorded. |
| `add-enforcement-agreement` (Combined) | The change was accepted and archived after the investigation, without a decision, specs or tasks. The flow has no exit for a change that stops while it is being planned. |

Git does not record when a push happened, so the replay places integration last. A withdrawn decision request leaves no trace.

**4. The target flows against the proof of concept.** `replay-records.mjs` turns each record into the event of its step. Where a record notes the judge's answer, that answer is replayed just before the step it allows.

| Trace | Result |
|---|---|
| Scripted run A, followed | Followed; reaches the flow check |
| Scripted run B, direct | Followed; reaches the flow check |
| Claude Code | Followed; reaches the flow check |
| OpenCode | Followed; reaches the flow check. Its learning notes after the last record are not in the trace, so a replay cannot see them; the flow check does. |
| Scripted run C, archive without acceptance | Reported at the archive, before the control point for acceptance |
| Scripted run D, plan approval and apply records skipped | Reported before the control point for plan approval |
| Codex CLI | Reported at the start of implementation: the plan was not approved in the record. This is the 125 millisecond case from the heart investigation. The missing `change.apply.completed` record comes later and is not reported, because a replay stops at the first step that does not fit. |

No run in the proof of concept had a review in a clean context; those two steps leave no trace yet and the replay walks through them.

**5. Simplicity.** The largest flows have eight steps: the tracked route and closure in the target. Every final state says how the flow ended, for example `integrated`, `rejected`, `reverted`, `becameTracked` and `dropped`.

### The difference between today and the target

| Flow | Step | What changes | Asked for by |
|---|---|---|---|
| Intake | Capture | New step after an exploration: write what was agreed into the repository | Decision 059, a temporary rule in `AGENTS.md` today |
| Direct | Record | New step: an Automa command writes the reason and the changed paths | Decision 062 |
| Direct | Commit, flow check | The record is committed with the change, and the flow check runs before integration | Decisions 062 and 064 |
| Tracked | Create | New step with a record at `change.create.completed` | Decision 062 |
| Tracked | Review the plan, review the result | Two new steps: a review in a clean context before each control point. The review moves out of implementation. | Decision 059, a temporary rule in `AGENTS.md` today |
| Tracked | Implement | Becomes a subflow with a record at `change.apply.before` and at `change.apply.completed` | Decision 062 |
| Closure | Start the archive | New step with a record at `change.archive.before` | Decision 062 |
| Closure | Record what closure changed | New step with a record at `change.archive.completed`, after the closing edits | Decision 062; the order is question 1 below |
| Closure | Flow check | Replaces the acceptance check, which becomes one of its cases | Decisions 062 and 064 |
| Flow check | All of it | New flow, with the decision point `flow-findings` | Decisions 062 and 064 |

Outside the flows, the product needs: the lifecycle actions written by `init` and `update`, OpenSpec 2.3 as the minimum ([Decision 069: Supported Node and OpenSpec versions](../../../docs/decisions/069-supported-node-and-openspec-versions.md)), the record command, and an acceptance check that lets the trace change after acceptance.

## Uncertainty and recommendation

Recommended: accept these flows as the definition that milestones 6.3 and 6.4 build on, and answer the questions below before the target is built.

The flows raised seven questions that no decision answers. None of them is drawn as decided.

1. **Closing edits before the last record.** OpenSpec has no hook after `change.archive.completed`, and closure edits files after the archive: links in the archived change, and learning notes. The target has Automa's instruction at that hook say "finish the closing edits, then record", so the record sees them. The alternative is a second, direct run for the closing edits. Recommended: the first; it is one rule fewer.
2. **A result that changed after the archive.** Today the judge accepts it again inside closure. In the target the flow check finds it. Should it then go to the decision point for acceptance, as today, or to the one for flow findings? Recommended: flow findings, with "waive" meaning the judge accepts the result as it is, so closure has one way to ask.
3. **A change that stops while it is planned.** `add-enforcement-agreement` was closed after its investigation. Should the tracked route have an exit such as `withdrawn`, reached by a judge's decision? Recommended: yes, as the answer `reject` at a control point that can be asked at any time.
4. **The two review steps and the capture step have no setting.** Each is marked "to be named". Are they on by default, and who reviews in a project with one developer and one agent host?
5. **Reject after the archive** is not defined. The judge can only accept or request changes there.
6. **The flow check on every direct change.** For a typo the check is as large as the change. It is drawn as always on; a setting could turn it off for direct runs, at the price of one more rule.
7. **Discovery has no plan approval.** That is how it works today, and the target keeps it. A long investigation can therefore run without a judge seeing its scope first.

What stays uncertain beyond the questions:

- **The replays show order, not content.** A replay accepts a run whose records came in the right order. Whether the records are true is the flow check's job.
- **Only what leaves a trace is checked.** Reading intent, exploring, the reviews, closing edits and cleanup leave nothing today.
- **`reject`, the pull-request branch and a second round of `request-changes`** do not occur in this repository's history and were not replayed.
- **The four remaining groups of milestone 6.1** are not written: the decision request lifecycle, verification and acceptance IDs, installation, and the maintainer workflows.
