# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Assign `ACPT-023` to `ACPT-025` and `DESQ-021` to `DESQ-024`. `ACPT-025` was added after plan approval, when main's check turned red on December 13, 2026; the acceptance request names it. Check: `openspec validate fix-decision-queue-gaps` passes.
- [x] 1.2 Refuse an `accept-change` request whose candidate is the base. Tests (Integration): "A request made on the integration branch's tip", positive and negative. Check: `npm test`.
- [x] 1.3 Add the `outdated` state and `decision withdraw`. Tests (Integration): "A pending request's files change" and "Withdrawing requests", positive and negative. Check: `npm test`.
- [x] 1.4 Report an approval as `answered` when its change's result was accepted. Tests (Integration): "The approved plan changed before acceptance", positive and negative. Check: `npm test`.
- [x] 1.5 Print evidence and risks one per line and the recommendation as "OPTION. REASON", and correct the comment about milestone 3. Tests (Unit): "A request with sentences", positive and negative. Check: `npm test`.
- [x] 1.5b Let the check find the accepted state between the accepted base and the candidate, and allow any path under `openspec/changes/` after it. Tests (Integration): "Two accepted changes archived in separate pushes", positive and negative. Check: `npm test`.
- [x] 1.6 Add the outside-edits sentence to `schemas/base/instructions/acceptance.md`. Tests (Unit): "A plan entry is needed after a change", positive and negative. Check: `npm test`.
- [x] 1.7 Update `docs/guide/decisions.md`, `docs/guide/cli.md` and `CHANGELOG.md`, and remove the fixed items from the plan's inbox. Check: `cliewen-openspec docs check`.

## Final review

- [ ] 2.1 Run `npm test`, `cliewen-openspec docs check` and `openspec validate fix-decision-queue-gaps`, collect evidence for the seven scenarios, and review their cases with controlled faults.

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
