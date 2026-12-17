# Proposal

## Why

Automa's closure guidance tells agents to repair links that the archive move breaks. When a decision record or learning note outside the change links to `openspec/changes/<name>/`, that repair edits a file outside the change after the result was accepted, and `decision check` rejects the integration as a change to accepted content. The guidance and the check contradict each other.

The 0.9.0 release trial hit this. The agent reverted the repair, integrated, then pushed the same repair as a separate commit, so edits the check had rejected reached `main` without acceptance. [Decision 055: Name active changes in plain text](../../../../docs/decisions/055-name-active-changes-in-plain-text.md) removes the cause.

## What Changes

- Writing and closure guidance tell agents that documents outside `openspec/changes/` name an active change in plain text, such as `add-match-since-filter`, and link to specs and decision records instead of into the change folder. A link to an already archived change stays allowed.
- Closure guidance repairs links only inside the archived change, which `decision check` already allows after acceptance.
- The learning note template asks agents to name the change where a lesson was found instead of linking it.

The acceptance check itself does not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-closure`: closure repairs links only inside the archived change, and documents outside the change name an active change instead of linking it.
- `project-learnings`: the learning template names the change where a lesson was found.

## Impact

- Installed guidance: `schemas/base/instructions/closure.md`, `schemas/base/instructions/writing.md` and `schemas/base/templates/learning.md`. Projects get them with `automa update`.
- Tests: `test/closure.test.mjs` and `test/decision-capture.test.mjs`.
- Durable documents: Decision 055, and the 0.9.0 CHANGELOG entry gains one line. The guides describe closure in general terms and need no change; task 1.3 checks this.
