---
type: guide
---
# Leave OpenSpec and keep your specs

OpenSpec keeps a project's accepted specs in `openspec/specs/`. If you stop using OpenSpec and delete `openspec/`, those specs are gone, apart from Git history. `cliewen-openspec specs export` copies them into your documentation first, as plain Markdown that needs neither tool to read. [Decision 046: Export accepted specs when a team leaves OpenSpec](../decisions/046-export-accepted-specs-when-leaving.md) explains why the copy is made on demand instead of after every archive.

```mermaid
flowchart TD
  A[Decide to leave OpenSpec] --> B["specs export --dry-run"]
  B --> C{Conflict reported?}
  C -->|yes| D[Move or remove the named file] --> B
  C -->|no| E["specs export<br/>or uninstall, which exports first"]
  E --> F["Commit &lt;docsRoot&gt;/specs/"]
  F --> G[Remove OpenSpec and openspec/]
```

## Export the specs

Preview the copies, then write them:

```sh
npx --no-install cliewen-openspec specs export --dry-run --json
npx --no-install cliewen-openspec specs export --json
```

The JSON output lists `writes` and `deletes`. Each `openspec/specs/<capability>/spec.md` becomes `<docsRoot>/specs/<capability>/spec.md`. With the default `docsRoot: docs`, `openspec/specs/billing/spec.md` becomes `docs/specs/billing/spec.md`.

The command reads and writes files only. It does not need OpenSpec, so it still works after you have removed the OpenSpec package. Without `.cliewen-openspec/config.yaml`, it uses `docs` as the documentation root.

## What a copy looks like

The copy keeps the spec text and adds frontmatter and a note under the title:

```markdown
---
type: spec
exportedFrom: openspec/specs/billing/spec.md
---
# billing Specification

> Exported from `openspec/specs/billing/spec.md`. While the project uses OpenSpec, change specs through OpenSpec changes; the next export replaces this copy.

## Purpose
...
```

`exportedFrom` marks the file as an export. The copy has no date, so exporting again without spec changes writes nothing.

Relative inline links are rewritten so they work from the new folder, and a link to another spec points to that spec's copy. External links, links to a heading in the same file, and links inside code stay as written. Reference-style links (`[text][ref]` with a definition elsewhere) are not rewritten; check them with [`docs check`](cli.md#docs-check).

## Export again

A new export replaces copies whose spec changed and deletes copies whose spec no longer exists. It touches only files with `exportedFrom`, so your own pages in `<docsRoot>/specs/`, such as an index, stay.

If a file without `exportedFrom` sits where a copy would go, the export stops, names the file, and changes nothing. Move or rename that file and run the export again.

## Uninstall exports first

`uninstall` includes the same export in the transaction that removes Cliewen's resources, so both happen or neither does. Its preview lists the copies among its `writes`, and an export conflict stops the uninstall with nothing changed. See [Remove an installation](uninstalling.md).

## The check warning

While your project has specs and no export, `cliewen-openspec check` reports the warning `specs-not-exported`. A warning never makes the check fail. It disappears after the first export, and it is there so you export before deleting `openspec/`.

## After the export

Commit `<docsRoot>/specs/`. You can then remove the OpenSpec package and the `openspec/` folder. Changes in progress and the archive of completed changes live in `openspec/changes/`; the export does not copy them, so keep that folder or rely on Git history if you need them.
