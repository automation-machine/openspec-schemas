# Try the guide with fresh coding-agent sessions

This maintainer exercise asks an agent to use the public first-change guide, then review it afterward. It complements human usability testing. [Decision 022: Use targeted agent trials for major changes and each release](../../decisions/022-proportionate-agent-validation.md) defines the cadence: select one representative agent for a major journey change or the shared release-cycle minimum. Minor guide edits use deterministic checks and documented input reuse; there is no three-profile quota.

Use these pinned profiles from [the evaluation manifest](../agent-evaluation.yaml), with existing local authentication:

| Profile | CLI | Requested model / effort |
|---|---|---|
| `claude-guide-walkthrough` | Claude Code 2.1.317 | `claude-opus-5-5` / medium |
| `codex-guide-walkthrough` | Codex CLI 0.166.0 | `gpt-6.1-sol` / medium |
| `opencode-guide-walkthrough` | OpenCode 2.2.5 | `opencode/glm-5.3-flash` / high |

Calls consume provider allowances or may incur charges; the runner does not buy credits or change authentication. Run only the selected profile in a new directory outside this checkout. The commands below show the available alternatives:

```sh
node scripts/run-guide-walkthrough.mjs prepare ABSOLUTE_NEW_DIRECTORY codex-guide-walkthrough
node scripts/run-guide-walkthrough.mjs walkthrough ABSOLUTE_NEW_DIRECTORY
```

Replace `ABSOLUTE_NEW_DIRECTORY` with an absolute path that does not exist, quoting paths containing spaces. With no arguments after `prepare`, the runner creates a temporary directory for the Claude profile and prints its location. CLI version mismatches stop before the model call.

The agent receives public guide snapshots with website includes expanded, normal prerequisites, and a neutral workspace instruction file. It clones the documented source, builds the development package, and attempts the prepared CSV walkthrough. It knows questions will follow but receives no previous solutions, evaluator findings, or maintainer decisions. The prompt permits npm downloads, a public source clone, and local commits/archive within disposable projects.

After the process ends, inspect `workspace/walkthrough-result.md` and saved events. Independently check a completed pilot before requesting the retrospective:

```sh
node scripts/check-guide-walkthrough.mjs ABSOLUTE_NEW_DIRECTORY
node scripts/run-guide-walkthrough.mjs review ABSOLUTE_NEW_DIRECTORY
```

The checker reruns tests and the installed check, verifies archive and evidence state, and tests CSV escaping independently. The retrospective writes `workspace/guide-review.md`. Claude resumes only its trial session; Codex and OpenCode start new processes with that trial's saved observations. Codex uses [ephemeral non-interactive execution](https://learn.chatgpt.com/docs/non-interactive-mode). The runner rejects changed guide snapshots, refuses to overwrite phase logs, and checks that the original walkthrough report remains unchanged after review. A completed process can still describe a blocked journey; review only attempted steps. A failed runner process needs a retained failure record and a new attempt.

Each phase has a ten-minute wall limit and a 64 MiB log limit. Claude receives a $2 reported-cost budget; OpenCode has a local $0.50 reported-cost stop that may overshoot. Codex exposes neither a cost limit nor a hard token cap here. Reported costs are not subscription invoices. Inspect `artifacts/` for exact arguments, context controls, CLI versions, prompts, timings, usage, and requested/observed model identity. Missing model identity is recorded as unverified. Process `passed` means the CLI protocol completed; it is not the evaluator's grade.

The time limit uses a local timer, which may act late during a stall or suspension. The runner records wall-clock and monotonic duration and rejects completion beyond either limit; this is not a provider-enforced deadline. See the [late-stop observation and reporting correction](../cli-trials/result-013.md#timeout-and-runner-correction).

For live progress, read the phase's `progress.json` under `artifacts/`; it updates every 30 seconds rather than writing progress to stdout. `stop-request.json` records the callback before child termination, and final metadata separates the stop request from termination delay. This avoids a blocked terminal reader delaying the timer on Windows.

Claude uses safe mode, Codex ignores user configuration and rules, and OpenCode uses private standalone configuration with project/Claude customization disabled. Managed instructions or provider settings may remain. Shell access is not an operating-system sandbox. Each workspace has a separate npm cache to avoid concurrent cache contention.

Use [the rubric](rubric.md) to assess outcomes and process deviations. Compare guide hashes, cloned revisions, and package hashes before calling runs equivalent: preparing together does not pin a later source clone. Preserve original attempts, including infrastructure failures. Keep raw transcripts private; retain snapshots, packages, reports, and a pilot Git bundle locally, then commit a concise evidence-based result. [Result 002: Three-agent guide walkthroughs and reviews](result-002.md) records earlier coverage; [Result 003: Fresh guide walkthrough after removing TDD](result-003.md) records the rotating Codex observation for the replacement workflow and its limits.

[The local 0.1.0 candidate observations](../release-candidate-001.md) retain an initial Claude process failure and a fresh corrected attempt. The retry passed the prepared technical route and critical review boundaries, with limited aggregate evidence review. Other affected profiles and human usability remain outstanding.

[Result 004: Candidate guide checks and a nested OpenCode regression](result-004.md) adds Codex and OpenCode observations. Codex passed; OpenCode's technical retry passed after a runner fix but missed required test-file readback, so its complete process pass remains open.
