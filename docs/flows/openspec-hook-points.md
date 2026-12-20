---
type: reference
---
# OpenSpec: hook points

A hook point is a place where OpenSpec lets a project attach something. Hook points are the only places where Automa attaches to OpenSpec ([Decision 063: Build on a change engine through its hook points](../decisions/063-build-on-a-change-engine-through-its-hook-points.md)). The identifiers below are checked against the installed OpenSpec, described here for 2.4.1; the table says what each one is.

```yaml hooks
openspec: 2.4.1
hookPoints:
  - {id: schema}
  - {id: schema.apply}
  - {id: context-and-rules}
  - {id: operations.apply}
  - {id: operations.archive}
  - {id: change.create.before, since: "2.3"}
  - {id: change.create.completed, since: "2.3"}
  - {id: change.apply.before, since: "2.3"}
  - {id: change.apply.completed, since: "2.3"}
  - {id: change.archive.before, since: "2.3"}
  - {id: change.archive.completed, since: "2.3"}
  - {id: custom, since: "2.3"}
  - {id: preset}
```

| Hook point | What OpenSpec offers | Automa today | Automa's target |
|---|---|---|---|
| `schema` | A custom schema defines a change's artifacts, their order and the instruction for each | The Delivery, Discovery and Combined schemas | Same |
| `schema.apply` | The schema's apply instruction, read by OpenSpec's apply skill | Continue only with an approved plan; verify, review and request acceptance when done | Same |
| `context-and-rules` | `context` and per-artifact `rules` in `openspec/config.yaml` | Not used | Not used |
| `operations.apply` | Guidance for apply in `openspec/config.yaml` | Not used | Not used |
| `operations.archive` | Guidance for archive in `openspec/config.yaml`, read by OpenSpec's archive skill | Archive only an accepted result, then close and integrate | Same |
| `change.create.before` | Lifecycle hook, since 2.3 | Not used | Not used |
| `change.create.completed` | Lifecycle hook, since 2.3, before any artifact is written | Not used | Record that the run started |
| `change.apply.before` | Lifecycle hook, since 2.3 | Not used | Record that implementation started and that the plan was approved |
| `change.apply.completed` | Lifecycle hook, since 2.3 | Not used | Record what implementation changed |
| `change.archive.before` | Lifecycle hook, since 2.3 | Not used | Record that the result was accepted and the tasks were done |
| `change.archive.completed` | Lifecycle hook, since 2.3 | Not used | Record what the archive changed |
| `custom.<name>` | A lifecycle hook a project defines itself, since 2.3; a project's own workflow invokes it | Not used | Not used |
| `preset` | A preset packages schemas and configuration | Not used | Not used |

Three properties of the lifecycle hooks shape Automa's flows. OpenSpec hands the instruction to the actor and runs nothing itself, so a step can be skipped. The apply hooks can come more than once for one change. And no built-in hook follows `change.archive.completed`, so work done after the archive belongs to a run of its own ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md)). Which OpenSpec version introduced the hook points other than the lifecycle hooks was not determined.
