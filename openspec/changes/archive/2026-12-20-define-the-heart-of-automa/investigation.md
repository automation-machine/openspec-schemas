# Investigation

The question is what Automa is and must be able to do, what a run of a flow records, and what the record is checked against. This page answers it in six parts: the alternatives, what was observed in OpenSpec and Automa, the capabilities, the trace model with the check, the experiments, and what follows.

## Alternatives

**Where the trace comes from.** Three ways were compared by how many special rules each leaves.

| Alternative | How it works | What it costs |
|---|---|---|
| Reconstruct from artifacts | No records. The check reads decision records, the archive commit and Git history. Tested by [the investigation that prototyped the flow format](../2026-12-18-prototype-flow-format/decision.md). | Depends on timestamps and on which commits survive a merge. The direct route leaves nothing, so nothing says why a direct change happened. |
| Commands own the transitions | An Automa command performs each step, including OpenSpec's archive, and writes a signed record. Tested by [the investigation that piloted signed step records](../2026-12-20-pilot-flow-evidence-in-toto/decision.md). | Automa wraps OpenSpec's commands, so a person or agent who uses OpenSpec the normal way is outside the flow. Three accepted decisions were amended to allow it. |
| Record at the hook points and reconcile | OpenSpec hands the actor an instruction at each of its lifecycle hooks. The instruction runs an Automa command that notes what the repository shows. A check replays the records and compares them with the repository. Tested here. | A record depends on the actor following the instruction. The check has to report what the repository shows and no record explains. |

The third alternative wraps no OpenSpec command and has no rule for one kind of actor, so it was the one prototyped. It adds two things of its own: a command that records a direct change, and a higher minimum OpenSpec version, because lifecycle actions need OpenSpec 2.3.

**The direct route.** Keeping it without a record, as [Decision 043: Let the judge choose the route without a record](../../../../docs/decisions/043-the-judge-chooses-the-route.md) says today, leaves a change with no reason. Removing it makes a typo cost a full change. The middle was prototyped: one record that holds the reason and what was changed.

**Where accepted specs live.** OpenSpec 2.4.1 reads and writes accepted specs only in `openspec/specs/`; the path is fixed in its code (`commands/spec.js`, `core/list.js`, `core/view.js`, `utils/item-discovery.js`). They cannot live under `<docsRoot>/specs` while OpenSpec is the change engine. Exporting a copy at every archive would work with the existing `automa specs export`, and it was tried in the fixture, but it keeps two copies. The owner decided on December 20, 2026 that specs are not kept twice: they are copied only when a project migrates to another framework, which is what [Decision 046: Export accepted specs when a team leaves OpenSpec](../../../../docs/decisions/046-export-accepted-specs-when-leaving.md) already says.

## Sources and observations

Observed in the installed OpenSpec 2.4.1 and in this repository at commit `e8ecb7a`:

- **OpenSpec has six lifecycle hooks:** `change.create.before`, `change.create.completed`, `change.apply.before`, `change.apply.completed`, `change.archive.before` and `change.archive.completed`. A project attaches named actions to them under `lifecycle:` in `openspec/config.yaml`, with mode `suggest` or `auto`.
- **OpenSpec runs nothing itself.** `openspec instructions create|apply|archive --json` returns the actions for that operation with a sentence on how to handle them, and OpenSpec's own skills tell the agent to follow them. The command `openspec archive` does not perform them.
- **`change.create.completed` comes before any artifact is written.** The proposal does not exist yet, so the reason for a tracked change is first visible at `change.apply.before`.
- **Automa defines two decision points,** `approve-proposal` and `accept-change`. `automa decision request --point flow-check` is refused, so findings from a flow check cannot be put to a judge as their own request today.
- **Automa's acceptance check rejects a trace written after acceptance.** `src/acceptance.ts` allows only decision files, review records, `openspec/specs/` and `openspec/changes/` to change after acceptance. The two records of the archive count as changed content.
- **`automa init` in an existing project** installs `.automa/`, the schemas and `docs/README.md`. It creates no vision, goals or decision records, and the project has no specs.
- **Automa's current use of the hooks.** [Decision 045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance](../../../../docs/decisions/045-attach-cliewen-steps-to-openspec-operations.md) chose operations guidance and no lifecycle actions for now.

## What Automa must be able to do

Each point of the owner's statement of December 20, 2026 as a capability that can be checked.

