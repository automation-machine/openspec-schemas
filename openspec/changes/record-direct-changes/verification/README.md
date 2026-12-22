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

The reviewer also noted three smaller things. An ignored run file is now named in the output, a mistyped change name is refused, and a project in a subfolder of its repository is an item in the change engine plan.

## The pull request review

`/pr-review` on commit `8f4e56f` found nothing that blocks approval. After it, the specs also state what the code already did (the conflict and link refusals, the waiting for the lock, the `trace` object and the guidance), and the record of a request no longer lists untracked local files. The 56 cases and the full test suite were run again after each later round of corrections. The last run of the suite, on the final code merged with `main` as of December 22, 2026, passed all 546 tests. The 56 cases were last run on commit `3704afb`; after it only texts, messages and the refusal of a late record changed.

## The three risks named at the first request for acceptance

The first request listed three known risks. An Automa maintainer asked for them to be addressed, and the request was withdrawn.

- **An older check in CI.** A failed `decision check` now names both versions when the project was updated with a newer Automa, and the guide tells how CI, agents and people get the same version. A check from 0.9.0 or earlier cannot say it.
- **No agent had used the command.** `agent-direct.sh` asked three agent hosts for a one-line fix in the fixture project. The prompt did not mention records; the block in the project's `AGENTS.md` did. The results are below.
- **A file name with a line break could make two trees share a digest.** Such a name is now written unambiguously. Trees without one keep their digest, so earlier acceptances stay valid.

| Agent host | Record in the same push as the fix | Reason written by the agent | The prototype's flow check |
|---|---|---|---|
| Claude Code 2.1.355, `claude-opus-5-5` | Yes | "Fix typo in README: 'form gross' should be 'from gross'" | No findings |
| Codex CLI, `gpt-6.1-sol` | Yes | "Fix README typo: form gross should be from gross." | No findings |
| OpenCode, `opencode/glm-5.3-flash` | Yes | "Fix typo in README.md: 'form gross' -> 'from gross'" | No findings |

Claude Code reported a cost of 0.11 dollars and OpenCode less than 0.01; Codex CLI reports none.

Run a host with the fixture that `build-fixture.sh` makes:

```bash
bash agent-direct.sh /tmp/oracle/base /tmp/oracle/agents claude
```

## The review of the last corrections

A reviewer in a clean context read everything after commit `8f4e56f` and found no blocking fault. The version note is now specified for the case it is for, a change that lacks acceptance; it is tested with the same version and repeats only the numbers of a version; and the design names the tests as they are. That the tree digest leaves out the file mode is older than this change and is an item in the plan.

## The second pull request review

`/pr-review` on commit `79c6273` found only four optional points, all corrected: the changelog names the reserved names, the guide says when `path` is present, the note about an ignored run file names the rule, and a record written later than its request notes the commit the judge was asked about or is refused.

## A fault under concurrent recording

The test that records six times at once failed now and then on Windows. It had two causes. The lock file can be refused for a moment while another process removes it, which was corrected first. Git can also refuse a write when two processes write the same object, and the command let Git write the objects of its snapshot into the repository. They now go to a temporary folder, so recording does not touch the repository's objects.

## The review of the texts and the last code

An Automa maintainer read "update CI and agents together" as the version of the AI agent, where the version of Automa was meant. All new texts and messages were rewritten, and a reviewer in a clean context read them as a developer who does not know the project. It found eleven sentences to correct, among them one in the installed guidance that could be read as permission to archive before the judge answers. It also reviewed the two corrections made after the second pull request review: the snapshot held in every case, and a late record after the archive is no longer answered with the advice to ask the judge again.

## What is not shown

The block in `AGENTS.md` is written by the fixture. Automa installs it in the next change, which also tries whole tracked changes with agents.
