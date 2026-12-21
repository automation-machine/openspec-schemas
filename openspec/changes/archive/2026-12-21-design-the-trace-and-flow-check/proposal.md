# Investigation proposal

## Question and motivation

What must a record hold, what counts as work, and how does the flow check decide, so that a project can trust the answer to "was the flow run?" on any user's machine?

[Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md) says that every run leaves records and that a check compares them with the repository. [The proof of concept](../archive/2026-12-20-define-the-heart-of-automa/investigation.md) showed that this works inside OpenSpec for runs that follow the flow and for simple deviations. [The investigation that established the change flows](../archive/2026-12-21-establish-the-change-flows/investigation.md) then drew the target flows, and six reviews kept finding cases where the simple mechanism gives the wrong answer. It ended with nine design questions, each with the case that broke the simple answer, and left every target flow as a draft.

This investigation answers those questions by building the mechanism and trying it. An Automa maintainer set the method on December 21, 2026: the work is iterative, it continues until there is something that works, it shows that it works, and then the approach is locked.

Until this is done, milestone 6.4 of [the change engine plan](../../../docs/plans/change-engine.md) has no design to build from, the target flows stay drafts, and the rewrite of the remaining decision records waits.

## Scope and constraints

A throwaway prototype in this change folder: a record command, a flow check, and what they need around them. It starts from the proof of concept's `trace.mjs` and is changed until every case below gives the right answer.

The nine design questions:

| # | Question |
|---|---|
| 1 | How does the check find work that was integrated without a record, in every clone and whatever the order of integration? |
| 2 | Does a record note the content of each path, or only its name? |
| 3 | What is work and what is bookkeeping, as one list that the acceptance check and the flow check share? |
| 4 | What does a judge's request for changes mean after the archive? |
| 5 | What carries the direct route's record to the actor, before a change exists? |
| 6 | What does revert cover, when a finding concerns something other than the change being closed? |
| 7 | Which reports are findings, and which are normal, such as a change created with OpenSpec's command alone? |
| 8 | Where is a judge's waiver kept, so that a later check does not report the same thing again? |
| 9 | What starts the range in a project that had history before Automa? |

Constraints:

- **It must work on a user's machine.** The mechanism uses only what installs with Automa and is versioned in the user's repository, and commands run there. No state in one clone only, no Git hook, no access to the user's host.
- **It attaches only at the change engine's hook points** ([Decision 063: Build on a change engine through its hook points](../../../docs/decisions/063-build-on-a-change-engine-through-its-hook-points.md)) and wraps or replaces no OpenSpec command.
- **It reports and does not block** ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md)).
- **The simplest mechanism that passes wins.** Options are compared by how many special rules they leave. A case that needs a special rule is first questioned: is it a finding at all?
- **Each proposed rule is checked against the product before it is adopted:** what OpenSpec, its skills and the acceptance check really do at that point ([How to write a flow](../../../docs/flows/README.md#how-to-write-a-flow), rule 4).

Out of scope: signing the records and key custody ([Decision 061: Verify that a flow was followed from signed step records](../../../docs/decisions/061-verify-flows-from-signed-step-records.md)); product code; the remaining groups of milestone 6.1; whether Automa depends on XState.

## Decision criteria and investigation limits

The mechanism works when every case gives the expected answer, in scripted runs that anyone can repeat. The cases are the ones the reviews raised, with those of the proof of concept kept as a regression set.

| # | Case | Expected |
|---|---|---|
| 1 | A tracked change and a direct change that follow the flow | No findings |
| 2 | The earlier deviations: archive without acceptance, skipped steps, a commit with no run, a file changed outside a run, a full bypass, an edited record, an old change touched to cover new work, work before plan approval | Each reported, as before |
| 3 | Two developers in two clones: one integrates a commit without a record, the other then integrates a recorded change; and the same in the other order | The commit without a record is reported in both orders, from either clone |
| 4 | A path is edited again after its record and before the commit | Reported |
| 5 | A spec change inside the change folder is edited after acceptance and then archived | Reported, or the judge is asked again |
| 6 | Bookkeeping after the last record: the link repair, review records, decision files | No findings |
| 7 | The judge is asked again after the archive and asks for changes | The run can go on to an integrated or a rejected end, and every path is explained |
| 8 | A tracked change integrated by fast-forward, by squash and by a merge commit | The same answer for all three |
| 9 | First use in a project with history, and a later `automa update` that rewrites installed files | Neither is reported |
| 10 | A change created and archived with OpenSpec's commands alone, without its skills | One clear report that the run has no records, and nothing else |
| 11 | A direct change by an actor who was told nothing about records | The record is written, by whatever carries the instruction to the actor |
| 12 | A judge waives a finding; the check runs again in another clone | The finding is not reported again |
| 13 | A finding about another run, and one stray file | Revert removes what the finding names and nothing else |
| 14 | A paused and resumed apply, and an apply that starts with every task done | No findings |

Then, to show that it works beyond scripts:

- **Agents follow it unprompted.** A tracked change and a direct change are run with at least two agent hosts, with prompts that do not mention records, and the check gives the expected answer.
- **An independent review in a clean context** tries to break the result with cases of its own before an Automa maintainer judges it.

When all of that holds, the approach is locked: the answers become amendments to Decisions 062 and 064 for an Automa maintainer to accept, the target flows under `docs/flows/` are corrected and lose their draft marks, and the mechanism is described in the architecture for milestone 6.4 to build.

The work is iterative. A case that fails leads to a change in the prototype or to the conclusion that the case needs no answer, and all cases run again after every change. The investigation ends without locking anything if some case has no answer that works on a user's machine; it then says which and why.

Limits: scripted runs cost nothing and are not limited. For agent runs the agent proposes a budget of 15 dollars, as in the proof of concept; an Automa maintainer sets it before any agent run.

## Existing knowledge

- The proof of concept's `trace.mjs`, its fixture and its scripted runs, in the archived investigation that defined the heart of Automa. Its record notes path names and the head commit, and its check takes the union of the paths that any record saw.
- The final reviews of the flows proposed one direction for questions 1 and 2: a record stores its base commit and a content hash for each path, and the check asks of each commit on the integration branch whether a record covers what it changed. That is a starting point, not a decision.
- `src/acceptance.ts` holds today's rule for what may change after acceptance: decision files, review records, `openspec/specs/` and `openspec/changes/`.
- [OpenSpec: the change and its hook points](../../../docs/flows/openspec.md) says when each lifecycle hook is handed out, that only OpenSpec's skills hand them out, and that the apply hooks repeat.
- [The tracked route](../../../docs/flows/tracked-change.md), [closure](../../../docs/flows/closure.md) and [the direct route](../../../docs/flows/direct.md) hold the draft targets that this investigation confirms or corrects.
