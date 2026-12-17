# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [ ] 1.1 Add the plain-text rule to `schemas/base/instructions/writing.md` and `closure.md`, and limit closure's link repair to the archived change. Tests (Unit): "Guidance names the change instead of linking it" [CLOSE-005] and "Guidance that repairs moved links anywhere is reported" [CLOSE-006]. Check: `npm test`.
- [ ] 1.2 Make `schemas/base/templates/learning.md` ask for the change's name. Tests (Unit): "A note found by chance" [LEARN-003], positive and negative. Check: `npm test`.
- [ ] 1.3 Add the behavior to the 0.9.0 entry in `CHANGELOG.md` and check the guides for text that tells agents to link changes or repair moved links. Check: `automa docs check`.

## Final review

- [ ] 2.1 Run `npm test`, `automa docs check` and `openspec validate name-active-changes-in-plain-text --strict`, collect evidence and review each case with controlled faults.
- [ ] 2.2 Repeat the 0.9.0 agent trial on a candidate packed from this branch and have it reviewed independently.

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
