# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Rename the package, command, project folder and schemas in source, schemas, tests, adapters and scripts, keeping the shared names. Tests (Integration and Unit): "A new installation", "No old name in what users read" and "Coordination after the rename", positive and negative. Check: `npm test`.
- [x] 1.2 Move a Cliewen installation in `update`. Tests (Integration): "A published installation moves", "Both folders exist" and "An old schema file has local edits", positive and negative. Check: `npm test`.
- [x] 1.3 Make `decision check` read settings and decisions from either folder and leave both decisions folders out of the tree digest. Tests (Integration): "The move is accepted", positive and negative. Check: `npm test`.
- [x] 1.4 Rename the product in the guides, README, configuration reference, `AGENTS.md`, the permanent specs and the site, add a `CHANGELOG.md` entry about the move, and leave history documents unchanged. Check: `automa docs check`.
- [x] 1.5 Move this repository's own `.cliewen-openspec/` with the new `update`, and review the result.
- [x] 1.6 Create `automation-machine/automation-machine.github.io` with the site workflow and tell the owner which DNS records to set. The custom domain and the redirect from `cliewen-openspec.github.io` follow once those records resolve, since GitHub Pages cannot serve the domain before then.

## Final review

- [x] 2.1 Run `npm test`, `automa docs check` and `openspec validate rename-to-automa`, collect evidence and review each case with controlled faults.

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
