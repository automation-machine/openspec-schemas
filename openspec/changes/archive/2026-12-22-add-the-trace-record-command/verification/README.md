# Verification of the trace record command

Three checks were made beyond the unit and integration tests. This page says what each showed.

## The prototype as oracle

`build-fixture.sh` and `scripted-runs.sh` are the prototype's scripts from the investigation design-the-trace-and-flow-check, adapted so that they run from this folder:

- the fixture's `tools/trace.mjs` is a dispatcher that sends `record` and `baseline` to the product (`automa trace`) and every other command to the prototype, so the product writes the records and the prototype's check reads them;
- plan approval is requested with `approve`, `request-changes` and `reject`, which the product has required since fix-the-options-of-plan-approval.

Run them with a built repository, Git, Node and OpenSpec 2.4.1 on the path:

```bash
bash build-fixture.sh /tmp/oracle/base
bash scripted-runs.sh /tmp/oracle/base /tmp/oracle/runs > out.txt
```

The answers are compared with the prototype's `scripted-runs.out.txt`, with commit hashes, run names and timings masked:

```bash
mask() { grep -v "^     \|request for the judge" "$1" | sed -E 's/\b[0-9a-f]{7,40}\b/HASH/g; s/direct-[0-9]{14}-HASH/direct-RUN/g; s/[0-9.]+ ?(ms|s|KB)\b/N \1/g'; }
diff <(mask ../../2026-12-21-design-the-trace-and-flow-check/prototype/scripted-runs.out.txt) <(mask out.txt)
```

`oracle.out.txt` is the output of the run on the final code, without the request for the judge that case F prints. That request lists hashes and paths of the run, and it was left out of the comparison: what the comparison shows is each case's verdict and findings, not the text of case F's request.

The folder digest was given another encoding on December 22, 2026, after a review found two folders that got the same digest. The prototype's check computes the first encoding, so repeating this comparison needs the code as it was at commit `f757ac3`.

**Result:** all 56 cases give the prototype's answer, on the first version and again on the final code after the review's corrections. One line differs, as intended: in case X9 the refusal names the options `approve, request-changes and reject` where the prototype said `approve and revise`.

The first run also showed one line that the prototype's output does not have, in case T. That was a fault in the adaptation of the script, which added the option `reject` twice, and not in the product; the script here is corrected.

## The adversarial review

One reviewer in a clean context attacked the built command in scratch repositories. It confirmed that hashes equal the committed blob hashes with line-ending conversion, a content filter, unusual file names, renames, copies, a file swapped for a folder, a detached HEAD, a worktree and a merge with conflicts, and that the refusal exits 3 and writes nothing for every decision file it tried. It found sixteen faults. Each is corrected with a test, or stated as a limit on the architecture page.

| Fault | Correction |
|---|---|
| Started in a subfolder, the command wrote a second trace there with wrong paths | Paths are relative to the top of the repository wherever the command is started |
| A symbolic link was noted with its target's hash; a submodule as removed | The working tree is read through a copy of Git's index with everything added, so each entry is what a commit would hold |
| In a shallow clone the run looked as if it undid what the branch gained since | A shallow clone without the starting commit is refused with a message |
| A changed byte in a binary file kept the folder digest | Files other than Markdown are compared byte for byte |
| Tasks written with `*`, `+` or a number were not counted | Tasks are counted with OpenSpec's own pattern |
| A schema written in another YAML style was read as having no tasks, which skipped the refusal | The schema is parsed as YAML |
| The oldest of two archive folders for one name won; `archive` was taken as a change name | The newest wins; `archive` is refused |
| Swapping the schema in the change's folder lifted the refusal | The refusal also holds when an earlier record of the run noted a schema with tasks; the rest is a stated limit |
| A local branch whose committed settings name itself gave a record with no work | Stated as a limit: the check decides what must be explained from the baseline, not from the record |
| A run file without a final line ending got two records on one line | The line ending is repaired before the next record |
| Records written at the same time shared a predecessor | The run file is written under the state lock |
| Two usage messages did not name the steps, as the scenario says | One usage message for all three |
| No Git user name gave an empty actor; a quoted answer was noted with its quotes | The actor is `unknown`; quotes are removed |
| A file in a subfolder of the decisions folder, or in a folder with another name beside the changes, was exempt | Only `*.yaml` directly in the decisions folder is bookkeeping; a change folder needs a kebab-case name |
| A repaired reference-style link changed the folder digest | Reference-style links are normalized as inline links are |
| With an archive move not yet committed, acceptance noted no digest, where the prototype noted the folder in the commit | The folder is found in the commit, as in the prototype |

These corrections make the port differ from the prototype in more places than the three the design names. Each is tighter or more exact, and for text files with inline links the folder digest equals the prototype's, which the oracle run shows.

## What is not shown

No workflow runs the command yet, so no agent has used it. The corrections after the review were not attacked again.
