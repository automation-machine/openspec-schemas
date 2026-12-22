# Proposal

## Why

`automa trace record` writes the records of a tracked change, but three parts of the record side of [The trace and the flow check](../../../../docs/architecture/trace.md) are still missing, and all three are commands, not installation:

- **A direct change has no record.** The [direct route](../../../../docs/flows/direct.md) is for a small change without an OpenSpec change, such as a typo or a one-line fix. Its target flow leaves one record with the reason, which is what makes the route a recorded choice ([Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md)).
- **The record of an acceptance request is written by hand.** `trace record --step acceptance.requested` notes the content of the change folder that the judge is asked about. The design says the command that requests acceptance writes it itself, so no actor has to remember it.
- **The trace cannot change after acceptance.** The archive steps record themselves after the judge accepted, and `automa decision check` lets only `openspec/changes/`, `openspec/specs/`, `.automa/decisions/` and `.automa/reviews/` change then.

This is the third change of milestone 6.4 in [the change engine plan](../../../../docs/plans/change-engine.md). The plan had one change for all the recording that remains. It is split in two here: this change is the commands, which scripted cases can prove, and the next one is what `init` and `update` install, which needs agent runs on three hosts.

## What Changes

- **`automa trace direct --why TEXT [--by NAME]`** writes one record for a direct change, in a run file of its own, `.automa/trace/direct-<time>-<digest>.jsonl`. It notes the reason and the work paths that differ from the commit the work started from, as `trace record` does. It refuses when nothing has changed or the reason is missing.
- **`automa trace direct --why TEXT --commit REV`** writes the record after the fact, for one commit that is already made. The direct route has no order to protect, so a late record is as good as a timely one.
- **`decision request --point accept-change` writes the `acceptance.requested` record** for the change, after it has written the request.
- **Acceptance leaves the trace out of what it binds,** as it leaves out the decision files: run files `*.jsonl` and the file `baseline`, directly in `.automa/trace/`, by the classification the record command uses. So the record of the request can be committed before the judge answers, acceptance can be requested again while the run file has a new record, and the archive steps can record themselves after acceptance.
- **The acceptance guidance tells agents to commit the record** and lists the trace among what may change after the request. Without it, an agent that follows the guidance leaves the file uncommitted, and `automa cleanup` then keeps the change's worktree.
- **`decision check` says when it runs an older Automa than the project,** by the version in `.automa/manifest.json`, when a change lacks acceptance. An older version does not know the trace and can fail a change that is accepted.
- **`decision request --point accept-change` refuses a change that the commit does not hold,** such as a mistyped name, which would now also get a run file.
- **The commands say when Git ignores the file they wrote a record to,** because that record would never be committed.
- **The tree digest writes a line break in a file name unambiguously,** so two trees cannot share a digest. Trees without such names keep theirs, and so do earlier acceptances.
- **`trace record` refuses a change named like another kind of run,** `direct-`, `waiver-` or `revert-`.

Not in this change: the lifecycle actions and the managed block in `AGENTS.md` that make an actor run these commands, and recording adoption itself (the next change); `automa flow check` and the decision point for flow findings (the two after).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `run-trace`: a direct change gets a record, also after the fact.
- `change-acceptance`: requesting acceptance records the content of the change folder, and the trace may change after acceptance.

## Impact

- **Code:** `src/trace.ts` (the direct record), `src/decisions.ts` (the record at the request), `src/acceptance.ts` (the allowed paths), `src/cli.ts`, and tests.
- **Users:** one new command that nothing calls yet. A project that requests acceptance gets one new file, `.automa/trace/<change>.jsonl`, to commit with the decision file. A CI that still runs `decision check` with Automa 0.9.0 fails for an accepted change that has a committed trace file, so CI must not run an older Automa than the one that requested acceptance; the changelog and the guide say so.
- **Documentation:** `docs/guide/cli.md`, `docs/guide/decisions.md` for the new file at an acceptance request, `docs/architecture/trace.md`, `CHANGELOG.md`, and the plan, where the remaining recording becomes two changes.
- **Riskiest assumption:** that writing a trace file at every acceptance request is harmless in a project that has not adopted the trace. The alternative is to write it only when `.automa/trace/baseline` exists, which adds a rule about when the trace is in use. Chosen: always write it, because the next change gives every project a baseline when it updates. Revise if a project's tooling objects to the new file.
