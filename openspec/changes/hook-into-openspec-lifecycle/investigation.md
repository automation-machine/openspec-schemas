# Investigation

## Alternatives

| Alternative | What changes |
|---|---|
| A. Keep the schema text only | Nothing. Judge steps stay in the custom schemas' instructions. |
| B. Add Cliewen lifecycle actions | `init` and `update` also write `cliewen-*` actions and triggers into `openspec/config.yaml`; the schemas stay. |
| C. Ship Cliewen as an OpenSpec preset | A preset carries the schemas and lifecycle actions; projects link it with `openspec preset add`. |

## Sources and observations

- [OpenSpec lifecycle actions](https://openspec.dev/docs/lifecycle-actions), [presets](https://openspec.dev/docs/presets) and [config.yaml reference](https://openspec.dev/docs/configuration/config-yaml), read on December 13, 2026.
- OpenSpec 2.4.1's `dist/core/lifecycle.d.ts`: six built-in hooks, modes `auto` and `suggest`, strict validation that rejects unknown keys. The CLI resolves actions but runs nothing; the agent handles them.
- OpenSpec's installed skills `openspec-apply-change` and `openspec-archive-change` read `lifecycle` from `openspec instructions apply|archive --json`. Apply handles `before` once before edits. Archive handles `before` before syncing specs or moving the change, and `completed` after the move. When the CLI omits `lifecycle`, as versions before 2.3 do, the skills skip every lifecycle step.
- A custom `schema.yaml` cannot declare lifecycle actions or operations. Only `openspec/config.yaml` or a preset can.
- Cliewen's `init` does not write `operations` or `lifecycle` today. It already edits one key of `openspec/config.yaml`, `schema`, and keeps the rest of the file.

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

The eleven calls reported $5.36 in list-equivalent cost.

Limits:

- One model and one attempt per case, in a small fictional project.
- H2's stop came from a fixture gap, so it shows only that the approval check was absent.
- The action text was written for this test, not reviewed wording.
- Presets were tested with a local folder only, not a Git repository.
- Not tested: whether `init` and `update` can merge `cliewen-*` entries into a project's own `lifecycle` block, and how a `suggest` mode behaves.

## Uncertainty and recommendation

Observed:

- Without lifecycle actions, an agent that starts from OpenSpec's own apply and archive skills skips both judge steps.
- With them, it takes both steps at the right point.

The hooks only work when the `openspec` the agent runs is 2.3 or newer. Older versions ignore them without an error: OpenSpec 2.0.0 and 2.2.0 ran `validate --all` and `instructions apply --json` on the hooked project as before, without a `lifecycle` field. The first H3 run hit this with a global 2.0.0 CLI, so a project on OpenSpec 2.0 to 2.2 keeps today's behavior.

Recommendation: alternative B. It keeps the custom schemas and adds a small, removable block. Alternative C would move the schemas out of `openspec/schemas/` into a preset collection. That is a larger change to installation and updates, and it is not needed to get the hooks.
