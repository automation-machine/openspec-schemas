# Proposal

## Why

Milestone 6.4 of [the change engine plan](../../../docs/plans/change-engine.md) builds the trace designed in [the investigation design-the-trace-and-flow-check](../archive/2026-12-21-design-the-trace-and-flow-check/investigation.md). Its agent runs found a fault in today's decision queue, which this change fixes first.

**A plan approval can be requested in a form that can never approve.** Automa counts only the answer `approve` as plan approval: the apply guidance looks for it, and so does `automa decision check`. The request guidance in `schemas/base/instructions/decision-requests.md` does not name the options, and `decision request --point approve-proposal` accepts any. In an agent run on December 21, 2026, Claude Code asked for plan approval with options of its own, the judge picked the one meaning "go ahead", and the change could not be implemented. This repository's own requests use `approve`, `revise` and `reject` by habit, not by rule.

## What Changes

- **Plan approval has fixed options, like acceptance.** A request at `approve-proposal` must offer exactly `approve`, `request-changes` and `reject`, the same shape as `accept-change` with `accept`, `request-changes` and `reject`. `decision request` refuses anything else and names the three options, and the plan approval guidance names them; the acceptance guidance already names its own. `request-changes` replaces the habit `revise`, so the two points differ only in the word for yes. The rule applies when a request is written, so existing decision files still load and can be answered.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decision-queue`: a plan approval request must offer exactly `approve`, `request-changes` and `reject`, and the guidance names them.

## Impact

- **Code:** `src/decisions.ts` (option check), `schemas/base/instructions/decision-requests.md` (guidance), and their tests.
- **Users:** an agent that asked for plan approval with other options now gets a plain error and asks again with the three. A project's existing decision files are untouched.
- **Documentation:** `docs/guide/decisions.md` and `docs/guide/cli.md` show the options; `CHANGELOG.md` notes the stricter request.
- **Flows:** today's tracked route in `docs/flows/tracked-change.md` already asks for plan approval with `approve`; the page names the three options. The target flows are unchanged.
- **Riskiest assumption:** that renaming `revise` to `request-changes` costs nothing. The alternative is to keep `revise`. Both remove the fault; the rename leaves one difference fewer between the two points. A search found `revise` as an option only in tests, `docs/guide/decisions.md` and `docs/guide/change-flow.md`, all changed here, and in this repository's own decision files, which keep working.
