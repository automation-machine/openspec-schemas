# Design

## Context

`check` in `src/core.ts` requires `type: decision` beside `status` and `outcome` in a Combined `decision.md`. `exportedText` in `src/spec-export.ts` writes `type: spec`, but a later export recognizes its copies by `exportedFrom` alone. `planInit` in `src/core.ts` writes `type: overview` in the documentation README when a project has none. The other uses of the two fields are templates, guidance and trial scripts.

## Approach and Alternatives

Remove the condition on `type` instead of making it optional with a check of its value. An unknown field is then ignored, as `docs check` already does.

In this repository, delete only the lines `type:` and `category:` from the leading front matter, and delete the block when nothing remains. Also remove `status: active` from `docs/plans/change-engine.md`, because no reader or tool uses the status of a plan. In `docs/testing/`, clean only the documents still in use: `evidence.md`, `agent-evaluation.md`, `cli-evaluation.md`, `test-quality.md`, `pilot-prompt.md` and `release-variants/README.md`. The trial prompts under `release-variants/` stay as written, because an agent may still write `type`. Do this in a commit of its own, so the diff can be checked mechanically: no line outside a leading front matter block may change.

The guide is published from `main` between releases, and 0.9.0 rejects a Combined decision without `type`. So the examples in `docs/guide/all.md` and `docs/guide/leaving-openspec.md` keep `type` until the next release, which [the change engine plan](../../../../docs/plans/change-engine.md) records in milestone 6.4. A decision copied from the example passes in both versions.

Alternatives:

- Leave existing documents and change only the templates. It avoids a wide diff, but this repository would show two formats and agents copy what they see.
- Have `update` remove the fields in users' projects. Automa does not rewrite documents a project wrote.

`schemas/base/instructions/context-selection.md` keeps `type` in its examples of front matter, because it is about reading a project's own fields.

The installed copies in `.automa/templates/` and `openspec/schemas/` come from the published release. They change when this repository installs the next one.

## Durable Decisions

[Decision 072: Use front matter only for facts that a reader or tool uses](../../../../docs/decisions/072-front-matter-only-for-facts-that-are-used.md), accepted December 22, 2026. It amends Decisions 015 and 066.

## Risks and Verification

- A project may have copied the rule `required: [type, status]` from `docs/configuration.md`. The example changes, and the changelog tells such projects what to edit.
- The first export after the upgrade rewrites every copy once. A second export must write nothing, which SPEX-004 covers.
- The trials of older releases check for `type` in `scripts/check-csv-all-review.mjs`, `scripts/check-release-variant.mjs`, `scripts/check-quality-lifecycle-review.mjs` and `scripts/lib/trial-decisions.mjs`. They stop requiring it, so earlier results still pass.
- Verification: tests for DCAP-005, DCAP-006, LEARN-006 and INST-010, the updated SPEX-001 test, `npm test`, `npm run docs:build`, `openspec validate`, and `automa docs check`. No agent trial: an agent fills in fewer fields, and its steps do not change.
