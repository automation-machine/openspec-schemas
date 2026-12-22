# Design

## Context

`viewDecision` in `src/decisions.ts` computes whether an approval is stale by comparing the digest of each file named in the request. It never looks for files that are missing from the request. `recordStep` in `src/trace.ts` reads only the option of the latest answer, with a pattern, and does not use `viewDecision`.

## Approach and Alternatives

```mermaid
flowchart LR
  S[Apply starts or resumes] --> R{Latest plan approval?}
  R -->|answered approve, plan unchanged| W[Record the start]
  R -->|stale: plan or request changed| X[REFUSED: names the files]
  R -->|missing, pending or another answer| X
  X --> J[Judge is asked again]
  J -->|approve| S
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  class S openspec
  class R,W,X automa
  class J judge
```

**One rule for stale.** `viewDecision` decides, and `trace record` asks it. `decision list`, the guidance and the refusal then always agree.

- For `approve-proposal`, `viewDecision` also compares the files that a new request would cover (`proposalApprovalPaths`) with the files the request names. A file that is only in the first set is a changed path. When the change has no `proposal.md` in its active folder, as after the archive, there is nothing to add; the missing files already count as changed.
- `trace record --step change.apply.before` keeps its present check first. When the latest answer is `approve`, it reads that decision and refuses when the state is `stale`. The message names the changed files, or says that the request was edited after it was answered.
- A change is active when `openspec/changes/<name>/proposal.md` exists. The rule above and the next one both use this test, because Git leaves an empty-looking folder behind when it holds an ignored file.
- An accepted result covers the approval only when the change is not active and the acceptance was requested after the approval. The rule exists because the archive moves the approved files, and an active change has not been moved. The order keeps an earlier change's acceptance from covering a later change with the same name.
- `proposalApprovalPaths` returns only `*.md` under `specs/`, which is what OpenSpec reads there. An earlier request that names another file still compares it.
- `normalizeBookkeeping` treats as a task what `countTasks` in `src/trace.ts` counts, with one shared pattern, so the two cannot disagree. Every counted box becomes `[ ]`, also `[]` and `[  ]`, so ticking any of them changes nothing. The digest of a file with only `[ ]` boxes, or with `- [x]`, stays the same.
- `requestDecision` numbers a request above the highest existing one instead of taking the first free number, because `latestRequest` takes the highest as the latest.
- An approval file that says `approve` but cannot be read as a decision gives an error that names the file, with exit code 2, and nothing is recorded. Today a file with little more than an `answer` passes. A file without that answer is refused as not approved, as today.
- The record's format does not change. A start on a stale plan is never recorded, so a record does not need to note it.

Alternatives:

- Compare the plan's files only in `trace record`. That gives two rules for the same question, and `decision list` would still call the approval valid.
- Bind the list of files in the request with a new field. The request already names its files, so the field would repeat them, and earlier requests would not have it.
- Also stop an apply that is running when the plan is edited. OpenSpec has no hook there, and the acceptance covers the final content.

**Notes outside the plan.** `plan-approval-check.md` gets the rule, and the texts that ask for notes in planning files are changed to match: the tasks and apply instructions of Delivery, `testing-approach.md`, `closure.md`, `work-scoping.md`, the tasks template, and the handling of scope findings in `planning.md`. In Combined, the template and instructions for `decision.md` stop asking for the source of the approval in its text: after approval only `status:` changes, which the digest already ignores. A scope finding that changes the plan is a change to the plan, and the judge is asked again.

- Alternative: ignore some sections of the planning files when the digest is computed. It needs a rule for which text counts, and an agent could change the plan inside such a section.

## Durable Decisions

No new decision record. The behavior follows [Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md) and [Decision 064: A judge decides from a decision request](../../../../docs/decisions/064-a-judge-decides-from-a-decision-request.md).

## Risks and Verification

- **More questions to the judge.** Any edit to the plan's text after approval, even a spelling correction, needs a new approval before apply starts or resumes. That is the rule the flows already state. Ticking tasks, line endings and notes in `verification.md` do not count.
- **Tests with incomplete approval files.** The tests in `test/trace.test.mjs` write short approval files by hand. Those that start apply on an approved plan change to real requests and answers.
- **Verification:** the new tests are seen to fail without their code change, except for the two refusals that already exist, where removing the refusal must make the test fail. The trial from the proposal is repeated with the built command. The full test suite runs before acceptance. One targeted agent trial with Claude Code checks the new guidance in a temporary project: the agent keeps its results out of the plan's files, and asks again when it is told to resume on an edited plan. The hook that makes an agent run `trace record` comes with change 4, whose trials cover the refusal itself.
