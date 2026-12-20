# Investigation

The flows of the OpenSpec layer and the change core are written as fifteen statecharts on seven pages, with an eighth page that lists the hook points, under [docs/flows](../../../docs/flows/README.md). This page says how they were checked, what the checks found, what differs between today and the target, and which questions the flows raised.

## Alternatives

**One tracked flow or three.** Delivery, Discovery and Combined could each have their own flow. They differ in one thing that matters to the route: whether the change has tasks to implement. One flow with that single condition was chosen. Discovery then skips plan approval and implementation, because its planning artifacts are its result; the difference has a reason and needs no second flow.

**Subflows by reference or nested.** XState can nest states inside a state. A reference to a flow on its own page was chosen instead (`subflow: closure`), because closure and the flow check are each used from two places, and a page stays short. Implementation and the archive are subflows of the same kind in the target, each OpenSpec's own process with a record at its two hooks. The scripts replace a referenced step by the subflow's states before a replay.

**What a step without a trace means for a replay.** A replay could demand an event for every step, or stop at the first step that leaves nothing. Here a step marked `trace: none` names the event that leaves it (`next`), and the replay walks through it. A step that leaves a record or a decision waits for it.

## Sources and observations

- **OpenSpec 2.4.1, installed.** Its twelve workflows, six lifecycle hooks and the steps of its create, apply and archive skills. The create hook `change.create.completed` comes before any artifact. Apply handles `change.apply.before` once per start or resume and `change.apply.completed` when all tasks are done, so both can come more than once for one change. No built-in hook follows `change.archive.completed`; a project can define `custom.` hooks of its own.
- **The three installed schemas.** Delivery: proposal, specs, design, tasks. Discovery: proposal, investigation, decision, with no tasks and nothing for apply to track. Combined: proposal, investigation, decision, specs, tasks. The plan approval step lives in the instructions of schemas with tasks.
- **The installed closure guidance** (`.automa/closure.md`) for what happens after acceptance.
- **This repository's history:** the decision files under `.automa/decisions/`, the archive commits and the integration branch.
- **The traces of the proof of concept** in [the investigation that defined the heart of Automa](../archive/2026-12-20-define-the-heart-of-automa/investigation.md): three agent runs kept there, and four scripted runs regenerated from its prototype.

## Experiments

The scripts are in `scripts/`, the traces in `traces/` and the complete output in `results.txt`. They need a folder with `xstate` 5 and `yaml` installed, named by `FLOW_TOOLS`. They are throwaway.

**1. They load.** `render.mjs` loads all fifteen definitions in XState 5 and writes each diagram. `automa docs check` reports no finding for the pages.

**2. The names in the OpenSpec layer match the installed OpenSpec.** `check-openspec.mjs` compares the version, the workflow names and the lifecycle hook names, and checks that every hook a flow attaches to is a listed hook point. It does not check the steps of OpenSpec's processes or which step handles which hook; those were read from OpenSpec's skills, and the independent review corrected two of them.

| Case | Result |
|---|---|
| Installed OpenSpec 2.4.1 | Matches |
| A workflow "review" is added | Reported: no place in the lifecycle |
| The workflow "verify" is removed | Reported |
| The hook `change.archive.completed` is removed | Reported |
| A hook `change.verify.completed` is added | Reported |
| OpenSpec 2.5.0 | Reported for all four flows and the hook list |

**3. Today's flows against history.** `replay-history.mjs` replays every change that has a decision file, nineteen in all, through today's tracked route with closure. Sixteen follow the flow to `integrated`: eight Delivery, one Combined and seven Discovery changes. They include `rename-to-automa`, whose plan was approved again after it changed and whose acceptance was asked twice, and `add-vision-and-goals`, whose acceptance was asked again after the archive. No judge in this repository's history ever answered `revise`, `request-changes` or `reject`, so those paths are untested.

The first run found two gaps in the definitions, both fixed:

- Closure had no way back when the result changed after acceptance and before the archive (`rename-to-automa`).
- Closure sent a result that changed after the archive back to the tracked route, which would archive it a second time. The judge now accepts the changed result inside closure (`add-vision-and-goals`).

