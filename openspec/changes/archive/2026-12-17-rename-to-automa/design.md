# Design

## Context

[Decision 049: Rename Cliewen to Automa](../../../../docs/decisions/049-rename-to-automa.md) sets the names, the package `@automation-machine/automa` 0.9.0, the site repository and the deprecation of `cliewen-openspec`. The repository transfer is done; GitHub redirects the old address.

```mermaid
flowchart TD
  U["automa update"] --> B{".cliewen-openspec/ and .automa/?"}
  B -->|both| E[fail, nothing changes]
  B -->|only old| M["one transaction:<br/>move files to .automa/<br/>cliewen-* schemas → automa-*<br/>active changes + default schema<br/>archive guidance entry"]
  B -->|only new| N[normal update]
  M --> R[report the move in notices]
```

## Approach and Alternatives

- **Names in code:** `state` becomes `.automa`, the schema prefix `automa-`, and `package.json` gets the new name and the `automa` bin. The version becomes 0.9.0 at release. A mechanical rename across `src/`, `schemas/`, `test/`, `adapters/`, `scripts/` and `site/`, then a review of each user-facing sentence.
- **Move in `update`:** `planUpdate` detects a manifest in `.cliewen-openspec/` and no `.automa/`. It adds a write in `.automa/` and a delete in `.cliewen-openspec/` for every file there, deletes the old owned schema files after the usual hash check, and rewrites `schema:` in each active change's `.openspec.yaml` and in `openspec/config.yaml` with text splices, as [the archive guidance change](../archive/2026-12-14-add-archive-operations-guidance/design.md) does, so comments and formatting stay. The existing transaction gives preview, rollback and recovery. The manifest is written to `.automa/` with the new owned files.
- **Archived changes stay untouched,** including the `cliewen-*` schema in their `.openspec.yaml`. Neither OpenSpec's `validate` and `list` nor Automa read the schema of an archived change. Rewriting it made `decision check` count every archived change as touched and demand a new acceptance for each, in every project that commits the move. The owner first chose to rewrite the line and, after that finding, chose on December 17, 2026 to leave the archive alone.
- **Shared names move too,** as the owner chose on December 17, 2026. Coordination uses `automa/ac-allocator`; when the remote has only `cliewen/ac-allocator`, the first allocation starts from that branch's latest commit. An old version cannot run after the folder move is committed, so clones must upgrade together. A clone that has not pulled the move can still allocate on the old branch for a while; `check` reports duplicate IDs, and the move notice from `update` says what changed. The guide does not describe the move, because no other project uses Cliewen. The lock folder becomes `automa-ac`, and temporary folder prefixes use `automa`.
- **`decision check` across the move:** the base config is read from `.automa/config.yaml` at the base revision, falling back to `.cliewen-openspec/config.yaml`. Decisions are read from both folders, and both are left out of the accepted tree's digest, so recording or moving a decision does not change what was accepted. The paths allowed after acceptance stay `.automa/` only; the digest already covers an old decisions folder.
- **Specs:** the permanent specs are edited directly to use the new names. A rename changes no behavior, and moving 54 mentions in 14 specs through requirement deltas would need new IDs and tests for unchanged behavior. The alternative, a mapping note that leaves the old names, keeps specs that name folders that no longer exist.
- **Site:** a new repository `automation-machine/automation-machine.github.io` takes over the organization site workflow with the custom domain `automation-machine.dev`. `cliewen-openspec.github.io` publishes redirect pages, as `legacy-site-dist` did for the earlier move.

## Durable Decisions

Decision 049 covers the product choices. Moving the shared names with a fallback, leaving archived changes untouched, and editing the specs directly are design choices in this change; the owner chose the first two.

## Risks and Verification

- `automation-machine.dev` needs DNS records at the owner's registrar before the site serves. Until then the site is reachable at `automation-machine.github.io`.
- The npm organization `automation-machine` must exist before publication; only the owner can create it.
- Another tool may install an `automa` command, as Decision 049 notes.
- A mechanical rename can catch history text. The review checks that decision records, test reports, release notes and archived changes are untouched.
