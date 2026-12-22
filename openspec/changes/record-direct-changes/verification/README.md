# Verification of direct records and recorded acceptance requests

Two checks were made beyond the unit and integration tests.

## The prototype as oracle

`build-fixture.sh` and `scripted-runs.sh` are the scripts of the change add-the-trace-record-command, adapted in three ways:

- the product writes every record of work: `tools/trace.mjs` sends `record`, `direct` and `baseline` to `automa trace`, and only the check, the waiver and the revert are still the prototype's;
- `decision request --point accept-change` writes the acceptance record itself, so the script no longer does;
- the prototype's check takes the digest of a change folder from the product, because its encoding changed on December 22, 2026.

Run them from this folder with a built repository, Git, Node and OpenSpec 2.4.1 on the path:

```bash
bash build-fixture.sh /tmp/oracle/base
bash scripted-runs.sh /tmp/oracle/base /tmp/oracle/runs > out.txt
```

The script takes case names after the two folders, so the cases can be split over several work folders and run at the same time. The answers are compared with the prototype's output, with commit hashes, run names and timings masked:

```bash
mask() { grep -v "^     \|request for the judge" "$1" | sed -E 's/\b[0-9a-f]{7,40}\b/HASH/g; s/direct-[0-9]{14}-HASH/direct-RUN/g; s/[0-9.]+ ?(ms|s|KB)\b/N \1/g'; }
diff <(mask ../../archive/2026-12-21-design-the-trace-and-flow-check/prototype/scripted-runs.out.txt) <(mask out.txt)
```

**Result:** all 56 cases give the prototype's answer. One line differs, as it did for the record command: in case X9 the refusal names the options `approve, request-changes and reject`. `oracle.out.txt` is the output, without the request for the judge that case F prints.

What this shows is that records written by the product lead the prototype's check to the same verdicts. The check itself is not built yet.

## The adversarial review

One reviewer in a clean context attacked the commands and the changed check in scratch repositories, and broke the compiled code in eight ways to see whether the tests notice. It found no way to get work past `decision check`. Its findings are corrected, each with a test where a test can show it:

| Fault | Correction |
|---|---|
| The installed guidance did not mention the record, so an agent that followed it left the file uncommitted and `automa cleanup` kept the worktree | The guidance tells agents to commit the record and lists the trace among what may change after the request. The plan left installed guidance to the next change; this one sentence could not wait |
| The new wait for a lock being released on Windows only worked during the first two seconds | The two seconds count from the first refusal |
| A record was written through a symbolic link, also to a file outside the repository | A link in the trace folder is refused |
| A request passed in the middle of a merge with a conflict in the run file | A conflict refuses the request |
| For a change with a reserved name, the advice after a failed record could not be followed | The advice is to withdraw the request, rename the change and ask again |
| "No work path has changed" misled someone who had committed already | The message names `--commit` |
| `--commit ^HEAD` gave Git's raw error | It is refused as not a commit |
| A reason that starts with `--` was reported as missing | The message says that a value cannot start with `--` |
| The changelog described the mix of versions too narrowly | It says that an earlier check fails for a change with a committed trace file |
| No test covered a rename inside the trace | Tests for a rename within the trace and for work renamed into it |

Left as they are: a run file that the project ignores is not committed by `git add -A`, a project in a subfolder of its repository is not supported by the decisions either, and a mistyped change name in a request leaves a run file with that name.

## The pull request review

`/pr-review` on commit `8f4e56f` found nothing that blocks approval. After it, the specs also state what the code already did (the conflict and link refusals, the waiting for the lock, the `trace` object and the guidance), and the record of a request no longer lists untracked local files. The 56 cases and the full test suite were run again after these corrections, with the same result. One older fault is noted in the change engine plan: a file name with a line break can make two trees share a digest.

## What is not shown

No workflow tells an agent to run `trace direct` yet, so no agent has used it.
