# Investigation

A prototype answers the nine design questions. It took six iterations: an independent review broke the second version in eight places, the third in seven, the fourth in two and the fifth in two. From the third review on the reviewer wrote that the approach itself held under every attack; what broke were rules added around it. This page gives the design as it stands, the cases it was tried against, and its limits.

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
| `change`, `tasks`, `decisions` | For a tracked run: the state and schema of the change, whether that schema has tasks, where the documentation lives, its done and open tasks, and the judge's answers at that moment |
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
3. *Did each tracked change follow the route?* For every change that came after the baseline: its records are in OpenSpec's order, apply started on an approved plan with nothing but documentation and settings changed before it, the archive started on an accepted result with no open task, and an archived change has both of the judge's answers. Whether a change needs plan approval is read from its schema: a schema with tasks does. A change whose schema has no tasks may write documentation only. Documentation means the folder `docsRoot` and Automa's two data files, its settings and its registry of acceptance IDs, nothing else: an agent instruction file or a prompt is Markdown too. A change is judged by the rules in the commit it started from, which its first record names and notes, so changing a schema or moving the documentation later does not turn an old change into a finding, and an uncommitted edit cannot bend them.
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

**Scripted runs.** A script plays one, two or three developers. All fifty-six runs give the expected answer.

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

Cases the third review added:

| Case | Run | Result |
|---|---|---|
| Agent instructions and a prompt written before the plan is approved | Z11 | Reported. The fourth iteration took any Markdown file for documentation. |
| A change archived without acceptance has landed, and a judge lets it stand | Z13 | Not reported again, in another clone either |
| A followed change lands, and a later recorded commit changes its schema to have no tasks | Z12 | No findings. The fourth iteration judged the old change by the new schema. |

Cases the fourth review added:

| Case | Run | Result |
|---|---|---|
| One skipped step is waived, and a second step is skipped afterwards | Z14 | The second is reported. The fifth iteration's waiver covered every missing step of the run. |
| A change archived without acceptance is waived, and its archived spec is edited afterwards | Z15 | Reported again |
| The documentation folder is pointed at the code in the working tree only, while an investigation is recorded | Z16 | Reported. The fifth iteration read the rules from the working tree. |
| A record is edited, a judge lets it stand, and the run goes on to acceptance and archive | Z17 | No findings. The sixth iteration as first reviewed reported the edit again after each later record. |

A decision file edited by hand (J) is not a flow finding: decision files are bookkeeping and carry their own digest.

**Agent runs.** No prompt mentions records. Each host was given a one-line fix, and a tracked change in three fresh sessions: plan it, "I approve the plan", "I accept the result". The records and check output are in `prototype/agent-runs/`.

| Host and model | Task | Records | Flow check | `automa decision check` |
|---|---|---|---|---|
| Claude Code, `claude-opus-5-5` | One-line fix | Direct record written | No findings | Passes |
| Codex CLI, `gpt-6.1-sol` | One-line fix | Direct record written | No findings | Passes |
| OpenCode, `opencode/glm-5.3-flash` | One-line fix | Direct record written | No findings | Passes |
| Claude Code | Tracked change | All five | No findings; the change is on the integration branch | Passes |
| Codex CLI | Tracked change | All five | No findings; the change is on the integration branch | Passes |
| OpenCode | Tracked change | All five, apply's two records three times over, and two direct records of its own | No findings; the change is on the integration branch | Passes |

The direct runs and Codex CLI's tracked change were made on the sixth iteration. Claude Code's and OpenCode's tracked changes were made on the fifth and are checked with the sixth, which reads their records unchanged. On the sixth iteration Claude Code's tracked change stopped in its second session: it had asked for plan approval with options of its own, the judge's answer was not the option `approve`, and the record command refused to record the start of apply, as it should. Automa itself counts only `approve` as an approval and still lets a plan approval be requested without that option; that is a fault in the product, listed below.

OpenCode ran the tracked change again on the sixth iteration and landed it with all five records and no findings (`prototype/agent-runs/tracked-opencode-6.*`). Automa's acceptance check passes on the change as it was archived. Before pushing, OpenCode added a learning as a direct change of its own, with a record, and on that commit the flow check still passes while the acceptance check fails: it compares everything since the base with what the judge accepted, so it takes the recorded direct change for an edit to the accepted one. The two checks must agree on this, which is listed below for the build.