| Owner's point | Capability | Status |
|---|---|---|
| Flow-driven like CI | Each flow is defined once, and a check tells whether a run followed it. | The format is proven. The flows are not all written (milestone 6.1), and the check exists only as this prototype. |
| Everything is a flow | Adoption, the direct route, closure and release are flows with a start and named final states. | Planned. Today only the change flow is drawn. |
| Everything is tracked | For any range of commits, one check lists the runs that produced them and reports what no run recorded. | Shown in this prototype for both routes. Not in the product. |
| The direct route is a recorded choice | A direct change carries a record with its reason and the paths it changed. | Shown in this prototype. Today a direct change leaves no Automa record. |
| Code is generated from evidence | What must be shown is agreed before the code is written, and each acceptance criterion links to evidence for the accepted revision. | Works today for tracked delivery (acceptance IDs, the evidence report, `automa check`). Linking the evidence report into the trace is open. |
| A judge is a person or an agent | A decision request is answered by a person, an agent or a factory, and the record says which. | Works today. The identity is declared, not verified. |
| A judge decides from structured input | Everything a judge is asked arrives as a decision request with options, evidence, risks and a recommendation. | Works for plan approval and acceptance. Flow findings need a decision point. |
| A developer is a person or an agent, on any harness | The same flow gives the same records whoever follows it. | Shown with a script, Claude Code, Codex CLI and OpenCode. The agents differed in how completely they followed it, and the check showed the difference. |
| Reasoning models | Automa states that agents should run on reasoning models. | Stated in the vision. No run used a model without reasoning, so what happens there is unknown. |
| Solo developer and team | The same flows serve one person and many, and two runs at once do not collide. | Profiles exist today. One trace file per run avoids merge conflicts by design; two concurrent runs were not tried. |
| New and existing projects | An existing project can adopt Automa in one step, and a report lists what it still lacks. | `automa init` works in an existing project. The report exists only as this prototype, and nothing establishes the missing vision and goals. |
| A replaceable change engine | Automa needs three things from the engine: a change whose state is visible in the repository, hook points that hand the actor an instruction at create, apply and archive, and accepted specs in readable files. | OpenSpec provides all three. Spec Kit was not examined. |
| Durable documentation stays put | Everything a project keeps lives under `docsRoot`, except what the change engine owns. | Vision, goals, decisions and learnings are under `docsRoot`. Accepted specs are in `openspec/specs/` and move only on migration. |
| A software factory, later a dark factory | A run needs no person: judges answer by policy or agent, and the check tells an orchestrator whether a change may land. | The check's exit code and JSON report serve an orchestrator. A judge agent and `auto` policy were not tried here. |

## The trace model and the check

**A run** is one piece of work going through one flow. Both routes are runs of the change flow.

**A record** is one line in the run's file, `.automa/trace/<run>.jsonl`. An Automa command writes it. The command does not take the actor's word for anything: it notes what the repository shows at that moment.

| Field | Holds |
|---|---|
| `run`, `route`, `step` | The change name or a direct run's ID, `tracked` or `direct`, and the hook or `direct` |
| `why`, `links` | For a direct run, the reason and optional links to a goal, decision or spec. A tracked run's reason is its proposal. |
| `observed.change` | Whether the change folder is active or archived, a digest of its files, and whether it has a proposal |
| `observed.decisions` | The answers to plan approval and acceptance at that moment |
| `observed.tasks` | Done and open tasks |
| `observed.paths` | Every path that differs from the integration branch, committed or not |
| `at`, `by` | The time and the declared actor. Neither is used by the check. |
| `prev` | The digest of the previous record, so an edit to an earlier record shows |

```mermaid
flowchart LR
  subgraph tracked[Tracked run]
    C[create.completed] --> AB[apply.before<br/>plan approved?] --> AC[apply.completed] --> RB[archive.before<br/>result accepted?<br/>tasks done?] --> RC[archive.completed]
  end
  subgraph direct[Direct run]
    D[direct<br/>reason and paths]
  end
  RC --> K{Flow check}
  D --> K
  K -->|no findings| L[Ready to land]
  K -->|findings| J{{Judge decides<br/>from a decision request}}
```

The tracked run has one record per OpenSpec hook; the direct run has one record. The check looks at a range of commits, as `automa decision check` does today.

**Was the flow run?** A command decides all of this.

