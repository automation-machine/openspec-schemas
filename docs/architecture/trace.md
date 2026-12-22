# The trace and the flow check

Automa's heart is one question: was the flow run, and was our intent followed? This page describes the mechanism that answers the first half. Every run leaves records in a trace, and a flow check compares one commit with those records. [Decision 062: Record every run at the change engine's hook points and check it against the repository](../decisions/062-record-runs-at-hook-points-and-check-them.md) decides it; [the flows](../flows/README.md) show where each record is written.

**Status.** The commands that write records are built: `automa trace record`, `automa trace direct` and `automa trace baseline`. `automa decision request` records a request for acceptance itself. No workflow runs the other commands yet, and the rest of this page is not built. It was designed with a prototype and tried against fifty-six scripted cases and runs by three agent hosts in [the investigation design-the-trace-and-flow-check](../../openspec/changes/archive/2026-12-21-design-the-trace-and-flow-check/investigation.md), and locked by an Automa maintainer on December 21, 2026. Milestone 6.4 of [the change engine plan](../plans/change-engine.md) builds it.

## Runs and records

A run is one piece of work going through one flow: a tracked change or a direct change. Each run has one file in the trace folder, and each record is one line in it. A record is written by an Automa command, which notes what the repository shows and does not take the actor's word. The rules it notes for a change are read from the commit the run started from, so an uncommitted edit cannot bend them.

| A record notes | Why |
|---|---|
| The run, the step, the time and the declared actor | Which step this is. The time and the actor are not used by the check. |
| The commit on the integration branch that the run started from | What "before" means for this run |
| For each work path that differs from that commit, committed or not: the Git hash of its content now, and of what it held before | The first explains the work; the second shows what the run built on |
| For a tracked change: the state of its folder, its schema and whether that schema has tasks, where the documentation lives, its done and open tasks, and the judge's answers at that moment | The rules a change is judged by are the ones in force when it started |
| The digest of the record before it | An edit to an earlier record shows |

The records of a tracked change are written at OpenSpec's lifecycle hooks, one each when the change is created, when apply starts and completes, and when the archive starts and completes. One more is written when the judge is asked to accept: it notes the content of the change folder that the judge is asked about. A direct change has one record, with its reason.

Three kinds of record do not come from a step. A direct record can be written after the fact for one commit, because the direct route has no order to protect. A waiver notes what a judge let stand, and a revert notes what a judge had taken out.

### Where the trace is and what a record holds

The trace folder is `.automa/trace/`. It has no setting, because the check reads one commit and must find the trace there without first trusting a setting that the same commit can change. A run's file is `<run>.jsonl`, directly in the folder, and the baseline file is `baseline`. A tracked change's run has the change's name. A direct change's run is `direct-<time>-<digest>`, so two direct changes never share a file. A change may not have a name that starts with `direct-`, `waiver-` or `revert-`.

| Field | Holds |
|---|---|
| `version` | `1` |
| `run`, `route`, `step` | The run's name, `tracked` or `direct`, and the step |
| `why` | The reason, in a direct record |
| `observed.head`, `observed.base` | The current commit, and the commit the run started from |
| `observed.paths`, `observed.from` | For each work path that differs: the Git blob hash now and at the start, `null` when the file does not exist |
| `observed.change` | `state` (`active`, `archived` or `absent`), `path`, `schema`, `tracksTasks`, `docsRoot`, and `digest` when acceptance is requested |
| `observed.tasks` | `done` and `open` |
| `observed.decisions` | `plan` and `acceptance`: the option, `pending` or `null` |
| `observed.candidate` | When acceptance is requested: the commit the judge is asked about |
| `observed.late` | `true` when a direct record was written for a commit already made; `head` is then that commit and `base` its first parent |
| `at`, `by` | The time and the declared actor |
| `prev` | `sha256:` and the digest of the line before, or `null` |

The commit a run started from is the merge base of the current commit and the integration branch, read as `origin/<acceptance.branch>` so that a commit on the local branch that is not pushed still shows as work, and as the local branch when the clone has no such remote branch. The branch name is confirmed from the branch's own committed settings, as the acceptance check does.

## Work and bookkeeping

One classification is shared by the record command and the check.

| Kind | Paths | A record must explain it |
|---|---|---|
| Work | Code, tests, specs, documentation, configuration, and the files Automa installs | Yes |
| Trace | The run files and the baseline file in the trace folder | No |
| Bookkeeping | Decision files, and review records | No |
| Change | A change's own folder under `openspec/changes/` | No; it is frozen once the judge accepts |

A folder name alone exempts nothing: a file of another type placed among the decisions, the reviews or the trace, or beside the change folders, is work. The files Automa installs are work too, so `init` and `update` record what they write.

## The flow check

The check reads one commit and nothing else: not the working tree, not the local copy of the integration branch, not the history in between. In a clone with the full history its answer is therefore the same after a fast-forward, a squash or a merge commit, whatever the order in which people integrated, and it does not change when the work has landed. It asks four things.

```mermaid
flowchart TB
  C[One commit] --> Q1{Is every work path that differs<br/>from the baseline explained?}
  C --> Q2{Did each run build on<br/>explained content?}
  C --> Q3{Did each tracked change<br/>follow its route?}
  C --> Q4{Is each change folder<br/>what the judge accepted?}
  Q1 & Q2 & Q3 & Q4 -->|all yes| P[No findings]
  Q1 & Q2 & Q3 & Q4 -->|any no| F[Findings, as a decision request]
  F --> J{{A judge waives or reverts}}
```

