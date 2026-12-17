# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Raise `requirements.openspec` to `2.0.0`, move packed tests to 2.0.0, remove the 1.x routes and the 1.17-to-2.0 migration test, and switch the trial preparation scripts to 2.0.0. Tests (Integration): "Exact minimums", "OpenSpec 1.x", "Missing, unsupported, or unidentifiable tools", "Tool changes after an earlier successful check", "Older runtime with pending recovery" and "Upgrading a published installation on OpenSpec 2", positive and negative. Check: `npm test`.
- [x] 1.2 Add `specs export` in `src/spec-export.ts` with the CLI command, `--dry-run` and `--json`. Tests (Integration): "First export", "Export after OpenSpec is removed", "Preview", "Export again" and "A file the export did not write", positive and negative. Check: `npm test`.
- [x] 1.3 Run the export from `uninstall` in the same transaction, and add the `specs-not-exported` warning to `check`. Tests (Integration): "Uninstall exports first", "Export conflict stops uninstall" and "Specs without an export", positive and negative. Check: `npm test`.
- [x] 1.4 Add the guide page on leaving OpenSpec with the export format, update the uninstall and CLI guides, the minimum version in `docs/configuration.md`, `README.md` and the guides, and `CHANGELOG.md`; mark milestone 8 delivered in the plan. Check: `cliewen-openspec docs check`.

## Final review

- [x] 2.1 Run `npm test`, `cliewen-openspec docs check` and `openspec validate require-openspec-2-and-export-specs`, collect evidence and review each case with controlled faults.

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