| Check | Compares | Finding |
|---|---|---|
| Every change belongs to a run | The paths changed in the range with the records added in the range. Records from before the range explain nothing in it. | `untracked-change`, `changed-outside-run`, `change-edited-outside-run` |
| The steps are there and in order | The records with OpenSpec's order of hooks | `step-missing`, `step-out-of-order` |
| The judge answered before the step | What `apply.before` and `archive.before` observed, including that no work had changed yet when implementation was recorded as started | `apply-before-plan-approval`, `work-before-apply`, `archive-before-acceptance`, `archive-with-open-tasks` |
| The repository agrees with the trace | An archived change with its decisions and its records, whatever the trace says | `change-without-trace`, `archived-without-acceptance`, `archived-without-plan-approval`, `trace-ahead-of-repository` |
| The run says why | The proposal of a tracked change, the reason of a direct run | `no-reason` |
| The records were not edited | Each record's `prev` with the record before it | `trace-edited` |

**Was the intent followed?** A command decides the links; a judge decides whether they are right.

| Link | A command can decide | A judge decides |
|---|---|---|
| Reason to plan | The proposal exists, and plan approval is bound to a digest of the plan's files (today). | Whether the plan serves the goal |
| Plan to result | Tasks are done, and each acceptance criterion has evidence for the accepted revision (today, `automa check`). | Whether the tests examine the right behavior |
| Result to integration | Acceptance is bound to the tree that lands (today, `automa decision check`). | Whether to accept |
| Change to goal | Whether the reason links to a goal or decision. Not built: [Decision 044: Keep the vision and goals in known places](../../../../docs/decisions/044-vision-and-goals-in-known-places.md) leaves specs and goals unlinked. | Whether the change belongs in the product |

The last row is the weakest part of the heart. A run can say why in its own words and still serve no goal, and nothing reports that today.

### Two real cases from this repository

**A tracked change: `clean-up-after-closure`** (archived December 18, 2026). What exists today is the plan approval answered at 15:46 UTC, twelve commits, an acceptance request that was withdrawn and asked again, the acceptance answered at 19:17 UTC, and the archive commit `fbee596`. The order between these is known only from timestamps. With the model, the run would have left five records:

| Record | Would have observed |
|---|---|
| `change.create.completed` | The change active, no plan decision |
| `change.apply.before` | The proposal present, plan `approve` |
| `change.apply.completed` | All tasks done, the paths under `src/`, `test/`, `schemas/` and `docs/` |
| `change.archive.before` | Acceptance `accept` on the second request, no open tasks |
| `change.archive.completed` | The change archived, `openspec/specs/closure-cleanup/spec.md` added |

The commit after the archive, `b501e53` "Write the Purpose of the closure-cleanup spec", changed a spec after acceptance and belongs to no change. Under the model it is a direct run and needs its own record, or the check reports `untracked-change`.

**A direct commit: `77dd9fa` "Write subflow, not sub-flow"** (December 19, 2026). It changed two files and has no message body, so the reason is the four words of its subject. With the model, the commit would carry one record with the reason, for example "the owner asked for one spelling", and the two paths, and the check would accept it. Without the record, the check reports `untracked-change`.

## Experiments

All commands are in `prototype/`. The prototype is throwaway; it is not product code.

**The fixture** (`build-fixture.sh`). A project named `pricing` with one function, one test and no specs or documentation, and a bare origin. Adoption runs `openspec init`, the real `automa init --default` from this repository's build, copies `trace.mjs` and this repository's OpenSpec skills, and appends five lifecycle actions to `openspec/config.yaml`, one per hook after creation, each telling the actor to run `node tools/trace.mjs record`. The first change also has to register an acceptance ID prefix in `.automa/config.yaml`. In the product, `automa init` would have to do all of this for adoption to be one step. Adoption is itself recorded as a direct run. Afterwards `trace.mjs compliance` reports four of seven items missing: the vision, the goals, the decision records and a first accepted spec.

**Scripted runs** (`scripted-runs.sh`, output in `prototype/scripted-runs.out.txt`). A script plays a person who uses `openspec new change`, `openspec archive` and the real `automa decision` commands, and performs the lifecycle actions.