1. **Is every piece of work explained?** Each work path whose content differs from the baseline holds content that some record saw, or a clean merge of recorded changes that started from the same content. The baseline is the commit before Automa was adopted, written once to a file in the trace folder.
2. **Did each run build on explained work?** What a run's latest record says a path held before is the baseline's content or content that a record saw. Without this, an edit without a record would hide inside the next recorded change to the same file.
3. **Did each tracked change follow its route?** Its records are in OpenSpec's order. Apply started on an approved plan, with nothing changed before it except documentation under `docsRoot` and Automa's two data files, its settings and its registry of acceptance IDs. The archive started on an accepted result with no open task. An archived change has the judge's answers. A change whose schema has no tasks has no plan approval and may change documentation only.
4. **Is each change folder what the judge accepted?** Its content equals what was noted when the judge was asked, with relative links normalized, because the archive moves the folder and its links are repaired afterwards.

The command reports and blocks nothing ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../decisions/047-report-and-guide-enforcement-is-the-projects.md)). It runs in closure, where the flow waits for a judge when there are findings, and wherever the project chooses, such as its own CI.

## What a judge does with findings

The findings go to a judge as a decision request that names the commit and lists what the judge decides on ([Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md)).

| Answer | What happens |
|---|---|
| Waive | A waiver record notes what the request listed. Work without a record is let stand by its content as it was in that commit, so work added afterwards is not covered. A finding about a step, a record or a decision is let stand by what it is about: the step, the record, and the content of the change's folder. A second skipped step, another edited record or a later edit to the folder is a new finding. Because the waiver is in the trace, every clone sees it. |
| Revert | Each listed path goes back to the last content a record saw, or to the baseline's. Nothing else is touched. |

A waiver or a revert counts only while the judge's decision is in the same commit. A direct change that landed without a record needs no judge: its record can be written afterwards.

## Things the commands do themselves

- **The record command refuses to record the start of apply on a plan that is not approved, or that changed after its approval,** says so, and writes nothing. `decision show` and the command use the same rule for what a changed plan is. OpenSpec hands out that hook before the schema's own approval check, and asking the actor to check first was not reliable.
- **The acceptance request writes its own record,** after the request, so the actor has no step to remember. When the record cannot be written, the request stays and the output says how to write the record.
- **Acceptance ignores the trace.** The last records of a change are written after the judge accepted it. Trace files are therefore left out of the digest that the acceptance is bound to, and they may change afterwards.
- **A block that Automa manages in the project's agent file,** `AGENTS.md`, tells the actor to record a direct change. OpenSpec has no hook before a change exists, so nothing else reaches the actor there.

## Limits

- **The trace is unsigned.** Anyone who can write to the repository can write a record with a valid chain, or a decision file with the right fields, or edit a decision after the judge answered. The check shows that records and decisions are there and agree with the repository, not who wrote them. Automa's decision check guards the decision files for plan approval and acceptance, and will guard those for flow findings once that decision point exists; signing the records is the subject of [Decision 061: Verify that a flow was followed from signed step records](../decisions/061-verify-flows-from-signed-step-records.md).
- **One record explains any amount of work.** The check shows that a reason was recorded, not that the route fits the size of the work. That is a judge's call.
- **A return to old content passes.** A commit without a record that sets a path back to content a record once saw for that path is not reported.
- **Some merges need a record:** a merge with a conflict resolved by hand, and a merge of recorded changes that started from different contents, which happens when a branch is older than two landings on the same file.
- **The check needs the baseline commit.** A clone without history gets one finding that says so. After a history rewrite the baseline is written again and a judge lets that stand; until then an old clone that still holds the earlier commits can answer differently from a fresh one. A clean merge can only be redone where the merged contents are in the clone.
- **Acceptance recognizes a trace file by its path alone.** A symbolic link or an executable file with the path of a run file is ignored too, although it is not a record. The record command itself refuses to write to a link.
- **Only content is compared.** A changed file mode is not seen, the depth of a relative link in a frozen change folder is not compared, and the files that count as bookkeeping, and Automa's two data files, may hold anything.
- **A finding a judge let stand comes back when what it is about changes.** The judge's answer covers the finding as it was. For a change that means any edit to its folder before acceptance brings the finding back for a new answer; archiving the change and repairing its links do not. An edited record that was let stand stays so when later records follow it.
- **Recording needs the integration branch in the clone.** The record command compares the work with `origin/<acceptance.branch>`, or the local branch without it, and stops with a message when neither is there. A remote with another name than `origin` is not looked at, and a stale `origin` branch makes a record list more paths, not fewer. The check falls back to the values a record noted when the commit a run started from is gone.
- **What Git ignores is not seen.** A record notes the tree Git would commit if everything were added, so an ignored file, or one marked `skip-worktree`, is in no record. A change whose folder is ignored is noted as absent, and the start of apply is refused for it.
- **Any file in a change's folder is exempt,** `openspec/changes/<name>/` with a kebab-case name, also when no run exists for that name. The folder is compared only for a change the judge accepted.
- **Acceptance notes the change folder as the current commit holds it.** An edit to the folder that is not committed when acceptance is requested is not in the digest.
- **A local branch can name itself the integration branch.** The record command reads the branch name from the branch's own committed settings, so a branch whose committed settings name itself gets a record with no work paths. The record cannot stop that; the check does not use the record's starting commit to decide what must be explained, only the baseline.
- **The refusal reads the schema from the change's own folder.** It holds when an earlier record of the run noted a schema with tasks. A change whose schema is swapped before its first record is not refused; the check sees the schema each record noted.
- **Records never expire,** and a record on a long branch repeats every path that differs from the integration branch.
- **Change folders from before the baseline are not checked,** and a schema that is not in the project's `openspec/schemas/` is taken to have tasks.
