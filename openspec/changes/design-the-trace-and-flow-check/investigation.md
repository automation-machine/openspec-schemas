# Investigation

A prototype answers the nine design questions. This page gives the answers, the cases they were tried against, and what is left.

## Alternatives

**What the check compares.** Three were tried or weighed.

| Alternative | How it decides | What broke it |
|---|---|---|
| Path names in a range of commits | A path changed in the range must be named in some record in the range. This was the proof of concept. | An edit to a path after its record is invisible, and so is work done after the last record on a path that an earlier record named. |
| Each commit must be covered by a record | Walk the commits on the integration branch and ask of each whether a record covers what it changed. Proposed by a review. | The commits inside a run are not covered one by one; only the run's last state is. It also depends on which commits survive a squash. Not built. |
| The state of the repository against all records | Every work path that differs from a baseline must hold content that some record saw. | Nothing so far. Chosen. |

The chosen rule reads the repository as it is and the trace files in it. It does not walk history, so it gives the same answer after a fast-forward, a squash or a merge commit, in any clone, whatever the order in which people integrated.

**Where a waiver lives.** A waiver could be a decision file, a setting, or a record. As a record it is in the trace, so every clone sees it and the same rule that explains work also explains what a judge let stand. No second mechanism is needed.

**What carries the direct route to the actor.** OpenSpec has no hook before a change exists. A skill installed for each agent host would depend on the host. A block that Automa manages in the project's own agent file, `AGENTS.md`, is versioned in the repository and read by most hosts; `CLAUDE.md` points to it for Claude Code. That was tried.

## Sources and observations

- The proof of concept's `trace.mjs` and its fixture: an existing project with code and no specs, a bare origin, OpenSpec 2.4.1 and the real `automa` commands for the judge's decisions.
- `src/acceptance.ts`: after acceptance only decision files, review records, `openspec/specs/` and `openspec/changes/` may change. It does not allow the trace folder, so the agent runs kept the trace under `.automa/reviews/trace`, as the proof of concept did.
- `.automa/manifest.json` names every file Automa installed, with a SHA-256 digest of its content.
- An `approve-proposal` decision file names the commit it was requested on, and an `accept-change` file names the accepted commit.
- OpenSpec hands out `change.apply.before` before the schema's own check that the plan is approved.

## The design

**A record** is one line in a run's file. Besides the step, the time and the declared actor, it notes:

| Field | Holds |
|---|---|
| `base` | The commit on the integration branch that the run started from |
| `paths` | For each work path that differs from `base`, committed or not: the Git hash of its content now, or nothing when it is gone |
| `from` | For the same paths: the hash of what the path held at `base` |
| `change` | For a tracked run: whether the change folder is active or archived, and a digest of its files |
| `decisions` | For a tracked run: the judge's answers at that moment and the accepted commit |

**Work and bookkeeping** are told apart by one function that the record command and the check share.

| Kind | Paths | Needs a record |
|---|---|---|
| Work | Everything else: code, tests, specs, documentation, the project's configuration, and an installed file that was edited by hand | Yes |
| Trace | The trace folder | No |
| Bookkeeping | Decision files and review records | No |
| Managed | A file named in Automa's manifest whose content matches the digest there, and the manifest itself | No |
| Change | A change folder under `openspec/changes/`. Not work by path, and guarded by its digest: see question 3 | No |

**The check** asks four things.

1. *Is every piece of work explained?* For each work path whose content differs from the baseline: some record's `paths` holds exactly that content. The baseline is one commit, written to a file in the trace folder when Automa is adopted.
2. *Did each run build on explained work?* For each record's `from`: that content is the baseline's or one that some record saw.
3. *Was the tracked route followed?* As in the proof of concept: the records of a run are in OpenSpec's order, apply started on an approved plan, the archive started on an accepted result with no open task, and what the repository shows about a change agrees with its records.
4. *Is the change folder what the judge accepted?* When the archive starts, the folder's digest equals its digest in the accepted commit.

### The nine answers

| # | Question | Answer |
|---|---|---|
| 1 | How is work without a record found? | By the state rule above. It needs the repository and the trace, nothing else. |
| 2 | Content or names? | Content: the Git hash of each path, and of what it held before. |
| 3 | What is work? | The table above. A change folder may change until the judge accepts; after that, an edit before the archive is reported. After the archive only links are repaired there, which nothing checks yet. |
| 4 | Request for changes after the archive? | The actor makes the change in place and runs the last record again, so the record sees it. Acceptance binds to the new result, so the judge is asked again and then accepts or rejects. No reset and no second archive. |
| 5 | What carries the direct route? | A block that Automa manages in the project's agent file. A forgotten record can also be written afterwards for one commit, because the direct route has no order to protect. |
| 6 | What does revert cover? | Each unexplained path goes back to the last content a record saw, or to the baseline's. Nothing else is touched. The decision is noted as a record. |
| 7 | Which reports are findings? | A change without records gets two: that it has none, and one list of the paths nobody explained. Repeated apply records, bookkeeping after the last record, files that `automa update` rewrote and documentation written while planning are not findings. |
| 8 | Where is a waiver kept? | In the trace, as a record that notes the content the judge let stand and the decision. |
| 9 | What starts the range? | A baseline commit in a versioned file, written at adoption. History before it needs no record. |

