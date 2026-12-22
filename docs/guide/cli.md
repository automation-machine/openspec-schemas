# Command reference

Run commands from the project root. All commands accept `--root PATH` to select another project. For example, `npx --no-install automa check --root ../my-project --json`. The examples below omit `npx --no-install` for readability.

This reference covers Automa 0.9.0. Use the bundled reference for an older package.

## init

```sh
automa init --dry-run
automa init
automa init --default
```

Requires OpenSpec's `specs` and `changes` directories. Installs `automa-delivery`, `automa-discovery`, `automa-all`, Decision Record and learning templates, default project config, a docs entry point if missing, a local ignore file, and an owned-file manifest. Repeating an unchanged installation produces an empty writes list. Conflicting owned files or another manifest version stop installation.

`--default` selects `automa-delivery` as the default schema in `openspec/config.yaml`; without it the current selection is preserved. Select discovery explicitly when creating a change with OpenSpec. `--dry-run` lists writes without applying them. Init prints its writes as JSON; `--json` also requests JSON errors. `--default` is supported only for init. Dry-run also works with update.

Installing a different package does not automatically refresh an existing installed schema. Use update for supported ownership manifests; do not delete project configuration or the registry to work around conflicts.

Automa also installs manifest-owned planning, closure, and prototype references. `init` and `update` also add one "Automa:" entry to `operations.archive.guidance` in `openspec/config.yaml`, which points an [archive session](workflow.md#archive-from-openspecs-own-skill) to the closure reference and the acceptance step. It leaves your other entries, keys and comments alone, and stops without writing when `operations` has an unexpected shape.

It also installs `.automa/product-context.md` for optional product intent and journeys. It creates no project goal or journey documents; existing records, configuration, and OpenSpec integrations retain their ownership. See [the workflow example](workflow.md#keep-the-users-outcome-in-view).

Automa also installs `.automa/context-selection.md`. The extra selection pass defaults to guided; [context-selection settings](../configuration.md#optional-context-selection-in-development-source) describe the explicit off choice and advisory limits.

Init/update check the running Node and selected OpenSpec CLI before recovery or installation writes, including previews. Automa requires Node 22.12+ and stable OpenSpec 2.0.0+. The project's npm installation takes precedence over PATH. See [version compatibility](../configuration.md#version-compatibility) for selection, timeout, and runtime limits.

## Choose or change a setup profile

Interactive `init` asks how you work on the project. Choose **Solo**, **Team**, or **Choose later**. For a script, pass the profile explicitly or omit it to keep the ordinary setup. Previews and JSON mode run without prompts.

```sh
automa init --profile solo --json
```

When a teammate joins a project where you had turned off review guidance, preview the switch and ask for recommendations for shared review:

```sh
automa profile team --shared-review --json
```

The preview shows the profile change and recommends enabling `features.review`. Apply just those two choices with the command below. [Requirements for switching profiles](../../openspec/specs/project-setup-profiles/spec.md#requirement-change-profiles-in-an-existing-project)

```sh
automa profile team --shared-review --apply --enable-review --json
```

To save just the profile in a script, run `automa profile team --apply --json`. To select settings interactively, run `automa profile team --apply` in a terminal. If separate clones or worktrees allocate IDs concurrently, answer yes when asked or pass `--concurrent` to see how to preview Git coordination. [Profile defaults and storage](../configuration.md#setup-profiles) Â· [Requirements for reserving IDs across clones](../../openspec/specs/acceptance-id-coordination/spec.md#requirement-durable-atomic-reservations)

## ci inspect

```sh
automa ci inspect
automa ci inspect --json
```

Reads configured GitHub.com branch policy and reports whether your selected CI checks are required. It changes no project files or host settings. Requires Node 22.12+ and an installed GitHub CLI with existing repository access. It does not install tools or start login.

Configure `ciInspection.repository` and a nonempty `requiredChecks` list first. The default mode is advisory; explicit `off` skips inspection. An omitted branch selects the repository's current default branch. See [defaults, examples and access limits](../configuration.md#ci-requirement-inspection-in-development-source).

Reports show observed, missing or unknown requirements and separate bypass visibility. For example, green CI can coexist with a missing requirement, allowing integration without that check. This command inspects policy; use CI logs to diagnose a failing test or build. Exit 0 means an advisory report completed, including missing/unknown results. Invalid settings or usage and unsupported Node exit 2.

Init, update and ordinary `check` do not query GitHub for this feature. JSON contains the inspected target and time, per-check sources, coverage and findings. Host policy can change after inspection, and the report does not authorize integration.

## docs check

```sh
automa docs check
automa docs check --json
```

Reads the project's Automa configuration and selected Markdown, reports findings, and changes no files. Requires Node 22.12+; Git, an evidence report and an OpenSpec subprocess are unnecessary. Standard installation supplies the Mermaid parser.

Local links, optional frontmatter and Mermaid syntax default to advisory checks. Set each category to `enforce` to block or `off` to skip it. The default scope is `docsRoot`; select root documents or active OpenSpec changes explicitly when needed. See [configuration, rules and limits](../configuration.md#documentation-checks-in-development-source).

| Exit | Meaning |
|---|---|
| 0 | No blocking findings; advisory warnings may still exist |
| 1 | An enforced category found an issue or could not finish |
| 2 | Invalid arguments/configuration, unsupported Node or command failure |

Inspect `categories` and `findings` in JSON. Status distinguishes `passed`, `issues`, `incomplete`, `off` and `not-applicable`; `ok` describes exit policy. No selected files is an explicit empty scope. This command checks mechanical consistency; it does not establish factual correctness or visual rendering, and it does not replace native OpenSpec validation or execution evidence.

### Check external links

Use `--external-links` to check public HTTP and HTTPS destinations from the same selected Markdown files. Run it when reviewing or maintaining external links:

```sh
automa docs check --external-links
automa docs check --external-links --json
```

The report lists each destination once with its source files and lines. A successful response is reachable. A redirect is reported without following it. HTTP 404 and 410 mean missing, while 401, 403, and 451 mean restricted. Rate limits, server errors, and connection failures are inconclusive. The check skips credential-bearing URLs, non-default ports, and destinations without an eligible public address.

The report covers Markdown links and images. URL fragments and raw HTML are outside its scope. It uses HEAD, with a GET fallback for servers that return 405 or 501, and discards the response body. It probes up to 100 destinations from up to 1,000 references, with six probes at once, four seconds per destination and 20 seconds for the network phase. URLs longer than 4,096 bytes are omitted. JSON includes these limits, source collection status, and any omitted references under `externalLinks`.

External results are advisory. The existing local checks still determine the exit code. Run the command without the flag for an offline check.

## update

```sh
automa update --dry-run --json
automa update --json
```

Refreshes or repairs owned schema files and templates using the installed package. Output contains `dryRun`, `writes`, and `deletes`. It adds new bundle files, replaces unchanged owned content, and deletes unchanged retired owned files. Edited files conflict unless they already match the new package. See [the update guide](updating.md).

Configuration, default schema, AC registry, authored changes/docs, and evidence are preserved. Apply recovers an interrupted transaction first and uses rollback; dry-run does neither. The command has no `--default` or force option. Usage, config, ownership, or write failures exit 2; success exits 0. See [the update guide](updating.md) for the full workflow and conflict rules.

Update output includes `installedVersion` (null before first installation), `targetVersion`, `compatibility`, `creates`, `replaces`, and `recoveredTransaction`. Existing `dryRun`, `writes`, and `deletes` remain. `creates` and `replaces` partition `writes`; deleted paths remain in `deletes`. Preview applies no resource changes. Apply checks current inputs again, so a conflicting edit made after preview still blocks it. If apply restores a preceding transaction, the result or subsequent error reports that recovery separately.

## uninstall

```sh
automa uninstall --dry-run --default-schema spec-driven --json
automa uninstall --default-schema spec-driven --json
```

Exports the accepted specs as [specs export](#specs-export) does, in the same transaction, then removes only unchanged installer-owned resources and the ownership manifest, preserving authored files, config, registry, evidence, and custom resources. If the project default is not being removed, omit `--default-schema`; an unnecessary replacement flag is rejected. Otherwise an explicit replacement must validate through the public OpenSpec CLI. Active changes using removed schemas block uninstall, including inherited-default references. No change metadata is rewritten.

Output includes `dryRun`, `writes`, and `deletes`. Apply supports recovery and rollback. Missing owned files are tolerated. Edited owned files conflict. The candidate accepts the same manifest versions as [update](#update), and requires a manifest. Success exits 0. Usage, validation, conflict, or operation failures exit 2. See [the uninstall guide](uninstalling.md).

## cleanup

```sh
automa cleanup BRANCH --dry-run
automa cleanup BRANCH
automa cleanup BRANCH --json
```

Removes a finished change's worktree and its local and remote branch. Run it from a checkout of the integration branch (`acceptance.branch`, default `main`) after the change was pushed or its pull request merged. `BRANCH` defaults to the current branch, but a checkout cannot remove itself, so name the branch and switch to `main` first.

A branch is finished when its tip is part of `origin/main`, or when GitHub reports that its pull request was merged with exactly that tip. The GitHub check uses the `gh` command, as [ci inspect](#ci-inspect) does. A worktree is finished when it has no uncommitted or untracked files. Files that Git ignores, such as `node_modules` or a local `.env`, are not counted as work and are deleted with the worktree. The remote branch is deleted only while it is still at the commit that was checked, so a push that arrives in between is not lost. Anything else stays, and nothing is removed for that branch:

| Report line | What it means |
|---|---|
| `not merged into main: ...` | The branch tip is not on `origin/main`, and GitHub did not confirm a merged pull request. The text says which check could not. |
| `has uncommitted or untracked files: ...` | The worktree holds work that Git would lose. The first three files are named. |
| `this is the checkout the command runs in` | Switch to `main`, or run the command from the main checkout. |
| `main is the integration branch` | The integration branch is never removed. |
| `origin/BRANCH is at ..., which has commits that are not part of origin/main` | Someone pushed commits to the remote branch that were never merged. A remote branch that is only behind the merged tip is removed. |

The text report lists what was removed, what was already gone on `origin` and what was kept with the reason. A worktree can be listed as removed with the note `the empty folder could not be deleted`: a process runs in that folder, such as the shell of the agent that finished the change, and Windows will not delete a folder in use. Git has removed its files and registration and the branches are removed too; delete the folder once the process has ended. When something inside the folder is held, the note says that the folder still holds entries. `--json` prints the same as `removed`, `gone`, `kept` and `notes`. `--dry-run` lists what it would remove and removes nothing. The command exits 0 when it keeps work or when cleanup is turned off, and 2 for a usage error such as an unknown branch. [Turn cleanup off](../configuration.md#cleanup-after-closure) with `cleanup.enabled: false`.

## specs export

```sh
automa specs export --dry-run --json
automa specs export --json
```

Copies each `openspec/specs/<capability>/spec.md` to `<docsRoot>/specs/<capability>/spec.md`, with frontmatter `exportedFrom` naming the source, a note under the title, and relative links rewritten for the new folder. A new run replaces changed copies, deletes copies whose spec is gone, and writes nothing when nothing changed. A file without `exportedFrom` at a copy's path stops the export with no files changed. The command reads files only and needs no OpenSpec. Output includes `dryRun`, `writes`, and `deletes`. Success exits 0; a conflict or another failure exits 2. See [Leave OpenSpec and keep your specs](leaving-openspec.md).

## ac next

```sh
automa ac next --capability csv-export
automa ac next EXP
```

Allocates one ID and writes the registry. The capability must be registered in `ac.capabilities`. The positional form accepts only a registered active prefix. There is no implicit global prefix. This command has no dry-run or JSON option.

The allocator considers the stored high-water mark and bracketed IDs in OpenSpec Markdown, including active and archived changes. Commit the registry. Local mode does not coordinate independent clones. To reserve IDs across clones, enable [Git coordination](#ac-coordinate-sync-resume-and-abandon).

## ac rename-prefix

```sh
automa ac rename-prefix csv-export EXPORT
```

Updates config and registry together. It preserves existing IDs and continues the capability's number sequence. The old prefix stays reserved and cannot allocate new IDs. The command rejects prefixes owned by another capability, historical prefixes, and target prefixes already present in OpenSpec documents. It has no dry-run or JSON option.

## ac coordinate, sync, resume, and abandon

Local allocation remains the default. Choose coordination for concurrent agents or contributors, including solo projects using several clones or worktrees.

```sh
automa ac coordinate origin
automa ac coordinate origin --apply
automa ac sync
automa ac next --capability csv-export
```

The first command previews the shared ref and starting counters. It reads the selected remote and may populate Git's object cache, but changes no project files or remote reservations. `--apply` publishes the seed to `refs/heads/automa/ac-allocator` and selects that authority in `.automa/ac-coordination.json`. Commit this settings file and the registry. Setup and allocation use the same single fetch/push destination; they never push your integration branch.

Run setup from a reconciled project baseline before parallel work. Upgrade all participating clients to a version containing these commands. Old clients ignore coordination settings and cannot guarantee unique reservations. Teammates pull the settings and registry, then run `ac sync`. Sync reads the authority and refreshes local counters and compatible prefix mappings; it does not allocate. If local reservations exceed the authority, preview and apply setup again to seed them before parallel use.

Normal `ac next` and `ac rename-prefix` now use the shared authority. Allocation requires online write access. Missing or replaced authority state, conflicting mappings, denied access and outages fail without local fallback. If setup was interrupted, repeat `ac coordinate` with the original remote and `--apply`; a retained setup marker blocks allocation until completion. Never reset, delete, or rewrite the allocator ref: it preserves permanent reservations and retry identities.

If another clone wins first-time setup, Git's explicit creation rejection is retained so repeating setup can join that winner. An uncertain push outcome does not allow joining a different authority automatically. Git discovery errors also stop allocation; repair Git access rather than changing or removing recovery state.

```sh
automa ac resume
automa ac abandon
```

After an interrupted request, `resume` reconciles its existing result before requesting anything new. A published reservation stays reserved even if the local write failed. `abandon` explicitly clears the pending request after checking the authority; any published number remains consumed. These commands use local Git metadata to retain the request and require the selected authority to be reachable. They have no dry-run or `--json` flag.

State writes hold an exclusive local lock. After a crash, a leftover lock blocks new writers rather than being stolen automatically. The error gives its path. Stop all Automa writers for that worktree before removing only that stale lock, then resume the request. Git projects keep runtime files under Git metadata; non-Git local projects use a machine-temporary directory identified by the error.

To return to local allocation, finish or abandon pending requests, run `ac sync`, and change the project-owned coordination file to `{"version":1,"mode":"local"}`. Commit that choice. This ends cross-clone uniqueness protection; serialize subsequent work. Ordinary init, update and uninstall preserve this file and do not change the shared ref.

## evidence compose

Use `evidence compose REPORT REPORT [...] [--json]` to write the configured evidence report from two or more original reports. Use repository-relative paths and collect every input for the same revision and scope. See [combine reports from different runners](../testing/evidence.md#combine-reports-from-different-runners).

## decision

```sh
automa decision request --point approve-proposal --subject add-csv-export --from request.yaml
automa decision list --pending --json
automa decision show add-csv-export-approve-proposal
automa decision answer add-csv-export-approve-proposal --option approve --by "A. Maintainer" --via agent --reason "Scope and tests match." --statement "Yes, go ahead."
automa decision withdraw add-csv-export-approve-proposal --reason "The plan was revised."
automa decision request --point accept-change --subject add-csv-export --from accept.yaml
automa decision check --json
```

`decision request` writes a pending request to `.automa/decisions/`, bound to the subject's files. `--from -` reads the body from standard input. `decision list` and `decision show` report each request as `pending`, `outdated`, `answered` or `stale`; `--pending` lists only requests that wait for an answer and still match their files. `decision withdraw` deletes a pending or outdated request and refuses an answered one. `decision request` refuses options other than the point's fixed three. `decision answer` adds the answer to the request's file and refuses unlisted options, answered requests and requests whose bound files changed. An `accept-change` request is bound to the committed result and the tip of the integration branch instead of to files; see [accept the result](decisions.md#accept-the-result). It is also recorded in the [trace](#trace), and with `--json` the output has a `trace` object with `recorded` and `message`, and `path` when `recorded` is true. Every subcommand accepts `--json`; the output carries `version: 1`. Errors exit with code 2. See [decision requests](decisions.md) for the format and states.

### decision check

`decision check [--candidate REV] [--base REV] [--json]` decides whether an integration may land. It looks at the changes whose files differ between the base and the candidate. A change needs acceptance when its plan was approved (`approve-proposal` answered `approve`) or it is archived; drafts and unapproved proposals pass. A change that needs acceptance passes when an `accept` answer names this base and this content, or when the accepted content is a commit between the accepted base and the candidate and only `openspec/changes/`, `openspec/specs/`, decision files, test review records under `.automa/reviews/` and the [trace](#trace) changed after it. That second rule lets the archive made after acceptance through, also when changes accepted together are archived one push at a time. Each other change under `openspec/changes/` is checked on its own.

The candidate defaults to `HEAD`. The base defaults to the tip of `acceptance.branch` (`main` by default). The command reads the configuration from the base commit and the decisions from the candidate commit, so neither can be changed by editing the working tree. Each failing change gets a reason: `no request`, `not answered`, `answered with another option`, `base moved` or `content changed`. When the base is not in the candidate's history, for example after a force push, the range cannot be assessed and the check fails. When a change lacks acceptance and the check runs an older Automa than the one that last updated the project, the message names both versions. [Which version CI must run](change-flow.md#what-ci-checks)

The exit code is 0 when the check passes, 1 when it fails and 2 on an error. With `--json`, the result has `version`, `base`, `candidate`, `result`, `message` and one entry per change; an error prints `{"ok": false, "error": "..."}`. The project's CI runs this command on every pull request and push; [the change flow](change-flow.md#what-ci-checks) shows which base each event uses.

## trace

```bash
automa trace baseline
automa trace record --change add-csv-export --step change.apply.completed
automa trace record --change add-csv-export --step change.apply.completed --by codex
automa trace direct --why "Fix a typo in the price label"
automa trace direct --why "Fix the rounding" --commit 4f2a91c
```

These commands write the trace, a log in `.automa/trace/`. For each step of a change it notes which files differ and what the judge has answered. Each entry in the log is called a record. `decision request --point accept-change` writes a record too. Automa does not tell your AI agent to run the other commands yet, and nothing reads the records yet. The lifecycle actions that run `trace record` at OpenSpec's hooks, the guidance that tells agents to run `trace direct`, and `automa flow check`, which reads the records, are planned. Until then you can run the commands by hand to see what they write.

`trace baseline` writes the current commit's hash to `.automa/trace/baseline`. Work before that commit needs no record. Run it once, when a project starts using the trace. Running it again moves the baseline to the current commit and says so.

`trace record` appends one line of JSON to `.automa/trace/<change>.jsonl`. `--step` is one of OpenSpec's lifecycle hooks, `change.create.completed`, `change.apply.before`, `change.apply.completed`, `change.archive.before` and `change.archive.completed`, or `acceptance.requested`. `--by` names who did the step; the default is your Git user name. Automa does not verify the name.

A record holds:

- the commit the change started from: where your branch left the integration branch (`acceptance.branch`, `main` by default). Automa reads `origin/main`, or your local `main` when the clone has no `origin/main`. A remote with another name is not used;
- every file that differs from that commit, whether committed, staged, unstaged or untracked, with the Git hash of its content now and before. Decision files, review records, the trace itself and the change's own folder are left out;
- the change's folder, schema, done and open tasks, and the judge's latest answers at plan approval and acceptance;
- for `acceptance.requested`, a digest of the change's folder in the current commit. Files you have not committed are left out of this record, because the judge is asked about the commit;
- the digest of the record before it, so an edit to an earlier record shows.

Commit the files in `.automa/trace/` with your work. You can commit records after acceptance is requested or given: `decision answer` and `decision check` ignore changes to the trace, which is the `.jsonl` files and the file `baseline` directly in that folder. Any other file you put there counts as part of what was accepted.

Do not give a change a name that starts with `direct-`, `waiver-` or `revert-`, because those names are used for other kinds of records. `trace record` refuses such a change. `decision request --point accept-change` still writes the request, but cannot record it, and tells you to rename the change.

`trace direct` records a small change that has no OpenSpec change, such as a typo or a one-line fix. Make the change, run the command, and commit the file it names together with the change. The record holds your reason (`--why`) and the same list of files and hashes as above, and it gets a file of its own, `.automa/trace/direct-<time>-<digest>.jsonl`. The list covers everything that differs from the commit where your branch left the integration branch, that is, all commits on your branch, pushed or not, and your uncommitted files. To record one commit alone, use `--commit`.

If you have already committed the small change, name the commit with `--commit REV`. The record then holds what that commit changed compared with the commit before it (for a merge, its first parent), and leaves out anything you have not committed. In a shallow clone that does not have the commit before it, fetch the full history first.

`trace record --step change.apply.before` refuses when the change's schema has tasks and its plan is not approved, or the plan changed after the approval. It prints a line that starts with `REFUSED` and names the changed files, writes nothing and exits with code 3. Ask for plan approval and record the step again after `approve`. Ticking off tasks is not a change to the plan ([what counts](decisions.md#states)). The command checks when apply starts or resumes, not while it runs. A Discovery change has no tasks and is not refused.

Exit codes: 0 when the record or the baseline is written, 3 for the refusal, and 2 when the command cannot record: an unknown step, a missing or reserved change name, a missing integration branch, a plan approval file that cannot be read, no reason, no changed files, or a `--commit` that is not a commit or has no parent.

## check

```sh
automa check --change add-csv-export --json
automa check --capability export --json
automa check --json
automa check --change add-csv-export --fail-on-pending
```

Use `--change` to check a pending delta, or `--capability` to check one permanent spec. With neither option, the check covers all permanent specs. Collect a matching report first. `--json` returns `ok` and findings. [Collect evidence for one capability](../testing/evidence.md#collect-evidence-for-one-capability)

While `openspec/specs/` holds specs and `<docsRoot>/specs/` has no export, check reports the warning `specs-not-exported`; run [specs export](#specs-export) before removing OpenSpec. Installation and registry checks remain active when evidence is explicitly disabled. Evidence errors include missing reports, failed/skipped tests, missing/unknown/duplicate references, stale revisions, and dirty working trees. Pending with a reason is a warning unless `--fail-on-pending` is set. Manual verification is a warning. See [the report contract](../testing/evidence.md).

For a change whose OpenSpec metadata selects `automa-discovery`, check performs installation and registry checks only and reports `discovery-review-required` when evidence is enabled. It does not request a product test report or validate the investigation. See [discovery review](discovery.md#configuration-and-verification).

For `automa-all`, check requires valid decision outcome/status fields. Delivery requires accepted status, unskipped product specs, and ordinary evidence when enabled. No-delivery outcomes require native `skip_specs: true` and no Markdown product deltas, and return `discovery-review-required`. Findings include `all-decision-required`, `all-decision-unaccepted`, and `all-outcome-conflict`. These outcome checks remain active with evidence disabled; actual human agreement and research sufficiency require review. See [the combined workflow](all.md).

| Exit code | Meaning |
|---|---|
| 0 | No error findings; warnings and informational findings can remain |
| 1 | One or more check findings are errors |
| 2 | Command usage, configuration, report parsing, or another operation failed |

Task verification follows [evidence-first verification](../configuration.md#evidence-first-verification).

`--change` is supported only by check; `--fail-on-pending` is only supported by check. Check is read-only and does not recover a transaction or generate evidence. The separate [Node test adapter](../testing/evidence.md#collect-evidence-for-one-change) also accepts `--change NAME` when collecting reports. Use the same change name for collection and checking; a mismatched declared scope is an error.


The JSON result includes an `assessment` object alongside `ok` and `findings`. It shows the requested scope, selected scenarios, evidence status, and other permanent capabilities. Terminal output summarizes the same scope. See [what the checker assessed](../testing/evidence.md#see-what-the-checker-assessed).

## recover

```sh
automa recover
```

Restores originals and removes new files recorded in an interrupted transaction journal. With no journal, there is nothing to restore. Use it when check reports `interrupted-transaction`; review the restored files afterward.

## Version and help

```sh
automa --version
automa --help
```

OpenSpec commands such as `new change`, `validate`, and `archive` belong to OpenSpec, not this CLI.
