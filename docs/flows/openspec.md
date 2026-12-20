---
type: flow
---
# OpenSpec: the change and its hook points

OpenSpec owns everything on this page, and Automa cannot change it. It is written down so that Automa's flows can name where they attach, and so that a check notices when a new OpenSpec version changes something Automa relies on. Described for OpenSpec 2.4.1.

## The states of a change

OpenSpec knows three states for a change: it does not exist, it is active under `openspec/changes/<name>/`, or it is archived under `openspec/changes/archive/<date>-<name>/`. OpenSpec's workflows are what create it, work on it and archive it. OpenSpec does not lock them into phases: its apply skill says it "can be invoked anytime", and the only gate is that apply is blocked until the artifacts it requires exist. The usual order is explore, propose, apply, verify and archive, with explore and verify optional.

```yaml flow
id: openspec-change
initial: absent
meta: {by: openspec, readOnly: true, openspec: 2.4.1}
states:
  absent:
    meta: {label: No change, workflows: [propose, new, ff, explore, onboard]}
    on:
      CREATE: active
  active:
    meta: {label: Active change, workflows: [continue, update, apply, verify, sync, archive, bulk-archive]}
    on:
      ARCHIVE: archived
  archived:
    type: final
```

<!-- flow-diagram:openspec-change:start -->
```mermaid
stateDiagram-v2
  absent : No change
  active : Active change
  [*] --> absent
  absent --> active : CREATE
  active --> archived : ARCHIVE
  archived --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class absent,active openspec
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:openspec-change:end -->

| Workflow | What it does to a change | Lifecycle hooks it handles |
|---|---|---|
| `propose`, `ff` | Create the change and write all planning artifacts. `ff` also continues an existing change. | `change.create.before`, `change.create.completed` when they create |
| `new` | Creates the change folder and writes nothing yet | `change.create.before`, `change.create.completed` |
| `explore` | Thinks through an idea. It may create a change, and it also runs on an existing one. | The create hooks, when it creates |
| `continue` | Writes the next planning artifact of an existing change | None |
| `update` | Revises planning artifacts at any point | None |
| `apply` | Implements the tasks. A cancelled or paused apply leaves the change active. | `change.apply.before`, `change.apply.completed` |
| `verify` | Checks the implementation against the artifacts | None |
| `sync` | Merges the change's spec changes into the accepted specs and keeps the change open | None |
| `archive`, `bulk-archive` | Merge the specs if chosen and move the change to the archive. A cancelled or failed archive leaves the change active. | `change.archive.before`, `change.archive.completed` |
| `onboard` | A guided tour that creates a real change, then follows apply and archive | All six, through those workflows |

## Hook points

A hook point is a place where OpenSpec lets a project attach something. Hook points are the only places where Automa attaches to OpenSpec ([Decision 063: Build on a change engine through its hook points](../decisions/063-build-on-a-change-engine-through-its-hook-points.md)). The check compares the six `change.` identifiers below with the installed OpenSpec; the other identifiers are this page's short names for the locations in the table.

```yaml hooks
openspec: 2.4.1
hookPoints:
  - {id: schema, since: "2.0"}
  - {id: schema.apply, since: "2.0"}
  - {id: config.schema, since: "2.0"}
  - {id: config.context, since: "2.0"}
  - {id: config.rules, since: "2.0"}
  - {id: operations.apply, since: "2.0"}
  - {id: operations.archive, since: "2.0"}
  - {id: change.create.before, since: "2.3"}
  - {id: change.create.completed, since: "2.3"}
  - {id: change.apply.before, since: "2.3"}
  - {id: change.apply.completed, since: "2.3"}
  - {id: change.archive.before, since: "2.3"}
  - {id: change.archive.completed, since: "2.3"}
  - {id: custom, since: "2.3"}
  - {id: preset, since: "2.4"}
```

| Hook point | Where it is | When OpenSpec hands it out | Automa today | Automa's target |
|---|---|---|---|---|
| `schema` | A schema's `artifacts[].instruction` and template | When each planning artifact is written | The Delivery, Discovery and Combined schemas | Same |
| `schema.apply` | A schema's `apply.instruction` | Each time apply runs | Continue only with an approved plan; verify and request acceptance when done | Same |
| `config.schema` | `schema:` in `openspec/config.yaml` | When a change is created without naming a schema | `automa-delivery` as the default | Same |
| `config.context`, `config.rules` | `context` and `rules.<artifact>` in `openspec/config.yaml` | With every instruction | Not used | Not used |
| `operations.apply` | `operations.apply.guidance` in `openspec/config.yaml` | Each time apply runs | Not used | Not used |
| `operations.archive` | `operations.archive.guidance` in `openspec/config.yaml` | Each time archive runs | Archive only an accepted result, then close and integrate | Same |
| `change.create.before` | `lifecycle` in `openspec/config.yaml` | By `openspec instructions create`, before the skill runs `openspec new change` | Not used | Clean up finished work |
| `change.create.completed` | Same | After the change folder exists and before any artifact is written | Not used | Record that the run started |
| `change.apply.before` | Same | Once per start or resume of apply. Skipped when apply is blocked or finds every task done. For a schema without tasks, every run. | Not used | Record that apply started and that the plan was approved |
| `change.apply.completed` | Same | When apply finishes without pausing, also when it starts with every task done | Not used | Record what apply changed |
| `change.archive.before` | Same | After archive's checks and the choice about the specs, just before anything is written. It may be followed by no `completed`, when the archive fails. | Not used | Record that the result was accepted and the tasks were done |
| `change.archive.completed` | Same | After the change folder has moved | Not used | Record what closure changed |
| `custom.<name>` | Same | When a project's own workflow asks for it | Not used | Not used |
| `preset` | A preset packages schemas, configuration and lifecycle actions for several projects | As part of the configuration | Not used | Not used |

A lifecycle action has a mode. With `auto` the actor follows the instruction without asking; with `suggest` the actor offers it and the user may decline. Automa's actions use `auto`.

## What Automa must allow for

- **OpenSpec runs nothing itself.** `openspec instructions` hands the actions to the actor, who carries them out. A step can therefore be skipped.
- **Only OpenSpec's skills hand out hooks.** The commands `openspec new change` and `openspec archive` run on their own hand out none, and neither does implementing without the apply skill. A change made that way has no records, and the flow check reports them as missing.
- **Two more cases hand out no hook:** an `openspec instructions` lookup that fails, which the archive skill is told never to let block the archive, and an action in `suggest` mode that the user declines.
- **A broken lifecycle configuration stops creating, applying and archiving a change.** That includes an action defined both in a preset and in the project.
- **The apply hooks repeat,** as the table says.
- **No built-in hook follows the archive.**
