# Proposal

## Why

Automa cannot yet show that a change followed its flow. [Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md) answers that with a trace: one record per step, written by an Automa command that notes what the repository shows. The mechanism was designed and tried with a prototype in [the investigation design-the-trace-and-flow-check](../2026-12-21-design-the-trace-and-flow-check/investigation.md) and is described in [The trace and the flow check](../../../../docs/architecture/trace.md). None of it is in the product.

This is the second change of milestone 6.4 in [the change engine plan](../../../../docs/plans/change-engine.md). It builds the part everything else stands on: the command that writes a record.

## What Changes

- **`automa trace record --change NAME --step STEP [--by NAME]`** appends one record to the run file `.automa/trace/NAME.jsonl`. A record notes the step, the commit on the integration branch that the run started from, and for each work path that differs from that commit, committed or not, the Git hash of its content now and before. For the change it notes the state of its folder, its schema, whether that schema has tasks, where the documentation lives, its done and open tasks, and the judge's answers. Each record holds the digest of the one before it.
- **The steps** are OpenSpec's five lifecycle hooks, `change.create.completed`, `change.apply.before`, `change.apply.completed`, `change.archive.before` and `change.archive.completed`, and `acceptance.requested`, which also notes the content of the change folder that the judge is asked about.
- **The command refuses to record the start of apply on a plan that is not approved.** It prints `REFUSED` with the reason, writes nothing and exits 3. A schema without tasks has no plan to approve and is not refused.
- **`automa trace baseline`** writes the current commit to `.automa/trace/baseline`. Work before that commit needs no record. Running it again moves the baseline, which is needed after a history rewrite; the flow check will report a moved baseline to a judge.
- **One classification of paths,** work, trace, bookkeeping and change, in one module that the flow check will share.

Not in this change, and in this order in the plan: the lifecycle actions and the direct record (change 3), which make agents run the command; `automa flow check` (change 4); and the decision point for flow findings (change 5). Until change 3, nothing runs the command by itself, and the guide says so.

The trace folder is named here, `.automa/trace/`, because this command is the first to write there. Letting it change after acceptance stays in change 3, as planned.

## Capabilities

### New Capabilities

- `run-trace`: the records of a run, the command that writes them, the baseline and the classification of paths.

### Modified Capabilities

None.

## Impact

- **Code:** new `src/trace.ts` and `src/trace-paths.ts`, a `trace` command in `src/cli.ts`, and tests.
- **Users:** two new commands that nothing calls yet. No existing behavior changes.
- **Documentation:** `docs/guide/cli.md` describes both commands and says they are not yet part of a workflow; `docs/architecture/trace.md` names the folder, the files and the commands; `CHANGELOG.md` has an entry; `.automa/config.yaml` registers the capability's ID prefix `TRACE`.
- **Riskiest assumption:** that the product command writes records the designed check accepts. The prototype's check exists and was attacked five times, so it is the oracle: the prototype's 56 scripted cases are run with the product writing the records and the prototype checking them, and every case must give the answer it gave before. Three differences are deliberate: the refusal names `request-changes` where the prototype said `revise`; a run file in a subfolder of the trace folder is work; and a staged rename notes the old name as removed, which the prototype missed. Stop and revise if a case differs for any other reason.
