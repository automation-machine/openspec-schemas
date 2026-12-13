# Proposal

## Why

Using the decision queue and acceptance on this repository left six gaps, recorded in the inbox of [the change engine plan](../../../../docs/plans/change-engine.md):

- An `accept-change` request made on `main` itself binds the same commit as base and candidate. The push check then compares with the remote tip and fails with "base moved". Milestone 4a hit this on December 13, 2026.
- A pending request whose bound files changed still shows as `pending`, although `answer` refuses it. There is no way to withdraw it, so milestone 2's first approval request was deleted by hand.
- A plan approval goes stale when the approved files change during implementation or move at archive. After the result has been accepted, the queue still shows the approval as `stale`, although acceptance covers the final content.
- The text output joins evidence with "; " after sentences that end in a period, and prints the reason as "because The ...".
- Two changes accepted in the same state cannot be archived in separate pushes: the second archive's check sees the first change's archive as changed content. This turned main's check red on December 13, 2026.
- Edits outside a change, such as a plan entry, cannot run between acceptance and integration, and the guidance does not say so.

## What Changes

- `decision request --point accept-change` refuses a candidate that is the base itself and says to commit the work on a branch.
- A pending request whose bound content changed is shown as `outdated`. `decision withdraw ID --reason TEXT` removes a pending or outdated request; Git keeps its history.
- An approval of a change whose result has an `accept-change` answered `accept` is shown as `answered` even when its bound files changed or moved.
- The text output lists evidence and risks one per line and prints the recommendation as "recommendation: OPTION. REASON".
- The check after acceptance allows any change under `openspec/changes/` in the archive commits, and finds the accepted state anywhere between the accepted base and the candidate; each change there is still checked on its own.
- The acceptance guidance tells agents to make edits outside the change before requesting acceptance, or as direct work after integration.
- A code comment that names the dropped milestone 3 as the first user of automatic decisions is corrected.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decision-queue`: the outdated state, withdrawal, approvals covered by an acceptance, and readable text output.
- `change-acceptance`: refusing a request without new work, archiving accepted changes one per push, and guidance on edits outside the change.

## Impact

- `src/decisions.ts`, `src/acceptance.ts`, `src/cli.ts`, `schemas/base/instructions/acceptance.md`, tests, `docs/guide/decisions.md`, `docs/guide/cli.md` and `CHANGELOG.md`.
- JSON output gains the state `outdated`; consumers that only know `pending`, `answered` and `stale` must handle it.
