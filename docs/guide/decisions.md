# Decision requests

A decision request is a question an agent or a person writes down for someone with authority to answer. It records the question, the options and what each one does, the evidence and risks, and a recommendation. The answer records who gave it, through which channel and why. Requests live in the repository, so the question and its answer survive the session and show up in reviews.

This page describes the flow as it works today. The design comes from Decision 036 in the project repository, `docs/decisions/036-explicit-decision-requests.md`.

## The flow

```mermaid
flowchart LR
    R[Plan complete: tasks.md written] --> P{"approve-proposal<br/>decisionPoints.approve-proposal.policy"}
    P -- ask --> W[Agent writes the request and stops]
    W --> A[Person answers]
    A --> D[Agent records the answer with the person's words]
    D --> I[Implementation starts]
    D -. bound files change .-> S[Answer is stale; write a new request]
```

The diagram shows the first of two decision points, `approve-proposal`, controlled by `decisionPoints.approve-proposal.policy` in `.automa/config.yaml`. The second, `accept-change`, asks the judge to accept the finished result; see [Accept the result](#accept-the-result) and [the change flow](change-flow.md). The only valid policy today is `ask`. The setting accepts `auto` only for points where Automa defines the conditions for deciding on its own, and no current point does.

A missing plan approval does not stop implementation. Once the plan is approved, though, the change needs an accepted result before it reaches the integration branch.

## What a request looks like

Each decision point has fixed options, because Automa counts only one answer as yes. A plan approval request offers exactly `approve`, `request-changes` and `reject`; an acceptance request offers exactly `accept`, `request-changes` and `reject`. `decision request` refuses other options and names the three. Requests written before this rule with other options, such as `revise`, still load and can be answered.

`decision request` reads the request body from a YAML or JSON file, or from standard input with `--from -`:

```yaml
title: Approve the proposal "Add CSV export"
question: Approve this proposal for implementation?
options:
  - id: approve
    effect: Implementation may start.
  - id: request-changes
    effect: The agent revises the proposal and asks again.
  - id: reject
    effect: The change stops.
evidence:
  - The proposal, specs and tasks cover the requested export formats.
risks:
  - The export format becomes a public contract.
recommendation:
  option: approve
  reason: Every requested outcome has a scenario and a test.
requestedBy: claude-code
```

```bash
automa decision request --point approve-proposal --subject add-csv-export --from request.yaml
```

This writes `.automa/decisions/add-csv-export-approve-proposal.yaml`. A later request for the same change and point gets `-2`, `-3` and so on. The command refuses a body with a missing or unknown field, fewer than two options, a recommendation that is not one of the options, a second YAML document, or a leftover template placeholder such as `REPLACE_WITH_…` or `<REQUIRED>`.

The written file adds the subject. For `approve-proposal`, that is the change's `proposal.md`, `decision.md` or `design.md`, every Markdown file under `specs/`, and `tasks.md`, each with a SHA-256 digest of its text. The file also records the current commit as `baseline` and when the request was made. Files in `.automa/decisions/` are never bound, so committing an answer does not change what it is bound to.

## Find and answer requests

```bash
automa decision list --pending --json
automa decision show add-csv-export-approve-proposal
automa decision answer add-csv-export-approve-proposal \
  --option approve --by "A. Maintainer" --via agent \
  --reason "Scope and tests match the request." \
  --statement "Yes, go ahead."
```

`--via` says how the answer arrived: `terminal` when the person runs the command, `agent` when an agent records what the person said, and `factory` when an automated system answers under its own authority. When an agent records an answer, `--statement` holds the person's own words.

The answer goes into the same file, together with a digest of the request it answers. The command refuses an option that is not listed, a request that already has an answer, and a request whose bound files changed after it was written. In each case it changes nothing and says what to do instead.

`decision answer` prints that the answerer's identity is declared, not authenticated. The record shows who was named as answering; Automa cannot prove who typed the command.

## States

| State | Meaning |
|---|---|
| `pending` | No answer yet. |
| `outdated` | No answer yet, but a bound file changed after the request, or a file was added to the plan. `answer` refuses it; withdraw it and write a new request. |
| `answered` | The answer matches the request and every bound file is unchanged. When a change's result was accepted and the change is archived, its plan approval stays `answered`, because acceptance covers the final content. |
| `stale` | A bound file changed after the answer, a file was added to the plan, or the request was edited after it was answered. `decision show` names the changed files. |

Automa computes the state each time it reads a request and never stores it. Ticking off a task in `tasks.md` does not make an approval stale, because checkbox marks are ignored. The plan is `proposal.md`, `design.md` or `decision.md`, `tasks.md` and the Markdown files under `specs/`. Other files in the change's folder can change freely, such as `verification.md`, where agents write notes and results. Setting `status:` in the frontmatter of `decision.md` is ignored too, because it only repeats the recorded answer. Line endings are ignored too, so a Windows checkout with `core.autocrlf` matches an LF checkout. Committing the answer or rebasing a branch without changing the bound files keeps the answer valid. To decide again after a change, write a new request. It gets the next number, so the request with the highest number is always the latest.

To remove a request that no longer applies, withdraw it with a reason:

```bash
automa decision withdraw add-csv-export-approve-proposal --reason "The plan was revised."
```

This deletes the request's file; Git keeps its history. An answered decision cannot be withdrawn, because it records a choice.

## Accept the result

When the result is verified and committed, the agent asks the judge to accept it:

```bash
automa decision request --point accept-change --subject add-csv-export --from request.yaml
```

The body has the same fields as above, and its options must be exactly `accept`, `request-changes` and `reject`. Instead of file digests, the subject names the change, the commit being accepted (`candidate`), a SHA-256 digest of that commit's tracked files (`tree`), and the tip of the integration branch it builds on (`base`). Files in `.automa/decisions/` and the [trace](cli.md#trace) are left out of the digest.

The command refuses to write the request when:

- tracked files have uncommitted edits. Commit them first. Edits to the trace are allowed;
- the current commit has no change with that name. Check the spelling, or commit the change;
- the integration branch does not exist. Create it, or set `acceptance.branch`;
- the integration branch has commits that your branch does not have. Merge it into your branch and ask again;
- the current commit is the tip of the integration branch, as it is when you work directly on `main`. Commit the change on a branch and ask there.

`decision answer` refuses the answer when anything other than decision files and the trace was committed after the request, because the judge would be accepting something other than what was asked about.

After writing the request, the command adds a record of it to `.automa/trace/<change>.jsonl`. Commit that file with the request. If the record cannot be written, for example in a shallow clone, the request is still valid. The output says why, and what to do about it.

Until the judge answers, commit only decision files and the trace. After `accept`, you can also commit the archive, the synced specs and test review records. Make other edits, such as a plan entry, before the request or as direct work after integration.

Later commits do not make an `accept-change` answer stale; `decision check` compares them with the accepted content instead. Editing the request after the answer does. [Check an integration](cli.md#decision-check)

## How agents use it

The Delivery and Combined workflows tell the agent to write an `approve-proposal` request once the plan is complete, after `tasks.md`, show it to you, and stop. When the result is verified, the agent writes one `accept-change` request and stops again. After `request-changes` it revises and asks again; after `accept` it archives the change and integrates it without asking. When you answer in the conversation, the agent records your answer with `decision answer --via agent` and your own words as the statement. If the command is unavailable, the agent asks in the conversation and says the answer was not recorded.

A recorded answer does not replace the workflow's existing approval rules, and it authorizes nothing beyond the chosen option's effect. An `accept` answer to `accept-change` authorizes archive and integration; a release still needs its own authorization.

## Decision records for product decisions

Decision requests cover the plan and the result. A different record covers the product itself: a decision record under `docs/decisions/` (or your `docsRoot`) says what was chosen for the product and why, so the people and agents who come later know it.

Every workflow step tells the agent to write one when a decision matters for the product: it shapes architecture, design, security, data, dependencies, interfaces or contracts, or it is hard to reverse. A choice that is cheap to undo, such as a name or the order of tasks, gets no record, and neither does a process step.

| Where the decision comes from | Status of the record |
|---|---|
| You state it, in a request, earlier in the conversation or in answer to the agent's question | `accepted`, quoting your words |
| The agent makes it while working, for example by choosing a library | `proposed`, and the agent asks you to accept it |
| The agent finds it in the existing code, where nobody wrote it down, for example a convention every part of the code follows | `inferred`, naming the evidence, and the agent asks you to confirm it |

At each step the agent also looks back over the conversation for decisions made there, so a decision from a chat is recorded when the work becomes a change. A conversation that leads to no change needs no record.

A quirk, a hole or surprising behavior in a framework, tool or workflow and its workaround, becomes a learning note ([Project learnings](../configuration.md#project-learnings)). If you turned learning notes off, the agent tells you about the quirk and offers to turn them on. A workaround the product relies on is also a decision.

The agent's handoff lists each record it wrote or updated, with its status and path. A change's `design.md` links to the records instead of repeating them.
