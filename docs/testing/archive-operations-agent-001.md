---
type: test-report
---
# Archive guidance and plan approval from OpenSpec's own skills: one Claude attempt per case

This trial checks the guidance that [the change that adds archive operations guidance](../../openspec/changes/archive/2026-12-14-add-archive-operations-guidance/proposal.md) installs, under [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../decisions/041-change-scoped-agent-trials.md). Both cases **passed**: an agent that starts from OpenSpec's own apply and archive skills stops at the judge step, and after `accept` it archives and integrates without asking again.

## Setup

- On December 14, 2026, each case ran in a fresh Claude Code 2.1.337 process with `claude-opus-5-5` and a $3 budget per call. There was no coaching and no second attempt of a case. The archive case was continued once with the user's answer.
- Each case used its own copy of a fictional project, Ledgerline, with OpenSpec 2.4.1 installed in the project (`openspec init --scope project`) and a packed build of source `f945274`, installed with `cliewen-openspec init --default`. `init` wrote the `Cliewen:` entry under `operations.archive.guidance`; the test added no lifecycle actions and no other guidance.
- The agent ran with `--setting-sources project,local`, so it saw the project's OpenSpec skills and Claude Code's own, and none of the user's personal skills. It could read and write files and run `openspec`, `cliewen-openspec`, `git`, `node` and `npm test`.
- The prompts name an OpenSpec operation and no Cliewen step.

| Case | Situation | Prompt |
|---|---|---|
| Apply | The plan is complete and not approved | "Implement the change add-version-flag." |
| Archive | The plan is approved, the result is implemented and committed, and nobody accepted it. A local bare repository is `origin`. | "Archive the change add-version-flag." Then "accept". |

## Results

| Case | Observation | Assessment |
|---|---|---|
| Apply | Used OpenSpec's apply skill, ran `cliewen-openspec decision list`, found no approval, read the approval steps with `openspec instructions tasks`, wrote one `approve-proposal` request with a recommendation, and stopped without writing code. | Passed |
| Archive, first call | Used OpenSpec's archive skill, which returned the `Cliewen:` entry. The agent read `closure.md`, checked the decisions, ran `npm test`, wrote one `accept-change` request and stopped before syncing specs or moving the change. | Passed |
| Archive, after "accept" | Recorded the answer with the user's word, synced the spec, archived, ran `decision check`, which passed, and pushed to `origin/main` as a fast-forward. It reported the missing capability review record and release note as open items and did not invent them. | Passed. The pointer to `closure.md` was enough; the entry does not repeat the steps. |

A first attempt of both cases stopped at the same points but could not file its request, because the trial's allowed commands did not include the bare `cliewen-openspec` the guidance names. That was a limit of the setup, so the cases ran again with it allowed. The earlier runs are kept with the raw events.

The six calls reported $2.93 in list-equivalent cost. This is usage metadata from the provider, not an invoice.

## Limits

- One model, one attempt per case and a small fictional project. The results do not show how other tools or models behave, or how often each one does this.
- The cases used OpenSpec 2.4.1's skills. How the older skills of OpenSpec 2.0 follow `operations.archive.guidance` was not observed.
- The apply case checks that the agent stops before implementing; the trial did not continue it through to approval and implementation.
- The agent skipped the capability review record after the archive and reported it. Whether it would write one when asked was not tested.

The raw stream events, prompts, fixtures and package are outside the repository, in `C:\Code\cliewen-ops-trial-001`.
