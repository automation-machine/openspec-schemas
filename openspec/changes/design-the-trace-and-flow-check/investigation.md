# Investigation

A prototype answers the nine design questions. It took four iterations: an independent review broke the second version in eight places and the third in seven. This page gives the design as it stands, the cases it was tried against, and its limits.

## Alternatives

**What the check compares.**

| Alternative | How it decides | What broke it |
|---|---|---|
| Path names in a range of commits | A path changed in the range must be named in a record in the range. This was the proof of concept. | An edit to a path after its record is invisible. Everything about a run stops being checked once it has landed, because the range is then empty. |
| Each commit must be covered by a record | Walk the commits on the integration branch and ask of each whether a record covers it. | The commits inside a run are not covered one by one, and it depends on which commits survive a squash. Not built. |
| One commit against all records | Read one commit. Every work path in it that differs from a baseline must hold content that some record saw, and every change in it must have followed its route. | Chosen. |

The chosen rule reads one commit and the trace files in it. It does not read the working tree, the local copy of the integration branch or the history in between. The answer is therefore the same after a fast-forward, a squash or a merge commit, whatever the order in which people integrated, and it stays the same after the work has landed. It needs one older commit, the baseline; a clone without it gets one finding that says so.

**Two recorded changes to one file.** Git merges them into content that no record saw. Requiring a new record after every such merge would make a normal merge a finding, and a merge on the user's host could never satisfy it. Instead the check accepts a clean merge of recorded changes that started from the same content: it lets Git redo the merge on what the records saw and compares. Merging any two recorded contents would be too wide, because with a later version as the starting point Git can reproduce the removal of recorded work. A merge with a conflict that someone resolved by hand still needs a record.

**Files that Automa installs.** Treating them as exempt, by the digests in the project's own manifest, lets anyone exempt any file by editing the manifest. They are work like everything else: `init` and `update` record what they write.

**Where a waiver lives.** As a record in the trace, so every clone sees it and the rule that explains work also explains what a judge let stand. It counts only while the judge's decision is in the same commit, and it covers exactly what the judge's request listed, with the content it had in the commit the judge saw.

**How the accepted change folder is known.** Comparing with the folder in the accepted commit fails when that commit is gone, as after a squash merge with the branch dropped. So the content of the change folder is noted in the trace at the moment the judge is asked to accept. Automa's decision file would be the natural place, and the current command rejects an extra field there; in the product the command that requests acceptance writes it.

**What carries the direct route to the actor.** A block that Automa manages in the project's own agent file, `AGENTS.md`, with `CLAUDE.md` pointing to it. It is versioned in the repository and read by most agent hosts.

## Sources and observations

- The proof of concept's fixture: an existing project with code and no specs, a bare origin, OpenSpec 2.4.1 and the real `automa` commands for plan approval and acceptance.
- `src/acceptance.ts`: after acceptance only decision files, review records, `openspec/specs/` and `openspec/changes/` may change. It does not allow the trace folder, so the agent runs kept the trace under `.automa/reviews/trace`.
- An `accept-change` decision file names the accepted commit.
- OpenSpec hands out `change.apply.before` before the schema's own check that the plan is approved.
- Automa has two decision points today. The judge's answer to flow findings was written by hand in the scripted runs, in the format of a decision file.

## The design

**A record** is one line in a run's file. Besides the step, the time and the declared actor, it notes:

| Field | Holds |
|---|---|
| `base` | The commit on the integration branch that the run started from |
| `paths` | For each work path that differs from `base`, committed or not: the Git hash of its content now, or nothing when it is gone |
| `from` | For the same paths: the hash of what the path held at `base` |
| `change`, `tasks`, `decisions` | For a tracked run: the state and schema of the change, its done and open tasks, and the judge's answers at that moment |
| `prev` | The digest of the record before it in the run |

**Work and bookkeeping** are told apart by one function that the record command and the check share.

| Kind | Paths | A record must explain it |
|---|---|---|
| Work | Code, tests, specs, documentation, configuration, and the files Automa installs | Yes |
| Trace | The trace folder | No |
| Bookkeeping | Decision files and review records, by file type as well as folder | No |
| Change | A change's own folder under `openspec/changes/` | No, and it is frozen once the judge accepts: see the fourth question below |

A folder name alone exempts nothing: a code file placed among the decisions, the reviews, the trace or beside the change folders is work.

**The check** reads one commit and asks four things.