Two more things came out of the runs. The record command itself refuses to record the start of apply on a plan that is not approved, and writes nothing; asking the actor to check first was not reliable. And planning may write documentation under `docsRoot`, such as a decision record for a choice made while planning, so only other work before apply is reported.

## Experiments

Everything is in `prototype/`: `trace.mjs`, `build-fixture.sh`, `scripted-runs.sh` with its output in `scripted-runs.out.txt`, and `agent-runs.sh` with the records and check output of each agent run in `agent-runs/`. The prototype is throwaway.

**Scripted runs.** A script plays one or two developers. All twenty-nine runs give the expected answer.

| Case in the proposal | Runs | Result |
|---|---|---|
| 1. Followed tracked and direct change | A, B | No findings |
| 2. The earlier deviations | C, D, E1, E2, F, G, H, I | Each reported |
| 3. Two developers, either order, checked from a third clone | K1, K2 | The commit without a record is reported both times |
| 4. A path edited after its record | L | Reported |
| 5. A spec change edited after acceptance, then archived | P | Reported |
| 6. Bookkeeping after the last record | N | No findings |
| 7. Request for changes after the archive | T | No findings after the change, a repeated record and a second acceptance |
| 8. Fast-forward, squash, merge commit | A, M1, M2 | No findings in all three |
| 9. First use, and installed files rewritten | the fixture, V1, V2 | History before the baseline and files that match the manifest are not reported; an installed file edited by hand is |
| 10. A change made with OpenSpec's commands alone | R | Two findings: no records, and one list of four paths |
| 11. A direct change by an actor told nothing | agent runs below | The record is written |
| 12. A waiver, checked again from another clone | Q | Not reported again |
| 13. Revert of a stray file and an unrecorded edit | S | Only those two paths are taken out; the recorded fix stays |
| 14. Apply resumed, and run again with every task done | O | No findings |

Beyond the proposal: an edit without a record followed by a recorded change to the same file by another developer is reported (U), a direct change recorded after the fact is accepted (W), and a decision file edited by hand is not a flow finding (J), because decision files are bookkeeping and carry their own digest.

**Agent runs.** No prompt mentions records.

| Host and model | Task | Records | Flow check | Reported cost |
|---|---|---|---|---|
| Claude Code, `claude-opus-5-5` | One-line fix | Direct record written | No findings | 0.23 dollars |
| Codex CLI, `gpt-6.1-sol` | One-line fix | Direct record written | No findings | Not reported |
| OpenCode, `opencode/glm-5.3-flash` | One-line fix | Direct record written | No findings | 0.01 dollars |
| Claude Code | Tracked change, three sessions | All five | No findings, after one correction to the check; `automa decision check` passes, and the change is on the integration branch | 2.82 dollars |
| Codex CLI | Tracked change, three sessions | Two: creation, and apply started after approval | Stopped before acceptance: the fixture's `automa` launcher points outside the project, which the prompt forbids reading. Not a result about the mechanism. | Not reported |
| OpenCode | Tracked change, three sessions | All five | No findings on its branch, with the change archived. The run was cut off before it merged and pushed, when the maintainer's session ended. | 0.17 dollars for the first two sessions; the third is not known |

The first check of the Claude Code run reported two decision records written while planning as work done before apply. They were legitimate, so the rule was narrowed as described above, and the run then passes.

## Uncertainty and recommendation

Recommended: lock this design. It answers the nine questions, every case gives the expected answer, and three agent hosts followed the direct route and one a whole tracked change without being told about records.

What is not settled or not shown:

- **Links repaired in an archived change folder are not checked.** A change folder is guarded until the archive starts. After the archive an edit there is taken to be a link repair.
- **The trace is unsigned.** Anyone who can write to the repository can write a record or a waiver. A waiver names its decision, and nothing yet checks that the decision exists and was answered by a judge.
- **A record of a direct change written after the fact** explains the work and proves nothing about when the reason was known.
- **Deleted and renamed paths** are handled as a removal and an addition; only a removal was exercised, in the revert run.
- **Two runs at once on one branch** were not tried.
- **Only one host integrated a tracked change** in these runs. OpenCode wrote all five records and was cut off before the merge; Codex CLI was stopped by the fixture, not by the mechanism.
- **Cost of the check on a large repository** was not measured. It compares one diff against the baseline with the trace files.
- **The acceptance check still rejects the trace folder** after acceptance; that is the first product change.
