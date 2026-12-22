# Design

## Context

[The trace and the flow check](../../../docs/architecture/trace.md) is the locked design. `src/trace.ts` already observes the repository and appends a record under the state lock; `src/trace-paths.ts` classifies paths. The prototype's `direct` function, in `prototype/trace.mjs` of [the investigation's folder](../archive/2026-12-21-design-the-trace-and-flow-check/investigation.md), is ported here. The acceptance check's allowed paths are one list in `archivedAfterAcceptance` in `src/acceptance.ts`.

```mermaid
flowchart LR
  A[Actor makes a small change] --> B[trace direct --why]
  B --> C[One record in its own run file]
  C --> D[Commit the change and the file together]
  E[Commit made without a record] --> F[trace direct --why --commit REV]
  F --> C
```

## Approach and Alternatives

**The direct record reuses the observation of `trace record`,** without the part about a change: the same snapshot of the working tree, the same starting commit, the same classification. Its run name is the prototype's, `direct-<time>-<digest>`, so that two direct changes never share a file and no name has to be invented by the actor.

**A late record compares one commit with its first parent.** It does not read the working tree. A merge commit is compared with its first parent, which is what the commit changed on the branch it landed on.

**`decision request` calls the record function after it has written the request,** outside the request's own validation, so a failure to record cannot lose a request the judge may already see. The record is written for every acceptance request.

- Alternative: write it only in a project that has a baseline. It adds a rule about when the trace is in use, for a state that ends when a project updates.
- Alternative: leave it to a lifecycle action or the guidance. The agent runs showed that a step an actor must remember is the step that gets skipped.

**Acceptance leaves the trace out in three places, by the shared classification:** the tree digest, which already leaves out decision files; the clean working tree that a request needs; and the paths that may change after acceptance. Without the first, `decision answer` would refuse once the record of the request is committed, because the digest of `HEAD` would no longer equal the bound one. Without the second, a second request would be refused while the run file holds the first request's record. Projects without trace files get the same digests as before. Decisions and reviews stay whole folders in the check until `automa flow check` takes it over, as planned.

**The request's base and the record's start can differ.** The request binds the local integration branch, which is what the candidate is integrated into here; the record notes where the work left `origin/<branch>`, so unpushed commits on the local branch show as work. Both are intended.

**Run names are kept apart.** A direct run's file starts with `direct-`, and the coming waiver and revert records use `waiver-` and `revert-`. `trace record` refuses a change with such a name, so no run file can be read as two kinds of run.

## Durable Decisions

No new decision record. Decision 062 and its amendment of December 21, 2026 hold the choices; this change follows them.

## Risks and Verification

- **Tests:** at least one test per situation in TRACE-015 to TRACE-026 and in the new and changed scenarios of `change-acceptance`, with the existing acceptance tests unchanged.
- **Oracle:** the prototype's 56 scripted cases again, now with the product writing direct records too, and with `decision request` writing the acceptance record in place of the script's own call. Every case must give the prototype's answer. The script and its notes are in this change's `verification/` folder.
- **Review:** one adversarial review in a clean context of the two commands and the changed check.
- **Load:** the oracle run and the full test suite are each run once, one at a time, because the machine is shared.
- **Agent runs:** one small fix by each of three agent hosts, in the fixture project whose `AGENTS.md` names `automa trace direct`. Whole tracked changes with agents come with the next change, which installs what tells an agent to record.