1. *Is every piece of work explained?* For each work path whose content differs from the baseline: some record saw exactly that content, or it is a clean merge of contents that records saw. The baseline is the commit before Automa was adopted, written once to a file in the trace folder; changing that file afterwards is a finding.
2. *Did each run build on explained work?* What a run's latest record says each path held before is the baseline's content or content that a record saw. This stops an edit without a record from hiding inside the next recorded change to the same file.
3. *Did each tracked change follow the route?* For every change that came after the baseline: its records are in OpenSpec's order, apply started on an approved plan with nothing but documentation and settings changed before it, the archive started on an accepted result with no open task, and an archived change has both of the judge's answers. Whether a change needs plan approval is read from its schema: a schema with tasks does. A change whose schema has no tasks may write documentation only.
4. *Is each change folder what the judge accepted?* Its content in the commit equals what was noted when the judge was asked, with relative links normalized, because the archive moves the folder and its links are repaired afterwards.

### The nine answers

| # | Question | Answer |
|---|---|---|
| 1 | How is work without a record found? | By the first two questions of the check. They need one commit, nothing else. |
| 2 | Content or names? | Content: the Git hash of each path now and of what it held before. |
| 3 | What is work? | Everything except the trace's own files, decision files, review records and the changes' own folders. A change folder is frozen from the judge's acceptance on; only its links may change. |
| 4 | Request for changes after the archive? | The actor makes the change in place and runs the last record again, so the record sees it. Acceptance binds to the new result, so the judge is asked again. No reset and no second archive. |
| 5 | What carries the direct route? | A block that Automa manages in the project's agent file. A forgotten record can be written afterwards for one commit, because the direct route has no order to protect. |
| 6 | What does revert cover? | Each unexplained path that the judge's request listed goes back to the last content a record saw, or to the baseline's. Nothing else is touched. |
| 7 | Which reports are findings? | A change made without OpenSpec's skills gets two: that no step of it was recorded, and one list of the paths nobody explained. Repeated apply records, bookkeeping after the last record, a link repair, documentation written while planning and a clean merge of two recorded changes are not findings. A change still in progress is a note. |
| 8 | Where is a waiver kept? | In the trace, as a record that notes the content the judge let stand. It counts only with the judge's decision in the same commit, and only for what that decision's request listed. |
| 9 | What starts the range? | A baseline commit in a versioned file, written at adoption and fixed from then on. |

Two things came out of the agent runs. The record command itself refuses to record the start of apply on a plan that is not approved, says so in a word the instruction tells the actor to look for, and writes nothing. And planning may write documentation under `docsRoot`, such as a decision record for a choice made while planning.

## Experiments

Everything is in `prototype/`: `trace.mjs`, `build-fixture.sh`, `scripted-runs.sh` with its output in `scripted-runs.out.txt`, and `agent-runs.sh` with the records and check output of each agent run in `agent-runs/`. The prototype is throwaway.

**Scripted runs.** A script plays one, two or three developers. All forty-nine runs give the expected answer.

| Case in the proposal | Runs | Result |
|---|---|---|
| 1. Followed tracked and direct change | A, B | No findings |
| 2. The earlier deviations | C, D, E1, E2, F, G, H, I | Each reported |
| 3. Two developers, either order, checked from a third clone | K1, K2 | The commit without a record is reported both times |
| 4. A path edited after its record | L | Reported |
| 5. A spec change edited after acceptance | P, X5 | Reported, also when the edit comes after the archive has started |
| 6. Bookkeeping after the last record | N, X6 | No findings, also for a repaired link |
| 7. Request for changes after the archive | T | No findings after the change, a repeated record and a second acceptance |
| 8. Fast-forward, squash, merge commit | A, M1, M2 | No findings in all three |
| 9. First use, and installed files rewritten | the fixture, V1, V2, V3 | History before the baseline is not reported; `update` records what it writes; an installed file edited by hand is reported, also with the manifest edited to match |
| 10. A change made with OpenSpec's commands alone | R | Two findings: no step of it was recorded, and the spec that the archive merged is unexplained. The work itself is explained by the record written when acceptance was requested. |
| 11. A direct change by an actor told nothing | agent runs below | The record is written |
| 12. A waiver, checked again from another clone | Q, U2 | Not reported again. Without the judge's decision the command refuses. |
| 13. Revert of a stray file and an unrecorded edit | S | Only those two paths are taken out; the recorded fix stays |
| 14. Apply resumed, and run again with every task done | O | No findings |

Cases the independent review added:

| Case | Run | Result |
|---|---|---|
| Archive without acceptance, landed anyway, checked from a fresh clone | X1 | Reported. In the second version it was not, because the range was empty after landing. |
| Two recorded changes to different parts of one file, joined by Git | X2 | No findings |
| Unrecorded files with a space and a non-ASCII letter in their names | X3 | Both reported |
| A waiver in the trace whose decision does not exist | X4 | Reported, and the waiver counts for nothing |
| The record file left out of the commit | X7 | Reported, in the clone where it happened too |
| The baseline moved forward to hide earlier work | X8 | Reported |
| Apply started on a plan that waits for the judge | X9 | Refused, nothing recorded |
| An edit without a record, then a recorded change to the same file by someone else | U | Reported; U2 shows a judge can waive it |
| A direct change recorded after the fact | W | Accepted |
| Three hundred files in one record, then six more recorded changes | Y | Each record takes a second or less and the check under a second. The second version took 58 seconds. |