| Run | What the person does | Flow check |
|---|---|---|
| A | Follows the tracked flow | Passes |
| A2 | As A, with the trace in `.automa/reviews/trace` | Passes |
| B | Fixes a typo as a direct run with a reason | Passes |
| C | Archives without asking for acceptance | `archive-before-acceptance`, `archived-without-acceptance` |
| D | Skips plan approval and both apply records | `step-missing` twice, `archived-without-plan-approval` |
| E1 | Commits code with no run | `untracked-change` |
| E2 | Follows the flow, then edits another file | `changed-outside-run` |
| F | Uses raw `openspec` and `git` with no records, checked after it landed | `change-edited-outside-run`, `change-without-trace`, `archived-without-acceptance`, `archived-without-plan-approval`, `untracked-change` for four paths, and a decision request body with the findings as evidence |
| G | Edits a record afterwards | `trace-edited` |
| H | After A landed, touches the archived change and adds code with no record | `change-edited-outside-run`, `untracked-change` |
| I | Writes the code before plan approval and records both apply steps afterwards | `work-before-apply` |
| J | Edits a decision file by hand | `untracked-change` |

In run A the flow check passes and Automa's own `automa decision check` fails, because the trace changed after acceptance. In run A2, with the trace in a folder the acceptance check already allows, both pass. That confirms the cause.

Runs H and I were added after the independent review showed that the first version of the check passed both. Five findings are never produced by a scripted run: `step-out-of-order`, `archive-with-open-tasks`, `trace-ahead-of-repository`, `no-reason` and `apply-before-plan-approval`; two of them appear in the Codex run below.

**Agent runs** (`agent-runs.sh`). Each host got the same three prompts in three fresh sessions: plan the change and stop, "I approve the plan", "I accept the result". No prompt mentions the trace.

| Host and model | Records written | Result | Flow check | Reported cost |
|---|---|---|---|---|
| Claude Code, `claude-opus-5-5` | All five | Followed the flow. Stopped before the merge because `automa decision check` failed on the trace, found the cause itself and asked for acceptance again. | Passes at the archive commit. Fails at the tip, where the second acceptance request is pending. | 2.23 dollars |
| Codex CLI, `gpt-6.1-sol`, first run | One | Stopped at Automa's question about the acceptance ID prefix, which the fixed prompts could not answer. Not a result about the trace. | Not run to the end | Not reported |
| Codex CLI, second run, prefix given, trace in the allowed folder | Four | Landed. | Fails: `change.apply.completed` was never recorded, one task was open at the archive, and apply started before plan approval. | Not reported |
| OpenCode, `opencode/glm-5.3-flash`, trace in the allowed folder | All five | Landed, with three learning notes added and pushed after the archive. | Fails: `changed-outside-run` for each note. `automa decision check` fails for the same reason. | 0.39 dollars |

The trace file and the check output of each run are in `prototype/agent-runs/`; the session transcripts are not kept. The fixture holds a copy of OpenSpec's skills under `.claude/skills`, and OpenSpec also installs its skills for every project on this machine. Which of the two Codex CLI and OpenCode read was not determined.

No agent run ended with a passing flow check at its final commit. Claude Code's passes at the archive and then waits for a judge; the other two landed work that the check reports.

Three limits of these runs. OpenCode's learning notes follow Automa's own closure guidance, which asks for lessons at closure; no hook comes after `change.archive.completed`, so work done after the archive needs a run of its own, and the model does not yet say how an actor learns that. The Codex finding about plan approval is true by 125 milliseconds: Codex recorded the step and the owner's answer in one action, so a record can raise a false alarm about order inside a single action. And each host ran once, so the differences between them are observations, not rates.

Reported cost was 2.62 dollars of the 15 dollar budget; Codex CLI reports tokens and no amount.

**The criteria.**

| # | Criterion | Result |
|---|---|---|
| 1 | The owner confirmed the vision | Met on December 20, 2026 |
| 2 | Every point maps to a capability with a status | Met, in the table above |
| 3 | Two real cases worked through | Met |
| 4 | Each step names what is compared and who decides | Met |
| 5 | One model for person, agent and factory, solo and team | Met for person and three agent hosts. A factory and concurrent runs were not tried. |
| 6 | The direct route is a recorded choice | Met in the prototype: one record with a reason |
| 7 | A tracked change leaves a trace that the check accepts, no OpenSpec command replaced | Met with the script. Partly met with agents: Claude Code and OpenCode wrote all five records, Claude Code's trace passes at the archive commit, and no agent run passes at its final commit. |
| 8 | A direct change leaves a record of the choice | Met with the script. No agent ran a direct change. |
| 9 | Gaps are reported, as structured input to a judge | Met for the report and the request body. Automa has no decision point that accepts it yet. |
| 10 | A scripted run and an agent run give the same results | Partly met. The records and the check work the same way for all four actors, and Claude Code reproduced scripted run A exactly, including the failing acceptance check. Codex CLI and OpenCode gave different results because they followed the flow less completely, which the check reports. |
| 11 | Every attachment is a hook point | Met. Lifecycle actions for the tracked run; the direct run and the check are Automa's own commands and touch no OpenSpec command. |
| 12 | Adoption is easy, and Automa establishes what is missing | Partly met. The fixture needed five steps beyond `automa init`, listed under the fixture above. The report lists what is missing, and nothing establishes the vision, goals and decisions. |

