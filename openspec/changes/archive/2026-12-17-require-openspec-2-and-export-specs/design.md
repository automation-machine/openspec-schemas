# Design

## Context

[Decision 048: Require OpenSpec 2 or newer](../../../../docs/decisions/048-require-openspec-2.md) sets the minimum. [Decision 046: Export accepted specs when a team leaves OpenSpec](../../../../docs/decisions/046-export-accepted-specs-when-leaving.md) sets the export, its run by `uninstall`, the guide and the `check` warning. This design covers how.

```mermaid
flowchart LR
  S[openspec/specs/&lt;capability&gt;/spec.md] -->|specs export| D[&lt;docsRoot&gt;/specs/&lt;capability&gt;/spec.md]
  U[uninstall] -->|same transaction| D
  U --> R[remove installed resources]
  C[check] -.->|no export yet: warning| D
```

## Approach and Alternatives

- **Minimum version:** `requirements.openspec` in `src/release.ts` becomes `'2.0.0'`. The existing check and its error text stay; the error already tells the user to install a compatible OpenSpec.
- **Test versions:** packed tests loop over the minimum, 2.0.0, and the rest use the development dependency, 2.4.1. The OpenSpec 1.17-to-2.0 migration test and the 1.x upgrade routes are removed; the published 0.1.0 route runs on 2.0.0 instead. Trial preparation scripts install 2.0.0.
- **Layout:** the copy keeps OpenSpec's layout, `<capability>/spec.md`, so nested capabilities and links between specs keep working. A flat `<capability>.md` reads slightly better but breaks nesting.
- **Marker:** each copy starts with this frontmatter and a note under the title:

  ```markdown
  ---
  type: spec
  exportedFrom: openspec/specs/<capability>/spec.md
  ---
  ```

  The `exportedFrom` field is how a later run tells its own copies from other files. The copy has no date, so a run with no spec changes writes nothing.
- **Links:** relative Markdown links are rewritten from the source location to the copy's location. Absolute links, anchors and URLs stay.
- **Transaction:** the export builds a map of writes and deletes and passes it to the existing `transaction` function, which gives preview, rollback and recovery. `uninstall` merges the same map into its own.
- **Warning:** `check` adds `specs-not-exported` with severity `warning` when `openspec/specs/` has a `spec.md` and no file under `<docsRoot>/specs/` has `exportedFrom`. Warnings never set `ok` to false.

## Durable Decisions

Decisions 046 and 048 cover the product choices. Layout, marker and link rewriting are design choices in this change: they shape the export format that the guide documents, so a team can read the copies without either tool.

## Risks and Verification

- Every project that has not exported sees the warning on each `check` while it uses OpenSpec. Decision 046 accepts this as the protection against deleting `openspec/`.
- Link rewriting covers inline Markdown links only; reference-style links stay as written. The guide says so.
- No agent trial: the change adds a command and a version check that deterministic tests cover. The guide is checked with `docs check` and a run of the documented commands.