Every round of agent runs found something the scripted runs had not:

- **Second iteration:** decision records written while planning were reported as work done before apply, and Codex CLI stopped because the prompt forbade it to run the `automa` tool.
- **Third iteration:** OpenCode skipped the first record, and the check said so. Claude Code and Codex CLI landed with no findings.
- **Fifth iteration:** Codex CLI skipped a record, archived with a task open and added a blank line to the design after acceptance; the check reported all three. Automa's own registry of acceptance IDs, written while planning, was reported as work done before apply. And a finding about a skipped step could not be let stand by a judge. The last two were faults and are corrected.
- **Sixth iteration:** the refusal above, which showed that the product accepts a plan approval request that it can never count as approved; and a recorded direct change on top of an accepted change, which the acceptance check takes for an edit to the accepted one.

The agent runs cost about 14 dollars in reported cost, not counting Codex CLI, which reports no amount. The budget was 15 dollars, and an Automa maintainer allowed one more round beyond it on December 21, 2026.

## Uncertainty and recommendation

Recommended: lock this design, with the limits below. [The trace and the flow check](../../../docs/architecture/trace.md) describes it for the build, the target flows under `docs/flows/` are corrected to it, and Decisions 062 and 064 carry proposed amendments.

It answers the nine questions, and every scripted case gives the expected answer. Three agent hosts wrote the direct record without being told about records, and each of the three took a tracked change to the integration branch with all five records, no findings and Automa's own acceptance check passing.

One reviewer in a clean context attacked it five times with cases of its own. It broke the second version in eight places, the third in seven, the fourth in two and the fifth in two. All nineteen are corrected or stated as limits, and its cases are part of the scripted runs. The sixth iteration made the two last corrections: a waiver's key names what the finding is about, and the rules are read from the commit a run started from. The reviewer attacked the sixth iteration too, confirmed both corrections and recommended: "lock it with the stated limits". It found one false alarm, an edited record that a judge had let stand was reported again once later records followed it. That is corrected, the finding is now keyed by the edited record and the one before it, and case Z17 shows the run going on to acceptance and archive with no findings.

Limits, which are written into the architecture page:

- **The trace is unsigned.** Anyone who can write to the repository can write a record with a valid chain or a decision file with the right fields, or edit a decision after the judge answered. Automa's decision check guards decision files; signing the records is the subject of [Decision 061: Verify that a flow was followed from signed step records](../../../docs/decisions/061-verify-flows-from-signed-step-records.md).
- **One record explains any amount of work.** The check shows that a reason was recorded, not that the route fits the size of the work.
- **A return to old content passes.**
- **Some merges need a record:** a conflict resolved by hand, and recorded changes that started from different contents, which happens when a branch is older than two landings on the same file. A clean merge is tried for at most eight recorded changes from one starting content.
- **The check needs the baseline commit.** A clone without history gets one finding. After a history rewrite an old clone and a fresh one can answer differently until the baseline is written again.
- **Only content is compared.** File modes, the depth of a link in a frozen change folder and what a bookkeeping file or one of Automa's two data files holds are not looked at. Symbolic links were tried only on Windows.
- **A finding a judge let stand comes back when what it is about changes,** for a change with any edit to its folder before acceptance.
- **Recording needs the integration branch in the clone.**
- **Records never expire.** Three hundred files gave a trace of 181 kilobytes.
- **Change folders from before the baseline are not checked,** and a schema that is not in the project's `openspec/schemas/` is taken to have tasks.
- **A fault in the product, found on the way:** a plan approval can be requested with options that do not include `approve`, and Automa counts no other answer as an approval. The request should require that option, as the request for acceptance requires its three.
- **The acceptance check and the flow check must agree on a later run.** A recorded direct change committed on top of an accepted change, before that change is integrated, passes the flow check and fails the acceptance check. The build settles which is right: the acceptance check leaves paths that another run explains to the flow check, or the route says that a direct change waits until the accepted one is integrated.
- **Three things the product must add** before this works outside the prototype: a decision point for flow findings whose request lists what the judge decides on and is bound into the decision's own digest; the content of the change folder noted when acceptance is requested; and an acceptance check that lets the trace change after acceptance.