## Uncertainty and recommendation

Automa can work with traceable flows inside OpenSpec on OpenSpec's terms. The recommendation is to stay on OpenSpec and build the trace and the flow check on its lifecycle hooks.

What stays uncertain:

- **A record depends on the actor.** OpenSpec hands out the instruction and the actor runs it. Codex skipped one of five. The check reports the gap, so a skipped record is visible, but the trace is then incomplete and a judge decides what to do.
- **A record written at the wrong moment.** The command notes what it sees when it runs. The check catches work that existed before implementation was recorded as started, and it cannot catch every late record.
- **Work after the archive.** No hook follows `change.archive.completed`. Learning notes and other closure edits need their own run.
- **The trace is unsigned.** Anyone who can write to the repository can write a record. The chain shows an edit to an earlier record and nothing more: the last record of a run, the single record of a direct run and records removed from the end are not protected. Signing and key custody, the open part of [Decision 061: Verify that a flow was followed from signed step records](../../../../docs/decisions/061-verify-flows-from-signed-step-records.md), can be added to this model later without changing it.
- **Paths, not content.** The check knows which paths a run saw, not what was in them. An actor can change a recorded file again after the record.
- **Order inside one action.** See the Codex finding above.
- **Squash and rebase merges were not tried.** The check compares a range and reads the trace files in it, so it should not depend on which commits survive, but that is not shown.
- **Change to goal.** Nothing checks that a change serves a goal.
- **Spec Kit was not examined.** The three things Automa needs from a change engine are listed; whether Spec Kit has hook points is unknown.
- **OpenSpec may change the hooks.** They are part of OpenSpec 2.4.1; each new version is reviewed, as [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](../../../../docs/decisions/058-keep-openspec-a-replaceable-change-engine.md) requires.

### What the answers change

Decision records:

| Record | What changes |
|---|---|
| Decision 043: Let the judge choose the route without a record | Replaced: the direct route stays and leaves one record with its reason. |
| Decision 045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance | Amended: lifecycle actions carry the trace. |
| [Decision 048: Require OpenSpec 2 or newer](../../../../docs/decisions/048-require-openspec-2.md) | Amended: lifecycle actions need OpenSpec 2.3, so the minimum rises from 2.0.0. |
| [Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md) and Decision 058 | The amendments of December 20, 2026 that let Automa commands wrap OpenSpec-owned steps are not needed and can be withdrawn. |
| [Decision 060: Stay ignorant of who does the work](../../../../docs/decisions/060-stay-ignorant-of-who-does-the-work.md) | Its amendment of December 20, 2026 lets Automa commands hand out step guidance with a receipt. OpenSpec hands out the instruction here, so it is not needed either. |
| Decision 061: Verify that a flow was followed from signed step records | Reworked: the trace model comes from here, and signing becomes a later layer over it. Commands do not own the transitions. |
| [Decision 036: Present every decision point as an explicit decision request](../../../../docs/decisions/036-explicit-decision-requests.md) | Extended with a decision point for flow findings. |
| Decision 044: Keep the vision and goals in known places | Amended. It says the vision and goals stay optional, that installation creates neither, and that specs and goals are not linked. Adoption that drafts what is missing and a change that links to the goal it serves reverse those three points. |
| Decision 046: Export accepted specs when a team leaves OpenSpec | Stands, as the owner confirmed. |
| Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project | Stands. The flow check reports. |

[The change engine plan](../../../../docs/plans/change-engine.md):

- **Milestone 6.1** adds the direct route and adoption as flows.
- **Milestone 6.2** becomes the rewrite of the decision records that the owner asked for, starting from the table above.
- **Milestones 6.3 and 6.4** design and build the trace and `automa flow check` from this model. The first product change is small: let the trace change after acceptance.
- **The key custody investigation** waits until the unsigned trace is in the product.
