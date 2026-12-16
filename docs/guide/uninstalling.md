---
type: guide
---
# Remove installed Cliewen resources

`uninstall` first exports the accepted specs to `<docsRoot>/specs/`, then removes unchanged installer-owned schemas, templates, and references plus their ownership manifest. It preserves authored docs, active/archived change files, permanent specs, project configuration, AC registry, evidence, and custom files. The npm package remains installed unless you remove it separately afterward.

## Preview first

Finish or explicitly migrate active changes that use a schema being removed. The command blocks those references, including changes inheriting a removed project default. It does not rewrite change metadata or choose how to finish a change. Archived changes are preserved and do not block removal; schema-aware commands on that history may require reinstalling its schema later.

If the project default selects Cliewen, choose an existing replacement explicitly:

```sh
npx --no-install cliewen-openspec uninstall --dry-run --default-schema spec-driven --json
```

`spec-driven` is OpenSpec's standard schema. The replacement must not be one of the schemas being removed and must pass OpenSpec's public `schema validate` command. Cliewen uses a locally resolvable OpenSpec package for that validation; if unavailable, install OpenSpec locally before retrying. Custom project/user schemas can be selected when that CLI resolves and validates them.

If the current default is unrelated or absent, omit `--default-schema`:

```sh
npx --no-install cliewen-openspec uninstall --dry-run --json
```

An unnecessary replacement flag is rejected. OpenSpec config is preserved byte-for-byte when no replacement is needed. When explicitly replacing the default, its other YAML values and comments are retained.

If the schema value anchors other fields, replacement could change those fields through aliases. Uninstall refuses that case; resolve the aliases explicitly before retrying.

## Apply the reviewed plan

The JSON preview lists `writes` and `deletes`. The only possible config write is your explicit OpenSpec default replacement; the other writes are the spec copies. Deletions are restricted to the validated ownership manifest, the files it owns, and earlier spec copies whose spec no longer exists. No dry-run recovery, writes, or deletions are performed.

For the default-replacement case:

```sh
npx --no-install cliewen-openspec uninstall --default-schema spec-driven --json
```

Otherwise run the same command without `--default-schema spec-driven`. All commands support `--root PATH`.

Local edits to any owned file stop removal. There is no force option, and matching a newer package's content does not override a mismatch with the recorded ownership hash. Review useful edits and preserve them in project-owned files before deliberately restoring the installer-owned version. Missing owned files are tolerated. Unowned files are never adopted or recursively removed; empty directories and custom files can remain.

Apply recovers a leftover valid transaction first, then checks conflicts and references before removing resources. Rollback restores deleted files, the manifest, and the original default if a write/delete fails. The manifest is removed last. A successful uninstall exits 0; invalid usage, unsupported ownership, active references, validation failures, or conflicts exit 2.

## Keep the specs

Uninstall includes [the spec export](leaving-openspec.md) in its transaction. Each `openspec/specs/<capability>/spec.md` is copied to `<docsRoot>/specs/<capability>/spec.md`, so the specs stay readable if you later delete `openspec/`. A file in `<docsRoot>/specs/` that an export did not write stops the uninstall with nothing changed.

## What remains

`.cliewen-openspec/config.yaml`, its registry, evidence, and local ignore file remain, along with authored project files. Their contents are not migrated or validated as a prerequisite to removal. Keep the registry to preserve identity history. Version 0.2.0 supports `0.1.0` and `0.2.0` manifests; alpha and other versions are rejected without automatic migration. Without a manifest, it refuses removal rather than guessing ownership. A repeated uninstall therefore reports a missing manifest.

Review the resulting Git diff. `check` reports not-installed after removal; run `init` again if you want to restore the schemas. Reinstallation retains configuration and the AC high-water marks, rather than restarting numbering. Removing the npm dependency is a separate choice, performed after the resource command if desired.

## Remove the archive guidance

Uninstall removes the [archive entry](workflow.md#archive-from-openspecs-own-skill) that starts with "Cliewen:" from `operations.archive.guidance` in `openspec/config.yaml`, and `guidance`, `archive` and `operations` when they become empty. Your other entries, keys and comments stay. If you copied the entry by hand under a different wording, remove it yourself: a stale pointer does not disable native archive, but the agent must report that it cannot load the reference.
