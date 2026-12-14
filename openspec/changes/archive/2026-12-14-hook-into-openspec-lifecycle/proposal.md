# Investigation proposal

## Question and motivation

Should Cliewen attach its judge steps and closure work to OpenSpec's own lifecycle hooks and operations, and should it be delivered as an OpenSpec preset?

Today Cliewen's guidance lives in the custom schemas' artifact instructions and in one `operations.archive` entry in `openspec/config.yaml`. OpenSpec runs its own cycle around those artifacts, and its skills do not know Cliewen's steps. In [the plan approval and acceptance agent trial](../../../../docs/testing/decision-guidance-agent-001.md), OpenSpec's new-change skill stopped after the first artifact, and the agent explained the stop as a Cliewen approval rule. Plan approval actually comes after `tasks.md`. The same trial found that the closure work after archive asked for a commit that acceptance refuses.

OpenSpec 2.3 and 2.4 added extension points that run at fixed places in its cycle:

- **Lifecycle actions:** named agent instructions in `openspec/config.yaml`, triggered at `change.create.before`, `change.create.completed`, `change.apply.before`, `change.apply.completed`, `change.archive.before` and `change.archive.completed`, in mode `auto` or `suggest`. Agents receive them through `openspec instructions <operation> --change <id> --json`, which OpenSpec's skills and its `/openspec` router read.
- **Operations:** guidance for how apply and archive are carried out.
- **Presets:** a schema plus context, rules, operations and lifecycle actions, shared from a Git repository or folder and pinned by commit.

```mermaid
flowchart LR
  T[proposal → specs → tasks] --> AB{{change.apply.before}} --> I[implement] --> RB{{change.archive.before}} --> R[archive] --> RC{{change.archive.completed}}
  AB -. candidate .-> P1[plan approval]
  RB -. candidate .-> P2[acceptance of the result]
  RC -. candidate .-> P3[links, evidence, review]
```

The dotted lines are hypotheses to test, not decisions.

## Scope and constraints

- Stay on OpenSpec major version 2 and keep Cliewen's custom schemas as the base ([Decision 023: Extend OpenSpec through its conventions](../../../../docs/decisions/023-openspec-native-planning-and-closure.md)).
- In scope:
  - which Cliewen steps fit each hook or operation, and whether a hook makes the agent follow them more reliably than schema text alone;
  - how `cliewen-openspec init` and `update` would write lifecycle entries without overwriting a project's own entries;
  - whether a preset can carry Cliewen's schemas.
- Also in scope: the two open findings from the trial, the review record after archive and the timing of plan approval. Fixing them waits for this answer, because the answer may move them into a hook.
- Out of scope: implementing the result, changing the decision queue or acceptance check, and OpenSpec stores.

## Decision criteria and investigation limits

The answer should state, for each Cliewen step, whether it moves to a hook, an operation, or stays in the schema, with evidence for each of these:

- OpenSpec 2.4.1 accepts the configuration (`openspec lifecycle actions`, `openspec validate --all`).
- `openspec instructions apply` and `archive` deliver the actions to the agent.
- A fresh agent follows the hooked steps at least as well as in [the earlier trial](../../../../docs/testing/decision-guidance-agent-001.md), including when it starts from OpenSpec's own skills.
- Init and update can add and remove the entries safely.
- Preset support for local schemas is confirmed or ruled out.

Limits: work in disposable projects with OpenSpec 2.4.1 and a packed Cliewen build, plus at most four agent trial calls with a $3 budget each. Run trials with a separate Claude configuration directory, so only the project's OpenSpec and Cliewen skills are visible. Stop and report if OpenSpec's lifecycle validation rejects entries that Cliewen needs, or if the owner's time limit is reached.

## Existing knowledge

- [OpenSpec lifecycle actions](https://openspec.dev/docs/lifecycle-actions), [presets](https://openspec.dev/docs/presets) and [config.yaml reference](https://openspec.dev/docs/configuration/config-yaml).
- [The change flow](../../../../docs/guide/change-flow.md): where plan approval and acceptance happen today.
- [Decision 036: Present every decision point as an explicit decision request](../../../../docs/decisions/036-explicit-decision-requests.md) and [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../../../../docs/decisions/041-change-scoped-agent-trials.md).
- [The change engine plan](../../../../docs/plans/change-engine.md): its inbox holds the two trial findings.
