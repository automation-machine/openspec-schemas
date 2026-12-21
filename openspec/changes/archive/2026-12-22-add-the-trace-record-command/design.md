# Design

## Context

[The trace and the flow check](../../../docs/architecture/trace.md) describes the mechanism. The prototype, `prototype/trace.mjs` in [the investigation's folder](../archive/2026-12-21-design-the-trace-and-flow-check/investigation.md), implements it in one file of 435 lines; its functions `kind`, `snapshot`, `observe`, `append`, `record` and `baseline` are the part this change moves into the product. The product is TypeScript under `src/`, one module per feature, with the CLI in `src/cli.ts` and Git helpers in `src/git-objects.ts`.

```mermaid
flowchart LR
  A[Actor or hook] --> B[trace record]
  B --> C{apply.before and<br/>plan not approved?}
  C -->|yes| D[REFUSED, exit 3,<br/>nothing written]
  C -->|no| E[Observe: base commit,<br/>work paths and hashes,<br/>change state, decisions]
  E --> F[Append one line with<br/>the digest of the line before]
```

## Approach and Alternatives

**Port, do not redesign.** The record format is the prototype's, field for field, except that the version field is `version: 1` as in decision files; the prototype's check does not read the version. The check that reads the rest was attacked five times; changing the format now would discard that evidence. Three things differ on purpose, each tighter than the prototype: only run files directly in the trace folder are trace, where the prototype also took them in subfolders; a staged rename notes the old name as removed, where the prototype read `git status -z` wrongly and missed it; and the refusal names today's three options.

**Two modules.** `src/trace-paths.ts` holds the classification and nothing else, because the flow check and, later, the acceptance check share it. `src/trace.ts` holds observing and writing.

**The trace folder is `.automa/trace/`, without a setting.** [Decision 052: Make every part of Cliewen configurable](../../../docs/decisions/052-everything-is-configurable.md) asks for a setting or an explicit reason. The reason: the check reads one commit and must find the trace there without first trusting a setting that the same commit can change.

- Alternative: `.automa/reviews/trace/`, which the acceptance check already lets change after acceptance. It needs no change to that check, but review records and run files follow different rules, and the classification would need a folder inside a folder.

**The integration branch is read from the remote.** The prototype compared with `origin/main`. The acceptance check uses the local branch. For a record the remote copy is right: a direct change committed on local `main` and not yet pushed must still show as work. The branch name comes from `acceptance.branch`, confirmed from the branch's own committed settings as `defaultBase` in `src/acceptance.ts` does, so an uncommitted edit cannot pick its own base. Without `origin/<branch>` the local branch is used, so a repository without a remote still works. A stale `origin/<branch>`, for example offline, only lists more paths. Limit: a remote with another name than `origin` is not looked at, so such a clone uses its local branch; the architecture page states this.

- Alternative: always the local branch, as the acceptance check does. One rule fewer, but unpushed commits on `main` would be invisible to the record.

**The refusal exits 3.** Exit 2 is the CLI's code for a usage error and exit 1 a failed check. A refusal is neither: the command worked and the flow says stop. The lifecycle actions in change 3 tell the actor to stop when the output starts with `REFUSED`.

**`decision request` does not write the `acceptance.requested` record yet.** The step exists in this command; wiring it into the request belongs with the other wiring in change 3.

## Durable Decisions

No new decision record. The mechanism follows Decision 062 and its amendment of December 21, 2026. The two choices above that the design left open, the folder name and the remote as the integration branch, are written into `docs/architecture/trace.md` by this change.

## Risks and Verification

- **Risk: the port differs from the prototype in a way no unit test sees.** Verified with the prototype as oracle. The archived scripts cannot run as they are: `build-fixture.sh` finds the repository by its old depth, the cases ask for plan approval with `approve` and `revise`, which the product now refuses, and the expected output holds commit hashes. So the two scripts are copied into this change's `verification/` folder with the repository path and the three options corrected, and a dispatcher installed as the fixture's `tools/trace.mjs` sends `record` and `baseline` to the product and every other command to the prototype. The answers are compared with `prototype/scripted-runs.out.txt` with commit hashes masked.
- **Risk: Windows paths and line endings.** Paths come from Git NUL-separated and hashes from `git hash-object`, as in the prototype, which was run on Windows. The tests run on this machine and in CI on Linux.
- **Review:** one adversarial review in a clean context of the product command against the architecture page, before acceptance is requested.
- **No agent run in this change:** no workflow calls the command yet. Agent runs on three hosts come with change 3.
- **Tests:** one integration test per scenario TRACE-001 to TRACE-012, a unit test for the classification, `npm test`, `openspec validate` and `automa docs check`.
