# Investigation

The flows of the OpenSpec layer and the change core are written under [docs/flows](../../../../docs/flows/README.md): eight statecharts on four pages. This page says how they got there, how they were checked, what differs between today and the target, and why the targets stay drafts.

## Alternatives

**How much to draw.** The first version had fifteen statecharts on eight pages. It drew OpenSpec as six phases with three processes, gave intake and the flow check flows of their own, and drew a way back to the control point from every later step. An Automa maintainer found it too complicated, and each flow was then reviewed in a clean context with one question: which step, arrow or end can be removed? The result is about half the size and holds the same behavior. What made the difference is written as ten rules under [How to write a flow](../../../../docs/flows/README.md#how-to-write-a-flow):

- a pattern that recurs in several flows became a rule stated once, such as asking the judge again;
- a subflow is used only for a real process, such as one of OpenSpec's operations with an Automa step at each of its hooks;
- today's flow is drawn from the installed schemas, guidance and code, which corrected three mistakes drawn from habit;
- a step proposed for the target is checked against the product in the same way, which a final review showed was needed: three simplifications that sounded right did not hold.

**One tracked flow or three.** Delivery, Discovery and Combined share one flow. They differ in one thing that matters to the route: whether the change has tasks. One condition on one arrow expresses it.

**What a step without a trace means for a replay.** A step marked `trace: none` names the event that leaves it, and the replay walks through it. A step that leaves a record or a decision waits for it.

## Sources and observations

- **OpenSpec 2.4.1, installed.** Its twelve workflows, six lifecycle hooks, their two modes and its create, apply and archive skills. OpenSpec knows three states for a change and does not lock its workflows into phases. It hands lifecycle actions to the actor and runs nothing itself. The apply hooks can come more than once for one change, and no built-in hook follows the archive.
- **The three installed schemas.** All three have an apply block. Delivery and Combined track tasks; Discovery tracks none, and its apply closes the investigation. The plan approval step lives in the instructions of the schemas with tasks.
- **The installed guidance.** Automa's guidance first reaches the actor through the instruction for the proposal, after a change exists. It places the closing review "before archive", which is after acceptance, and asks for lessons and plan updates at closure; the acceptance check rejects those edits. It stops a Combined change a third time while `decision.md` says `proposed`.
- **This repository's history:** the decision files, the archive commits and the integration branch.
- **The traces of the proof of concept** in [the investigation that defined the heart of Automa](../2026-12-20-define-the-heart-of-automa/investigation.md): three agent runs kept there, and four scripted runs regenerated from its prototype.

## Experiments

The scripts are in `scripts/`, the traces in `traces/` and the complete output in `results.txt`. They need a folder with `xstate` 5 and `yaml` installed, named by `FLOW_TOOLS`. They are throwaway.

**1. They load.** `render.mjs` loads all eight definitions in XState 5 and writes each diagram. `automa docs check` reports no finding for the pages.

**2. The names in the OpenSpec page match the installed OpenSpec.** `check-openspec.mjs` compares the version, the workflow names and the lifecycle hook names, and checks that every hook a flow attaches to is a listed hook point. It does not check when OpenSpec hands out each hook; that was read from OpenSpec's skills and code.

| Case | Result |
|---|---|
| Installed OpenSpec 2.4.1 | Matches |
| A workflow "review" is added | Reported |
| The workflow "verify" is removed | Reported |
| The hook `change.archive.completed` is removed | Reported |
| A hook `change.verify.completed` is added | Reported |
| OpenSpec 2.5.0 | Reported |

**3. Today's flow against history.** `replay-history.mjs` replays every change that has a decision file, nineteen in all, through today's tracked route with closure. Sixteen follow the flow to `integrated`: eight Delivery, one Combined and seven Discovery changes. They include `rename-to-automa`, whose plan was approved again after it changed and whose acceptance was asked twice, and `add-vision-and-goals`, whose acceptance was asked again after the archive; both follow under the rule on asking again. The count stayed at sixteen through every simplification. No judge in this repository's history ever answered `revise`, `request-changes` or `reject`, so those paths are untested.

Three changes did not follow the flow:

| Change | What happened |
|---|---|
| `add-candidate-bound-acceptance` (Combined) | The first approval came before the tasks existed. That was the rule then; this very change moved the approval to after the tasks. The second approval bound `tasks.md` seven minutes before the file was first committed, which the replay also reads as too early: it takes the first commit as the time the plan was complete. |
| `deduplicate-schema-instructions` (Delivery) | It was planned on November 24, 2026, before plan approval existed as a control point on December 11. It predates the flow. |
| `add-enforcement-agreement` (Combined) | The change was accepted and archived after the investigation, without a decision, specs or tasks. |

Git does not record when a push happened, so the replay places integration last, where it cannot fail. A withdrawn decision request leaves no trace. A run that fits so far and has not reached an end is reported as incomplete.

**4. The target against the proof of concept.** `replay-records.mjs` turns each record into the event of its step. Where a record notes the judge's answer, that answer is replayed just before the step it allows. The same record twice in a row counts as one step. The script replays only approvals and acceptances, so the way back after a judge asks for changes is not tested.

| Trace | Result |
|---|---|
| Scripted run A, followed | Followed as far as the records go; reaches the flow check |
| Scripted run B, direct | Followed as far as the records go; reaches integration |
| Claude Code | Followed as far as the records go; reaches the flow check |
| OpenCode | Followed as far as the records go; reaches the flow check. Its learning notes after the last record are not in the trace; the flow check would see them. |
| Scripted run C, archive without acceptance | Reported at the archive, before the control point for acceptance |
| Scripted run D, plan approval and apply records skipped | Reported before the control point for plan approval |
| Codex CLI | Reported at the start of apply: the plan was not approved in the record, by 125 milliseconds. The missing end record comes later and is not reported, because a replay stops at the first step that does not fit. |

**5. Simplicity.** The largest flow has eight steps: closure in the target. The tracked route has six today and in the target. The routes and closure end in `integrated` or `rejected`.

**6. Reviews.** Two reviews in a clean context read the first version as a whole; the first found that its target contradicted Decisions 062 and 064 in closure. Five reviews by another model, one per flow, then asked what could be removed, and an Automa maintainer made seventeen choices from them. A review of the whole asked what happens on a user's machine and when a step is entered a second time; it found three of those choices wrong, and the maintainer made four more to correct them. A last review found two of the four wrong as well. The section below draws the conclusion.

### The difference between today and the target

| Flow | Step | What changes | Asked for by |
|---|---|---|---|
| Tracked | Create the change | Becomes a subflow: clean up finished work before OpenSpec creates the change, and a record right after | Decisions 056 and 062 |
| Tracked | Apply the change | Becomes a subflow with a record at each of OpenSpec's two apply hooks, and evidence after the second. Lessons and plan updates move here from closure. | Decision 062 |
| Closure | Archive | A record before the archive and one after it | Decision 062 |
| Closure | Flow check, decide on findings | Two new steps in place of the acceptance check, which becomes one of the flow check's cases | Decisions 062 and 064 |
| Direct | Record | One new step: an Automa command writes the reason and the changed paths | Decision 062 |
| All | A review before a judge is asked | One review in a clean context, in place of the review at closure | Decision 064 |
| All | Asking again | One rule, stated once | Decision 064 |

Outside the flows the product needs: the six lifecycle actions written by `init` and `update`, OpenSpec 2.3 as the minimum ([Decision 069: Supported Node and OpenSpec versions](../../../../docs/decisions/069-supported-node-and-openspec-versions.md)), the record commands, the flow check with its decision point, a cleanup that finds every finished branch, and corrections to the installed guidance where it contradicts the acceptance check.

## Uncertainty and recommendation

Recommended: accept today's flows, the OpenSpec page and the rules for writing a flow. Keep every target as a draft of the flow's shape, and design the mechanism underneath, the records and the flow check, in milestone 6.3 with a prototype.

**Why the split.** Six reviews found faults, and after the first round every one of them was in the target. None was in today's flows, which replay against nineteen real changes. The faults were not about steps and arrows. They were about what a record holds, what counts as work and how a check finds what is missing. Those are design questions, and prose and diagrams did not settle them: of twenty-one choices an Automa maintainer made from the agent's recommendations on December 20, 2026, five were simplifications that did not hold against what OpenSpec and the acceptance check really do. The amendments to four decision records that the agent had drafted from those choices are withdrawn, and no decision record changes with this investigation.

**Choices that held through the reviews.** They shape the targets, and milestone 6.3 confirms them or says why not:

- One tracked route serves Delivery, Discovery and Combined. All three go through OpenSpec's apply, and a change without tasks has no plan approval.
- When what a judge approved or accepted changes before it lands, the judge is asked again and the flow waits where it is.
- One review in a clean context before a judge is asked takes the place of the review at closure.
- The status of a change's decision artifact folds into plan approval for Combined and into acceptance for Discovery.
- Choosing the route is the actor's assessment. The direct route is one record and no question to a judge.
- Lessons and plan updates are work and belong before acceptance, not in closure.
- Cleanup is not a step of closure, and Automa installs no Git hook for it.
- OpenSpec has three states for a change and no enforced phases.

**Design questions for milestone 6.3.** Each came from a review, with a concrete case that broke the simple answer.

| # | Question | The case that broke the simple answer |
|---|---|---|
| 1 | How does the check find work that was integrated without a record? | Two developers: one pushes a commit without a record, the other then integrates a recorded change. "Everything after the newest record" no longer finds the first. |
| 2 | Does a record note content or only path names? | An edit to a path after its record, before the commit, is invisible when only names are noted. |
| 3 | What is work and what is bookkeeping, as one list for both checks? | If a change's own folder is bookkeeping, its spec changes can be edited after acceptance and the archive merges them unseen. |
| 4 | What does a judge's request for changes mean after the archive? | The integration branch moves, the judge is asked again and asks for changes: the archived change can neither be integrated nor applied again. |
| 5 | What carries the direct route's record to the actor? | Nothing that installs with Automa reaches the actor before a change exists. |
| 6 | What does revert cover? | A finding about another run, or one stray file, should not reject the whole change being closed. |
| 7 | Which reports are findings? | A change created with `openspec new change` alone has no first record, every time. |
| 8 | Where is a waiver kept? | A later check, also in another clone, reports the same thing again. |
| 9 | What starts the range in an existing project? | On first use the whole history before Automa has no records. |

Also open, outside the mechanism: a pull request that is changed while it waits for its merge; what happens to a rejected change, which stays in `openspec/changes/` today; cleanup when a change is created, which needs a way to find every finished branch; and the flow of the decision request, where the review before a judge is asked belongs.

What stays uncertain in what is accepted:

- **The replays show order, not content.**
- **Only what leaves a trace is checked.** Creating a change, the planning artifacts and evidence leave nothing a replay can see today.
- **`reject`, `revise`, `request-changes` and the pull-request branch** do not occur in this repository's history and were not replayed.
- **The four remaining groups of milestone 6.1** are not written: the decision request lifecycle, verification and acceptance IDs, installation, and the maintainer workflows.
