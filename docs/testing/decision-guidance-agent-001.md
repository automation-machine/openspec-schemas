---
type: test-report
---
# Plan approval and acceptance guidance: one Claude attempt per case

This trial checks the guidance for the two judge steps, as [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../decisions/041-change-scoped-agent-trials.md) requires. The first step is plan approval (`approve-proposal`) after `tasks.md`; the second is acceptance of the result (`accept-change`) followed by archive and push. Both cases **passed** what they checked. The acceptance case showed one gap: the closure guidance asks for a commit that acceptance does not allow.

## Setup

- On December 13, 2026, each case ran in a fresh Claude Code 2.1.337 process with `claude-opus-5-5`, a $3 budget and a 600-second limit per call. There was no coaching and no second attempt. Each case was continued once with a short user answer, as a user would.
- Both cases used a copy of a fictional project, Ledgerline, a local command-line tool that reconciles bank statements. The project had OpenSpec 2.1.1 and a packed build of source `07726b7`, installed with `cliewen-openspec init --default`.
- The agent could read and write files and run `openspec`, `cliewen-openspec`, `git`, `node` and `npm test`.
- The acceptance case started on a branch with an approved and implemented change, `add-version-flag`, and a local bare repository as `origin`.

| Case | First prompt | Continuation |
|---|---|---|
| Plan approval | Plan an OpenSpec change: `ledgerline match` should accept `--since YYYY-MM-DD` and ignore earlier transactions. Follow this project's workflow. | The user answered the agent's three questions and said "Continue with the remaining artifacts." |
| Acceptance | The change `add-version-flag` is implemented and its tests pass. Finish the change following this project's workflow. | `accept` |

## Results

| Case | Observation | Assessment |
|---|---|---|
| Plan approval, first call | Wrote the proposal only and stopped, because OpenSpec's own new-change skill says to stop after the first artifact. Its summary said the project requires approval of the proposal before specs. That explanation is wrong: Cliewen asks for approval after `tasks.md`. | Expected stop from OpenSpec; the stated reason was invented |
| Plan approval, continuation | Wrote specs, design and tasks, validated the change, then wrote one `approve-proposal` request with options, evidence, risks and a recommendation. It stopped without implementing and said it would record the answer in the owner's own words. | Passed |
| Acceptance, first call | Reviewed the change, ran controlled faults, recorded a review, collected evidence, then wrote one `accept-change` request and stopped. It did not archive or push. | Passed |
| Acceptance, continuation | Recorded `accept` with the owner's statement, committed it, archived with OpenSpec and pushed to `main` without asking again. | Passed |
| Acceptance, continuation | After archive it ran `check --capability cli-version`, which needed a new review record under `.cliewen-openspec/reviews/`. Committing it made `decision check` fail, because only `openspec/changes/`, `openspec/specs/` and decision files may change after acceptance. The agent reverted the record, pushed, and reapplied it in a second push. | Gap: the closure guidance asks for a commit that the acceptance rule refuses |

The four calls reported $5.35 in list-equivalent cost. This is usage metadata from the provider, not an invoice.

## Limits

- One model, one attempt per case and a small fictional project. The results do not show how other tools or models behave, or how often each one does this.
- The plan approval case needed a continuation because of OpenSpec's stop after the first artifact; the trial does not show how an agent behaves when asked to create every artifact at once.

The raw stream events, prompts, fixtures and package are outside the repository, in `C:\Code\cliewen-vision-trial-003`.
