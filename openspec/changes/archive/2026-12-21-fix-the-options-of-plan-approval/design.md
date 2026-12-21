# Design

## Context

The options of `accept-change` are checked in `treeSubject` in `src/decisions.ts`, on the request path; `approve-proposal` options are not checked at all. `validateBody` also runs when a decision file is read, so a check there would break this repository's 21 earlier plan approvals with `revise`.

## Approach and Alternatives

**Plan approval options.** Check them on the request path, where `accept-change` options are checked, with one table of fixed options per point, so the two points follow one rule and earlier files still load.

- Chosen: `approve`, `request-changes`, `reject`. Acceptance already uses `request-changes` and `reject`; only the word for yes differs, because the two answers authorize different things.
- Alternative: `approve`, `revise`, `reject`, the habit in this repository. It fixes the fault too, but keeps two words for the same answer.
- Alternative: require only that `approve` is among the options. It leaves agents free to add options that mean nothing to Automa, the cause of the fault.

## Durable Decisions

No new decision record. Both points follow [Decision 064: A judge decides from a decision request](../../../docs/decisions/064-a-judge-decides-from-a-decision-request.md).

## Risks and Verification

- **Risk:** an agent or a script outside this repository writes plan approval requests with `revise`. It now gets a plain error naming the three options and asks again. Existing decision files are not validated again, so their answers still count.
- **Verification:** integration tests for DESQ-027, DESQ-028 and DESQ-029, the tests that write new requests with `revise` changed to `request-changes`, `npm test`, `openspec validate`, and `automa docs check` on the changed guides. No agent trial: what an agent does changes only in the words of one request.
