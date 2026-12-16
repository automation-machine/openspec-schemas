# Proposal

## Why

Agents make and meet decisions that matter for a product, and Cliewen asked for a decision record only at the design step and at an investigation's decision step. In [the decision capture investigation](../archive/2026-12-16-capture-decisions/investigation.md), an agent without guidance recorded no decision in six cases, including a credential it stored on disk without asking. With one instruction, it recorded each significant decision with the right status and skipped a trivial one. [Decision 050: Record product decisions as decision records](../../../docs/decisions/050-record-product-decisions.md) sets the rules this change delivers.

Learning notes are off by default, so quirks that agents find are lost unless the user turns them on. The owner decided that they are on by default, also in existing projects.

## What Changes

- Every artifact step, the apply step and the closure reference carry one instruction:
  - which decisions to record (architecture, design, security, data, dependencies, interfaces and contracts, or hard to reverse) and which not (cheap to undo, process steps);
  - the three sources: the user's words, including an answer to the agent's question, become `accepted`; the agent's own choice becomes `proposed`; a decision derived from the existing system becomes `inferred` with its evidence;
  - at each step, review the conversation since the last record for decisions made there;
  - a quirk becomes a learning note, or, when the project turned notes off, the user is told and offered to turn them on;
  - the handoff names each record with its status and path and asks for acceptance of proposed and inferred ones.
- The design step links to decision records instead of holding product decisions alone.
- The decision record template accepts `inferred` and says how it becomes accepted.
- Learning notes are on by default. `update` turns them on once in a project installed by an earlier version and says so; a later choice to turn them off stays.
- The learning note template records where the lesson was found: the change, plan item or milestone, or the file, command and date when it was found by chance.

## Capabilities

### New Capabilities

- `decision-capture`: the instruction that records product decisions and reports quirks.

### Modified Capabilities

- `project-learnings`: on by default, turned on once in existing projects, and a trace in each note.

## Impact

- `schemas/base/instructions/`, `schemas/base/templates/`, `src/schema-source.ts`, `src/core.ts`, tests, `docs/configuration.md`, the guides and `CHANGELOG.md`.
- Existing projects get `learnings.enabled: true` on their next `update`.