Three changes did not follow the flow:

| Change | What happened |
|---|---|
| `add-candidate-bound-acceptance` (Combined) | The first approval came before the tasks existed. That was the rule then; this very change moved the approval to after the tasks. The second approval bound `tasks.md` seven minutes before the file was first committed, which the replay also reads as too early: it takes the time of the first commit as the time the plan was complete, and an approval can bind files that are not committed yet. |
| `deduplicate-schema-instructions` (Delivery) | It was planned on November 24, 2026, before plan approval existed as a control point on December 11. It predates the flow and is no deviation from the rule of its time. |
| `add-enforcement-agreement` (Combined) | The change was accepted and archived after the investigation, without a decision, specs or tasks. The flow has no exit for a change that stops while it is being planned. |

Git does not record when a push happened, so the replay places integration last, where it cannot fail. A withdrawn decision request leaves no trace. A run that fits so far and has not reached an end is reported as incomplete, not as followed.

**4. The target flows against the proof of concept.** `replay-records.mjs` turns each record into the event of its step. Where a record notes the judge's answer, that answer is replayed just before the step it allows.

| Trace | Result |
|---|---|
| Scripted run A, followed | Followed as far as the records go; reaches the flow check |
| Scripted run B, direct | Followed as far as the records go; reaches the flow check |
| Claude Code | Followed as far as the records go; reaches the flow check |
| OpenCode | Followed as far as the records go; reaches the flow check. Its learning notes after the last record are not in the trace, so a replay cannot see them; the flow check does. |
| Scripted run C, archive without acceptance | Reported at the archive, before the control point for acceptance |
| Scripted run D, plan approval and apply records skipped | Reported before the control point for plan approval |
| Codex CLI | Reported at the start of implementation: the plan was not approved in the record. This is the 125 millisecond case from the heart investigation. The missing `change.apply.completed` record comes later and is not reported, because a replay stops at the first step that does not fit. |

No run in the proof of concept had a review in a clean context; those two steps leave no trace yet and the replay walks through them. Three further cases were tried by hand: a resumed apply, with the start record twice, is followed; an apply that starts with every task done, with only the end record, is followed; and a second end record after implementation is reported, which is question 8 below.

**5. Simplicity.** The largest flow has eight steps: the tracked route in the target. Closure has seven. Every final state says how the flow ended, for example `integrated`, `rejected`, `reverted`, `becameTracked` and `dropped`.

### The difference between today and the target

| Flow | Step | What changes | Asked for by |
|---|---|---|---|
| Intake | Capture | New step after an exploration: write what was agreed into the repository | Decision 059, a temporary rule in `AGENTS.md` today |
| Direct | Record | New step: an Automa command writes the reason and the changed paths | Decision 062 |
| Direct | Commit, flow check | The record is committed with the change, and the flow check runs before integration | Decisions 062 and 064 |
| Tracked | Create | New step with a record at `change.create.completed` | Decision 062 |
| Tracked | Review the plan, review the result | Two new steps: a review in a clean context before each control point. The review moves out of implementation. | Decision 059, a temporary rule in `AGENTS.md` today |
| Tracked | Implement | Becomes a subflow with a record at `change.apply.before` and at `change.apply.completed`; both can repeat | Decision 062 |
| Closure | Archive | Becomes a subflow with a record at `change.archive.before` and at `change.archive.completed` | Decision 062 |
| Closure | Flow check | Replaces the acceptance check, which becomes one of its cases. A changed result still goes to the judge for a new acceptance. | Decisions 062 and 064 |
| Flow check | All of it | New flow, with the decision point `flow-findings` | Decisions 062 and 064 |

Outside the flows, the product needs: the lifecycle actions written by `init` and `update`, OpenSpec 2.3 as the minimum ([Decision 069: Supported Node and OpenSpec versions](../../../docs/decisions/069-supported-node-and-openspec-versions.md)), the record command, and an acceptance check that lets the trace change after acceptance.

