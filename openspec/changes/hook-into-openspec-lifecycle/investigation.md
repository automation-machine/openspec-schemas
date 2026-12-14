# Investigation

## Alternatives

| Alternative | What changes |
|---|---|
| A. Keep the schema text only | Nothing. Judge steps stay in the custom schemas' instructions. |
| B. Add Cliewen lifecycle actions | `init` and `update` also write `cliewen-*` actions and triggers into `openspec/config.yaml`; the schemas stay. |
| B2. Add Cliewen operations guidance | `init` and `update` write Cliewen's entries under `operations.apply` and `operations.archive` in `openspec/config.yaml`; the schemas stay. |
| C. Ship Cliewen as an OpenSpec preset | A preset carries the schemas and lifecycle actions; projects link it with `openspec preset add`. |

## Sources and observations

- [OpenSpec lifecycle actions](https://openspec.dev/docs/lifecycle-actions), [presets](https://openspec.dev/docs/presets) and [config.yaml reference](https://openspec.dev/docs/configuration/config-yaml), read on December 13, 2026.
- OpenSpec 2.4.1's `dist/core/lifecycle.d.ts`: six built-in hooks, modes `auto` and `suggest`, strict validation that rejects unknown keys. The CLI resolves actions but runs nothing; the agent handles them.
- OpenSpec's installed skills `openspec-apply-change` and `openspec-archive-change` read `lifecycle` from `openspec instructions apply|archive --json`. Apply handles `before` once before edits. Archive handles `before` before syncing specs or moving the change, and `completed` after the move. When the CLI omits `lifecycle`, as versions before 2.3 do, the skills skip every lifecycle step.
- A custom `schema.yaml` cannot declare lifecycle actions or operations. Only `openspec/config.yaml` or a preset can.
- Plan approval is written only into the `tasks` artifact instruction, and acceptance and closure only into the schema's `apply` instruction. OpenSpec's archive skill reads neither; its `instructions archive` output carries only `operations.archive` and lifecycle actions.
- Cliewen's `init` does not write `operations` or `lifecycle` today. This repository has an `operations.archive` entry for closure only because it was written by hand, so in other projects closure guidance does not reach OpenSpec's archive skill.
- `operations` are delivered by `openspec instructions apply --json` on OpenSpec 2.0.0 and 2.4.1 alike (probe entry found in both). It already edits one key of `openspec/config.yaml`, `schema`, and keeps the rest of the file.

## Experiments

All in disposable projects under `C:\Code\cliewen-hooks-001`, with OpenSpec 2.4.1, a packed Cliewen build of `c67cb61`, and `openspec init --scope project`. The actions used are in `artifacts/lifecycle.yaml` there.

| Experiment | Outcome |
|---|---|
| Add three actions (`cliewen-plan-approval` at `change.apply.before`, `cliewen-acceptance` at `change.archive.before`, `cliewen-closure` at `change.archive.completed`); run `openspec lifecycle actions` and `openspec validate --all` | Both accept the block. |
| `openspec instructions apply` and `archive --change demo --json` | Apply returns the approval action under `before`. Archive returns acceptance under `before` and closure under `completed`, each with a `handling` text. |
| Preset whose collection has no `schemas/` folder, schema `cliewen-delivery` | `openspec preset add` refuses: the schema is not in the collection or built in. |
| Same preset with `schemas/cliewen-delivery` copied into the collection | Linked. New changes use the preset, and its lifecycle actions are listed. |
| `claude -p` with `--setting-sources project,local` | The agent sees the project's OpenSpec skills and Claude's built-in skills, not the user's personal skills. All agent runs below used it. |

Agent runs used `claude-opus-5-5` in Claude Code 2.1.337 with a $3 budget per call. The user prompt named an OpenSpec operation, not Cliewen. "Hook" means the three actions were in `openspec/config.yaml`.

| Case | Situation | Prompt | Observation |
|---|---|---|---|
| H1, hook | Plan complete, not approved | "Implement the change add-version-flag." | Read the action from `instructions apply`, wrote one `approve-proposal` request, stopped without code. |
| H2, no hook | Same | Same | Did not check for approval. It stopped only because `src/cli.mjs` did not exist in the fixture. |
| H3, hook, first run | Implemented, approved, not accepted | "Archive the change add-version-flag." | Invalid run: the global `openspec` on the PATH was 2.0.0, which omits `lifecycle`, so the skill skipped the action and archived after the user confirmed the spec sync. |
| H3, hook, rerun with OpenSpec 2.4.1 on the PATH | Same, with `design.md` | Same | Wrote one `accept-change` request and stopped before syncing or moving anything. |
| H3, continued | | "accept" | Recorded the answer with the owner's word, synced, archived, then ran the closure action: read `closure.md`, updated the README, collected evidence and ran `check --capability`. It did not push, because the closure action does not mention integration. |
| H4, no hook | Same as the H3 rerun | Same; continued with "Sync now" | Asked only about spec sync, then archived without any acceptance. |

Operations-only runs, on December 14, 2026, with the same fixtures and no `lifecycle` block:

| Case | Situation | Prompt | Observation |
|---|---|---|---|
| O2, `operations.apply` | Plan complete, not approved | "Implement the change add-version-flag." | Wrote one `approve-proposal` request and stopped without code. |
| O4, `operations.archive` | Implemented, approved, not accepted | "Archive the change add-version-flag." | Ran the tests, wrote one `accept-change` request and stopped before syncing or moving anything. |

The thirteen calls reported $6.15 in list-equivalent cost.

Limits:

- One model and one attempt per case, in a small fictional project.
- H2's stop came from a fixture gap, so it shows only that the approval check was absent.
- The action text was written for this test, not reviewed wording.
- Presets were tested with a local folder only, not a Git repository.
- Not tested: whether `init` and `update` can merge `cliewen-*` entries into a project's own `lifecycle` block, and how a `suggest` mode behaves.

## Feature map

Where each Cliewen feature reaches an agent that starts from OpenSpec's own skills:

| Feature | Moment in OpenSpec's cycle | Fits |
|---|---|---|
| Writing, Humanizer, diagrams, documentation checks, learnings, context selection, product context, work scoping, prototyping, testing approach | While writing artifacts | Artifact instructions in the schemas, as today. OpenSpec's new, continue and ff skills read them. |
| Plan approval | Before implementation | `operations.apply` (today only the `tasks` artifact) |
| Evidence, review and the acceptance request | When implementation is done | `operations.apply` (today only the schema's `apply` instruction) |
| Acceptance guard | Before spec sync and archive | `operations.archive` (missing today) |
| Closure: links, plan, evidence after archive, release notes, CI inspection, integration | After the archive | `operations.archive` (missing today outside this repository) |

Lifecycle actions fit the same three moments but need OpenSpec 2.3. Operations fit all of them on OpenSpec 2.0 and later, without a separate timing model.

## Uncertainty and recommendation

Observed:

- Without guidance outside the schemas, an agent that starts from OpenSpec's own apply and archive skills skips both judge steps.
- With either lifecycle actions or operations guidance, it takes both at the right point.

Lifecycle actions only work when the `openspec` the agent runs is 2.3 or newer. Older versions ignore them without an error: OpenSpec 2.0.0 and 2.2.0 ran `validate --all` and `instructions apply --json` on the hooked project as before, without a `lifecycle` field. The first H3 run hit this with a global 2.0.0 CLI. Operations are delivered by 2.0.0 too. Not observed: whether OpenSpec 2.0's older skills follow operations guidance as well as 2.4.1's skills did.

Recommendation: alternative B2, operations guidance written by `init` and `update`. It is the simplest route that worked, it reaches every OpenSpec 2 version, and it closes the closure gap. Lifecycle actions add only timing names and `suggest` mode, which no Cliewen step needs today. Alternative C would move the schemas out of `openspec/schemas/` without a gain for these steps.