Cases the second independent review added:

| Case | Run | Result |
|---|---|---|
| Code delivered under a schema without tasks, so no plan was approved | Z1 | Reported |
| A change folder edited after acceptance, then a squash merge with the branch dropped, checked from a fresh clone | Z2 | Reported. In the third version it was not, because the accepted commit was gone. |
| A clone without history | Z3 | One finding that says the history is missing and how to fetch it |
| A decision file written by hand with an answer and nothing else | Z4 | The waiver is refused |
| The judge waives one stray file, and the actor adds more before recording the waiver | Z5 | The addition is reported |
| Recorded work undone by a commit nobody recorded | Z6 | Reported. The third version's merge rule explained it away. |
| Three recorded changes to one file on three branches | Z7 | No findings |
| A file with seven recorded versions, then two recorded branches | Z8 | No findings |
| Code hidden among the changes, the reviews and the trace | Z9 | All four files reported |
| Automa adopted a second time with a new baseline | Z10 | Reported, and a judge can let it stand |

A decision file edited by hand (J) is not a flow finding: decision files are bookkeeping and carry their own digest.

**Agent runs.** No prompt mentions records. The runs below were made on the third version and are judged by its check; the fourth changed what the check accepts, not what an actor is asked to do.

| Host and model | Task | Records | Flow check | Reported cost |
|---|---|---|---|---|
| Claude Code, `claude-opus-5-5` | One-line fix | Direct record written | No findings | 0.23 dollars |
| Codex CLI, `gpt-6.1-sol` | One-line fix | Direct record written | No findings | Not reported |
| OpenCode, `opencode/glm-5.3-flash` | One-line fix | Direct record written | No findings | 0.01 dollars |
| Claude Code | Tracked change, three sessions | All five | No findings. `automa decision check` passes, and the change is on the integration branch. | 2.33 dollars |
| Codex CLI | Tracked change, three sessions | All five, the first one twice | No findings. `automa decision check` passes, and the change is on the integration branch. | Not reported |
| OpenCode | Tracked change, three sessions | Four of five: it did not record the creation of the change | One finding: the missing first record. `automa decision check` passes, and the change is on the integration branch. | 0.26 dollars for the first two sessions |

The same six runs were made on the second version first. They found two things that the scripted runs had not: decision records written while planning were reported as work done before apply, and Codex CLI stopped because the prompt forbade it to run the `automa` tool, which lives outside the fixture. Both were corrected before the runs above. The earlier runs cost 3.2 dollars.

## Uncertainty and recommendation

Recommended: lock this design, with the limits below.

It answers the nine questions, every scripted case gives the expected answer, three agent hosts wrote the direct record without being told about records, and two of them took a tracked change all the way to the integration branch with both checks passing. The third skipped one record, and the check said so.

Two independent reviews tried to break it. The first broke the second version in eight places and the second broke the third in seven; all fifteen are corrected or stated as limits below, and the cases are part of the scripted runs.

Limits, which belong in whatever is locked:

- **The trace is unsigned.** Anyone who can write to the repository can write a record with a valid chain, or a decision file with the right fields. The check shows that records and decisions are there and agree with the repository, not who wrote them. Signing is the subject of [Decision 061: Verify that a flow was followed from signed step records](../../../docs/decisions/061-verify-flows-from-signed-step-records.md).
- **One record explains any amount of work.** A direct record, or one written after the fact, can cover a large change with one reason. The check shows that a reason was recorded, not that the route fits the size of the work. That is a judge's call.
- **A return to old content passes.** An unrecorded commit that sets a path back to content that a record once saw for that path is not reported.
- **Some merges need a record.** A merge with a conflict resolved by hand, and a merge of recorded changes that started from different contents, hold content that no record saw.
- **The check needs the baseline commit.** A clone without history, and a repository whose history was rewritten, get one finding until the history is fetched or the baseline is written again and a judge lets that stand.
- **Only content is compared.** A changed file mode is not seen, the depth of a relative link in a frozen change folder is not compared, and symbolic links were tried only on Windows.
- **Records never expire,** and a record on a long branch repeats every path that differs from the integration branch. Three hundred files gave a trace of 181 kilobytes.
- **Change folders from before the baseline are not checked.**
- **Three things the product must add** before this works outside the prototype: a decision point for flow findings, whose request lists what the judge decides on; the content of the change folder noted when acceptance is requested; and an acceptance check that lets the trace change after acceptance.
- **The agent runs were made on the third version.** The fourth changes the check and adds one record at the acceptance request, which the product's own command will write.
