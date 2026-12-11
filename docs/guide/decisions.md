---
type: guide
---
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

The diagram has one decision point, `approve-proposal`, controlled by `decisionPoints.approve-proposal.policy` in `.cliewen-openspec/config.yaml`. The only valid value today is `ask`. The setting accepts `auto` only for points where Cliewen defines the conditions for deciding on its own, and no current point does.

Proposal approval is advisory in this version. A missing answer does not stop implementation; the request exists so that the question and answer are recorded and can be found.

## What a request looks like

`decision request` reads the request body from a YAML or JSON file, or from standard input with `--from -`:

```yaml
title: Approve the proposal "Add CSV export"
question: Approve this proposal for implementation?
options:
  - id: approve
    effect: Implementation may start.
  - id: revise
    effect: The agent revises the proposal and asks again.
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
cliewen-openspec decision request --point approve-proposal --subject add-csv-export --from request.yaml
```

This writes `.cliewen-openspec/decisions/add-csv-export-approve-proposal.yaml`. A later request for the same change and point gets `-2`, `-3` and so on. The command refuses a body with a missing or unknown field, fewer than two options, a recommendation that is not one of the options, a second YAML document, or a leftover template placeholder such as `REPLACE_WITH_…` or `<REQUIRED>`.

The written file adds the subject. For `approve-proposal`, that is the change's `proposal.md`, `decision.md` or `design.md`, every file under `specs/`, and `tasks.md`, each with a SHA-256 digest of its text. The file also records the current commit as `baseline` and when the request was made. Files in `.cliewen-openspec/decisions/` are never bound, so committing an answer does not change what it is bound to.

## Find and answer requests

```bash
cliewen-openspec decision list --pending --json
cliewen-openspec decision show add-csv-export-approve-proposal
cliewen-openspec decision answer add-csv-export-approve-proposal \
  --option approve --by "A. Maintainer" --via agent \
  --reason "Scope and tests match the request." \
  --statement "Yes, go ahead."
```

`--via` says how the answer arrived: `terminal` when the person runs the command, `agent` when an agent records what the person said, and `factory` when an automated system answers under its own authority. When an agent records an answer, `--statement` holds the person's own words.

The answer goes into the same file, together with a digest of the request it answers. The command refuses an option that is not listed, a request that already has an answer, and a request whose bound files changed after it was written. In each case it changes nothing and says what to do instead.

`decision answer` prints that the answerer's identity is declared, not authenticated. The record shows who was named as answering; Cliewen cannot prove who typed the command.

## States

| State | Meaning |
|---|---|
| `pending` | No answer yet. |
| `answered` | The answer matches the request and every bound file is unchanged. |
| `stale` | A bound file changed after the answer, or the request was edited after it was answered. `decision show` names the changed files. |

Cliewen computes the state each time it reads a request and never stores it. Ticking off a task in `tasks.md` does not make an approval stale, because checkbox marks are ignored. Setting `status:` in the frontmatter of `decision.md` is ignored too, because it only repeats the recorded answer. Line endings are ignored too, so a Windows checkout with `core.autocrlf` matches an LF checkout. Committing the answer or rebasing a branch without changing the bound files keeps the answer valid. To decide again after a change, write a new request.

## How agents use it

The Delivery and Combined workflows tell the agent to write an `approve-proposal` request once the plan is complete, after `tasks.md`, show it to you, and stop. When you answer in the conversation, the agent records your answer with `decision answer --via agent` and your own words as the statement. If the command is unavailable, the agent asks in the conversation and says the answer was not recorded.

A recorded answer does not replace the workflow's existing approval rules, and it authorizes nothing beyond the chosen option's effect. Archive, push and release still need their own authorization.
