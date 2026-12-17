---
type: guide
---
# Update an existing installation

Installing an Automa npm package updates the CLI. Run `update` to refresh the files Automa installed in your project, such as schema definitions and templates. It preserves project configuration, the OpenSpec default, authored changes and documents, and the AC registry.

Version 0.8.2 accepts manifests from 0.1.0 through 0.8.2. Use the preview below to see which resources it will change. Alpha or unknown manifests and downgrades are rejected.

## See whether an update is available

From your project root, run:

```sh
npm ls @automation-machine/automa --depth=0
npm view @automation-machine/automa@latest version
```

The first command shows the CLI version installed in your project. The second queries npm for the version tagged `latest`. The `version` field in `.automa/manifest.json` records the version of the files installed by Automa. Check it if you have already updated the CLI and want to know whether the project files still need an update.

Choose a compatible version, then use the installation and preview steps below with that version. The preview shows what that CLI would change in your project.

## Check the requirements

The next version requires Node 22.12+ and OpenSpec 2.0.0+; 0.8.2 accepts OpenSpec 1.15.0+. Init and update check those requirements before changing project files or recovering a transaction. On OpenSpec 1.x, upgrade OpenSpec and run `openspec update` before you upgrade Automa. [Version compatibility](../configuration.md#version-compatibility)

The check prefers the project's OpenSpec npm installation; otherwise it uses PATH. It runs the selected CLI and reports its source and version. A broken or incompatible local installation blocks the operation even if a newer global version exists. Resolve the reported installation before continuing. Automa does not install or upgrade OpenSpec for you.

## Install, preview, and apply

In a project with a supported Automa installation, install 0.8.2 from npm and preview the resource update. If you already installed this version, start with the preview.

```sh
npm install --save-dev @automation-machine/automa@0.8.2
npx --no-install automa update --dry-run --json
```

In the preview, check `installedVersion`, `targetVersion`, and `compatibility`. The `creates`, `replaces`, and `deletes` lists describe the proposed file changes. `writes` includes both creations and replacements, including the manifest. Apply repeats compatibility and conflict checks in case files changed after the preview.

Installing the npm package has already changed dependencies and possibly a lockfile. A failed resource preview or resource rollback does not undo npm installation. Review both the dependency diff and the later generated-resource diff.

OpenSpec separately owns generated agent skills and command integrations. If its version changes, review its native update using the preview supported by that installed version (`openspec update --help` lists the available options). Automa update does not run that integration refresh, modify delivery preferences, or rewrite active proposal artifacts.

Review the preview's `writes` and `deletes` lists. `writes` includes templates/schema files to create or replace and the ownership manifest when it changes. `deletes` contains only retired installer-owned files. A dry run applies no writes, deletions, or interrupted-transaction recovery.

```sh
npx --no-install automa update --json
```

Update does not accept `--default`. It keeps `openspec/config.yaml` as written except for Automa's own entry under `operations.archive.guidance`, which it adds or refreshes. All commands accept `--root PATH` if you need to select a different project. An unchanged installation reports empty `writes` and `deletes` lists.

### Apply an update from a restricted workspace

An agent can preview an update in a workspace that protects Git metadata. Applying the update needs write access to the Git metadata directory because Automa uses the same lock for updates, recovery, and acceptance ID allocation. In the tested Codex CLI workspace sandbox, the preview succeeds and apply stops at this lock.

After reviewing the preview, run `npx --no-install automa update --json` in the same checkout from a host terminal or CI job with the required Git metadata access. The command repeats the preflight before writing. The agent can then continue with the updated project files.

## Ownership and conflicts

The existing `.automa/manifest.json` records the hashes of files installed by Automa. Update checks every conflict before applying its resource changes:

- An unchanged owned file can be replaced. LF and CRLF line-ending differences are tolerated.
- An owned file already identical to the new package content can keep its content and receive the current ownership hash.
- A missing owned file is recreated from the package. Newly introduced files are installed only if their paths are free.
- An existing unowned file conflicts even when its content matches. Update does not silently adopt it.
- A retired owned file is deleted only when unchanged. Local edits to a current or retired owned file stop the update.

There is no force option. Review a conflict and retain useful custom instructions in a project-owned location before deliberately restoring an installer-owned file. Do not delete the manifest, registry, or authored artifacts to bypass ownership checks. Custom schemas outside Automa's owned paths are preserved.

Update validates the manifest's paths and hashes, the project config, and the registry before writing. Use `init` if the manifest is missing. Keep the original manifest version so the CLI can select a supported upgrade path. Omitted policy settings use their defaults without changing the config file.

Test-quality policies default to `review`, so projects may see warnings about incomplete assessments. They become blocking only when you select `enforce`. See [policy configuration](../configuration.md#test-quality-and-lifecycle) to adopt or disable each independently.

## Recovery and verification

Apply uses a transaction journal and writes the new manifest last. A failed write rolls back the files and manifest. A dry run stops if recovery is pending. A normal update checks tool compatibility before recovering a valid journal and reports recovery separately. Use `recover` if you need to restore the preceding transaction on its own.

After applying, review the Git diff and validate the installed schema you use:

```sh
npx --no-install openspec schema validate automa-delivery
```

Use `automa-discovery` or `automa-all` for another workflow. Schema validation checks the installed workflow definition. To validate a change, run `npx --no-install openspec validate CHANGE --strict` with its name. Run the project's usual tests if it has any. For a project without a test command, review the resource diff and run the checks that apply to the affected files.

Use [`docs check`](cli.md#docs-check) to check selected documents after the update. If your project has configured [`ci inspect`](cli.md#ci-inspect), use it to inspect required checks on GitHub. Read the report statuses and findings even when either advisory command exits 0.

Commit the intended inputs before collecting fresh evidence for a delivery change. An old report is not rewritten or removed by update; revision freshness and contract checks can require recollection. Discovery and combined no-delivery outcomes retain their documented review-only evidence behavior. The [evidence guide](../testing/evidence.md) explains collection and scope.

The bundle includes an owned learning template and shared learnings/Humanizer instructions. Configuration can omit both settings; learnings default on and Humanizer defaults to auto. An update from a release that had learnings off by default turns them on once, sets `learnings.enabled: true` in `.automa/config.yaml`, and says so in `notices`; set it back to `false` to keep them off, and later updates leave that choice. Update does not create a knowledge collection, rewrite notes, or install an external skill. See [the settings and host limits](../configuration.md#project-learnings) before opting in.

## Move from Cliewen to Automa

Versions up to 0.8.2 were published as Cliewen, in the npm package `cliewen-openspec` with the `cliewen-openspec` command. From 0.9.0, the package is `@automation-machine/automa` and the command is `automa`. Replace the package, then let `update` move the project:

```sh
npm uninstall cliewen-openspec
npm install --save-dev @automation-machine/automa@0.9.0
npx --no-install automa update --dry-run --json
npx --no-install automa update --json
```

The preview lists every file the move writes or deletes, and `notices` describes the move. Applying it changes these things:

| Before | After |
| --- | --- |
| `.cliewen-openspec/` | `.automa/`. Your configuration, decisions, reviews and other files you added keep their content, except that an evidence report path such as `.cliewen-openspec/evidence.json` becomes `.automa/evidence.json`. Files Automa installed are written fresh. |
| Schemas `cliewen-delivery`, `cliewen-discovery`, `cliewen-all` | `automa-delivery`, `automa-discovery`, `automa-all`. Update rewrites the `schema:` line in `openspec/config.yaml` and in each active change's `.openspec.yaml`, and keeps quotes and comments. Archived changes stay as they are. |
| The archive guidance entry starting with "Cliewen:" | The same entry starting with "Automa:". |
| Acceptance ID coordination on the Git branch `cliewen/ac-allocator` | `automa/ac-allocator`. The first allocation continues from the old branch's numbers. |

Update stops before writing anything when:

- both `.cliewen-openspec/` and `.automa/` exist. Keep one, then run update again.
- a file Cliewen installed has local edits. Move your edits elsewhere or restore the file, then run update again.
- `.cliewen-openspec/transaction.json` shows an interrupted Cliewen update. Run `npx --no-install cliewen-openspec recover` before replacing the package.

Commit the move as one change, and upgrade every clone and CI job at the same time, because Cliewen cannot read `.automa/`. The move edits the `.openspec.yaml` of active changes, so `decision check` counts an approved active change as touched: commit the move on that change's branch, or when no approved change is in progress. Replace `cliewen-openspec` with `automa` in CI commands and scripts. `decision check` accepts a base from before the move, so the commit that moves the folder can be checked against an older `main`.

## Move to OpenSpec 2

OpenSpec 2 stores native skills in `.agents/skills/` and uses links or fallback copies for tools that need their own directory. It replaces the old `/opsx:` command files with skills. Ask the agent to propose, apply, or archive a change, or invoke the native skill by name, such as `/openspec-propose` in Claude Code or `$openspec-propose` in Codex.

Commit current work and customized native skills before upgrading. OpenSpec refreshes its canonical skills and can replace edits there. Keep lasting project guidance in `openspec/config.yaml` or a separately named project skill.

```sh
npm install --save-dev --save-exact @fission-ai/openspec@2.4.1
npx --no-install openspec update --dry-run
npx --no-install openspec update
```

OpenSpec can also install its skills for every project on the machine, in `~/.agents/skills/`. Updating a project refreshes only that project's skills, and OpenSpec then reports that the global skills are out of date. Refresh them by running `openspec update` outside any OpenSpec project, for example from your home directory.

The first command changes the dependency and lockfile. The preview reports integration changes; update applies them. Review the diff and any retained customized command or skill copies. Remove duplicates only after preserving useful instructions. Automa's resource update is a separate operation.

On Windows, committed links need Developer Mode and Git's `core.symlinks` enabled. If links check out as text files, native update restores tool skill copies. See [OpenSpec's upgrade instructions](https://openspec.dev/docs/upgrade-to-2) for the supported setup and customization rules.

Automa checks cover repository-local OpenSpec 2 workflows. External stores and multi-repo evidence require separate support; init and update reject those layouts before recovery or installation writes. Published 0.2.0 predates these new layout checks. Use a project with local specs and changes for this integration.
