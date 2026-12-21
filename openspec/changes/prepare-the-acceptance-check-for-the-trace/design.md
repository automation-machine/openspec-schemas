# Design

## Context

[The trace and the flow check](../../../docs/architecture/trace.md) is the design this change prepares for. Its records are written by Automa commands at OpenSpec's lifecycle hooks; two of them, at the start and end of archive, come after the judge accepted. The paths allowed after acceptance are one list in `archivedAfterAcceptance` in `src/acceptance.ts`. The options of `accept-change` are checked in `treeSubject` in `src/decisions.ts`, on the request path; `approve-proposal` options are not checked at all. `validateBody` also runs when a decision file is read, so a check there would break this repository's 21 earlier plan approvals with `revise`.

## Approach and Alternatives

**Plan approval options.** Check them on the request path, where `accept-change` options are checked, with one table of fixed options per point, so the two points follow one rule and earlier files still load.

- Chosen: `approve`, `request-changes`, `reject`. Acceptance already uses `request-changes` and `reject`; only the word for yes differs, because the two answers authorize different things.
- Alternative: `approve`, `revise`, `reject`, the habit in this repository. It fixes the fault too, but keeps two words for the same answer.
- Alternative: require only that `approve` is among the options. It leaves agents free to add options that mean nothing to Automa, the cause of the fault.

**Trace after acceptance.** Add `.automa/trace/` to the allowed paths, limited to `*.jsonl` and `baseline`.

- Alternative: allow the whole folder, as `.automa/reviews/` is. Simpler by one condition, but the design states that a folder name alone exempts nothing, and the flow check will hold the same line for the trace. Decisions and reviews stay whole folders here for now: change 4 of milestone 6.4 makes `decision check` one case of the flow check, and the shared classification then applies to all three.
- Alternative: keep the trace under `.automa/reviews/trace/`, which the check already allows, as the prototype's agent runs did. That avoids this code change, but mixes the trace with review records whose rules differ, and the design names its own folder.

## Durable Decisions

No new decision record. Both points follow [Decision 064: A judge decides from a decision request](../../../docs/decisions/064-a-judge-decides-from-a-decision-request.md) and its amendment of December 21, 2026; the trace folder follows [Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md).

## Risks and Verification

- **Risk:** an agent or a script outside this repository writes plan approval requests with `revise`. It now gets a plain error naming the three options and asks again. Existing decision files are not validated again, so their answers still count.
- **Verification:** integration tests for DESQ-027, DESQ-028, DESQ-029 and ACPT-027, the tests that write new requests with `revise` changed to `request-changes`, `npm test`, `openspec validate`, and `automa docs check` on the changed guides. No agent trial: what an agent does changes only in the words of one request.
