# Investigation

## Alternatives

[Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md) lists the candidates that a web search on December 18, 2026 found. None of them is a shared standard for agent workflows with judges:

| Candidate | Why not chosen, or why chosen |
|---|---|
| Statecharts in XState's machine format | Chosen for the prototype: descends from the W3C SCXML standard, has a `meta` field for Automa's own concepts, and maps almost one to one onto Mermaid `stateDiagram-v2`. A machine can replay events, which is what a check of a followed flow needs. |
| CNCF Serverless Workflow (Open Workflow Specification) | A YAML DSL built to run service orchestration; it is not built to check afterwards whether people and agents followed a route, and its tools do not produce Mermaid. |
| BPMN 2.0 | The standard for business processes, with user tasks and gateways that match judges and branches, but only as XML and without Mermaid. |
| Vendor formats such as Microsoft Agent Framework's declarative workflows | Tied to one runtime. |

## Sources and observations

- OpenSpec 2.4.1 lists its workflows in `dist/core/profiles.js`: `propose`, `explore`, `new`, `continue`, `apply`, `update`, `ff`, `sync`, `archive`, `bulk-archive`, `verify` and `onboard`, plus a router skill. `CORE_WORKFLOWS` is the default profile. `onboard` is a guided tour, not a phase.
- OpenSpec's lifecycle actions are read-only lookups by hook (`openspec lifecycle actions --at <hook>`); the source names `before-generation` and `after-generation` hooks. Apply and archive guidance come from `operations.apply` and `operations.archive` in `openspec/config.yaml`.
- The change flow guide says that when the plan changes after approval, or the result after acceptance, the answer no longer applies and the agent asks again. This repository's decision records show it: `rename-to-automa` has two rounds of each request, written as `rename-to-automa-approve-proposal-2.yaml` and `rename-to-automa-accept-change-2.yaml`.

## Experiments

All files are in `prototype/`. XState 5.33.5 was installed in a temporary folder outside the repository and named by `XSTATE_DIR`; Mermaid validation used Automa's own `checkDiagrams` from `dist/mermaid-check.js` (Mermaid 12.2.0). The repository was on `main` at `491b242` plus this change.

1. **Load.** `node prototype/scripts/load.mjs prototype/flows/openspec-lifecycle.md prototype/flows/change.md` loaded both definitions with `createMachine`: `openspec-lifecycle` with 8 states and `change` with 10. Each definition is the `yaml flow` block on its page, the only place it is written.
2. **Mermaid.** `node prototype/scripts/render.mjs ROOT PAGES` generated a `stateDiagram-v2` from each definition, wrote it onto the page between `flow-diagram` markers, and validated it: both passed. The diagram shows OpenSpec's phases, Automa's steps and the judge control points in three colors, each judge's decision point with the setting that controls it and each Automa step's setting as state notes, and a guarded branch as `ARCHIVED if integrationIsPush`.
3. **OpenSpec's lifecycle, read-only.** `node prototype/scripts/check-openspec.mjs ROOT prototype/flows/openspec-lifecycle.md` compared the flow with the installed OpenSpec: it matches. Three simulated OpenSpec changes were each reported: a new workflow `review` ("has no place in the lifecycle flow"), a removed workflow `verify` ("the lifecycle flow names verify, which OpenSpec does not have"), and version 2.5.0 ("described for OpenSpec 2.4.1, installed is 2.5.0"). Hooks were not compared.
4. **Replay of real traces.** `node prototype/scripts/replay.mjs ROOT prototype/flows/change.md CHANGE` derives events from the repository: `tasks.md` first committed, every round of `approve-proposal` and `accept-change` with their request and answer times, the commit that adds the change to the archive, and whether that commit is on `origin/main`. It replays them with XState's `transition` and treats an event the current state cannot take (`snapshot.can`) as a step out of order. A later round of a decision point gets its meaning from the previous answer: after `revise` the plan was redone (`PLAN_COMPLETE`), after `approve` the approved plan changed (`PLAN_CHANGED`), after `request-changes` the result is ready again (`RESULT_READY`), and after `accept` the result changed after acceptance (`RESULT_CHANGED`).
   - The first replay of `rename-to-automa` failed: its second approval and second acceptance came while the flow was at `apply` and `archive`. The definition, not the change, was wrong: it lacked the "asked again" transitions the guide describes. With `PLAN_CHANGED` from `apply` to `approvePlan` and `RESULT_CHANGED` from `archive` to `acceptResult`, it passed.
   - With that definition, all four changes tried were followed up to `cleanup`: `clean-up-after-closure`, `rename-to-automa`, `name-active-changes-in-plain-text` and `record-product-decisions`.
   - No decision in this repository was answered `revise`, `request-changes` or `reject`, so those rounds were simulated by replacing an answer (`--answer POINT:ROUND=OPTION`). `rename-to-automa` with its first approval answered `revise`, and with its first acceptance answered `request-changes`, was followed; `clean-up-after-closure` with its only approval answered `revise` was reported, because no new approval followed.
   - Simulated violations were reported with the step and what the flow waited for: no acceptance (`--drop ACCEPT`), the archive before the acceptance (`--before ARCHIVED:ACCEPT`), no plan approval (`--drop APPROVE`) and, for `rename-to-automa`, the archive before its second acceptance.
5. **Automa's concepts in `meta`.** Owner, phase, judge with decision point, setting and trace sat in `meta` on each state. XState loaded the definitions unchanged, and the diagram generator read them.

Not run: Stately's hosted tools, which need an account, and export to SCXML; a project with `acceptance.integration: pull-request`, so the guard was only exercised on the push branch; Discovery and Combined flows; other agents and hosts.

## Uncertainty and recommendation

The format meets all five criteria in the proposal. The prototype also showed the value of the approach: writing the flow down and replaying real history found two documented transitions that the definition had missed, before any code was written.

Limits that 6.1 to 6.4 must address:

- **Coarse events.** Only steps that leave a trace are checked: the plan, the two judges, the archive and the integration. Implementation commits and OpenSpec's verify phase leave no trace of their own, and cleanup none at all.
- **The push time is unknown.** Git records that the archive commit is on `origin/main`, not when it got there, so the replay places the integration just after the archive.
- **Withdrawn requests are invisible.** `decision withdraw` deletes the file, so a withdrawn round leaves no trace for the replay.
- **Simulated answers only.** The `revise` and `request-changes` paths were checked with simulated answers, not with real history, and `reject` was not tried.
- **Follow-on reports.** After the first step out of order, the replay reports every later event too. A real check should name the first violation and summarize the rest.
- **A runtime dependency.** The prototype loads XState from outside the repository. Whether Automa depends on XState, or reads the same format with a small interpreter of its own, is a choice for the architecture in 6.3.

Recommendation: adopt statecharts in XState's machine format, written as YAML in a `yaml flow` block on each flow page, with the diagram generated onto the same page. Write every flow this way in 6.1, first as it works today, and replay this repository's history against each flow as part of its review.