## Uncertainty and recommendation

Recommended: accept these flows as the definition that milestones 6.3 and 6.4 build on, and answer the questions below before the target is built.

The flows raised ten questions that no decision answers. Where a decision already points one way, the target follows the decision and the question says what an answer would amend. There is one exception, question 7, where the target keeps today's behavior. Questions 4 and 6 are drawn one way, as each says.

1. **Closing edits and the last record.** OpenSpec has no built-in hook after `change.archive.completed`, and closure edits files after the archive. Decision 062 says such work needs a run of its own, and the target is drawn that way. Two alternatives would amend Decision 062: Automa's instruction at that hook says "finish the closing edits, then record", or Automa defines a `custom.` hook for the end of closure. Until this is answered, the two closing steps that remain after the last record, repairing links and collecting fresh evidence, would be reported by the flow check or need a run of their own. Related, and true today: the installed guidance asks for lessons at closure while the acceptance check allows no learning note after acceptance.
2. **A result that changed after the archive.** Decision 064 requires a new acceptance, and both today's flow and the target have the judge accept the changed result inside closure. Letting the judge of flow findings waive it instead would give closure one way to ask, and would amend Decision 064.
3. **A change that stops before its plan is complete.** A judge can reject at plan approval or at acceptance. `add-enforcement-agreement` was closed after its investigation, before either. Should the tracked route have an exit there, reached by a judge's decision?
4. **The two review steps and the capture step have no setting.** Each is marked "to be named". Are they on by default, do they replace or add to today's closure review (`features.review`), and who reviews in a project with one developer and one agent host?
5. **Reject and revert after the archive** are not defined. The judge can only accept or request changes there, and the flow check offers `revert` without saying what that means for an archived change.
6. **The flow check on every direct change.** For a typo the check is as large as the change. It is drawn as always on; a setting could turn it off for direct runs, at the price of one more rule.
7. **Discovery has no plan approval.** That is how it works today, and the target keeps it. Decision 064 places plan approval "once every planning artifact of the change's schema exists" and names no exception, so either the decision or the flow needs a sentence.
8. **Apply records that repeat, and apply on a Discovery change.** OpenSpec hands out the start hook on every resume and the end hook on every apply that finds all tasks done. The target accepts a repeated start and an end without a start; an end record after implementation has finished is still reported. Two more cases are reported that may be fine: an actor who fixes a review finding or a requested change without running OpenSpec's apply again leaves no new start record, and a plan that changes after the end record and before acceptance has no way back. Running apply on a Discovery change, which has no tasks, would also leave records the flow does not expect.
9. **The decision artifact's own status.** Combined and Discovery hold a `decision.md` that stays `proposed` "until a human agrees", and Combined does not implement before it is `accepted`. That agreement is a judge's decision outside any control point and is not drawn. Should it become a control point, or merge into plan approval and acceptance?
10. **A pull request that waits.** With `acceptance.integration: pull-request`, the flow reaches integration when the request is opened. What do the flow check, `integrated` and cleanup mean while it waits for a merge?

What stays uncertain beyond the questions:

- **The replays show order, not content.** A replay accepts a run whose records came in the right order. Whether the records are true is the flow check's job.
- **Only what leaves a trace is checked.** Reading intent, exploring, the reviews, closing edits, fresh evidence and cleanup leave nothing today. Fresh evidence after the archive can write review records, which no record of the run explains.
- **Nothing today notices a changed result before the archive.** `automa decision check` runs before the push, so that path rests on the actor noticing.
- **An actor who runs `openspec archive` as a command,** without OpenSpec's archive skill, may receive no lifecycle instruction and leave no record. This was not tried.
- **A Discovery change that is sent back** would not replay today: the script reads a new acceptance request as a ready result, and the flow waits for a complete plan. No such change exists yet.
- **`reject`, `revise`, `request-changes` and the pull-request branch** do not occur in this repository's history and were not replayed.
- **The four remaining groups of milestone 6.1** are not written: the decision request lifecycle, verification and acceptance IDs, installation, and the maintainer workflows.
