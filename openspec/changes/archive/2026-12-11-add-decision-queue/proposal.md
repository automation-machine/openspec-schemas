# Proposal

## Why

Decision points exist today only as agent questions in a conversation. When the session ends, the question, its evidence and the answer are lost, and an external agent can neither find nor answer them. [Decision 036: Present every decision point as an explicit decision request](../../../../docs/decisions/036-explicit-decision-requests.md) requires a pending request with a fixed structure, one answer command for people and agents, and an `ask` or `auto` policy per decision point. [Decision 037: Let OpenSpec own the format and the engine own decisions](../../../../docs/decisions/037-openspec-owns-format-engine-owns-decisions.md) places that queue in this project's CLI, not in OpenSpec.

This change is milestone 1 of [the change engine plan](../../../../docs/plans/change-engine.md), the project's planning authority. Acceptance (milestone 2), routes (milestone 3) and plan changes (milestone 4) all become decision types in this queue, so its storage, format and binding to content must hold for all of them.

## Question, scope, and investigation limits

**Question:** Which command names, file location and file format should the decision queue use, and how does a decision bind to the exact content it concerns?

**In scope:** creating pending requests; listing them in human and JSON form; answering with answerer, reason and the bound content; the per-point `ask`/`auto` policy in `.cliewen-openspec/config.yaml` (the single configuration file under [Decision 038](../../../../docs/decisions/038-documented-fixed-flows-and-one-configuration-file.md)); a flow page with a Mermaid diagram for the queue; and guidance that tells agents to write a request instead of only asking in chat.

**Out of scope:** acceptance and its CI check (milestone 2), route decisions (milestone 3), plan-change decisions and the inbox (milestone 4), and evidence input fingerprints (milestone 5). Restricting who may answer is also out of scope: like the Go tool, this milestone records a declared answerer but cannot authenticate one.

**Investigation limits:** the investigation reads the Go tool at commit `de3c3c8` and this repository; it runs only disposable local experiments and changes no product code, tests, specs or the AC registry. The [investigation](investigation.md) records the sources and observations.

## Decision criteria

1. A person reading a request without context understands what is asked, why, and what each answer does.
2. An external agent finds every pending request with one command and parses it without reading prose.
3. An answer cannot be reused for content that changed after it was given.
4. Answers survive the session and are reviewable in Git history and pull requests.
5. The format fits acceptance, route, override, proposal approval and plan change without a second mechanism.
6. Parallel branches do not routinely conflict over queue files.
7. Behavior is testable by deterministic CLI and JSON tests ([Decision 041](../../../../docs/decisions/041-change-scoped-agent-trials.md)).

## Decisions for the owner

Each choice below needs your answer before `decision.md` can be accepted. The recommendation is listed first.

### D1. Command names

The CLI already groups commands as noun and verb: `ac next`, `docs check`, `ci inspect`, `evidence compose`.

| Option | Commands | For | Against |
|---|---|---|---|
| **A. `decision` group (recommended)** | `decision request`, `decision list`, `decision show ID`, `decision answer ID` | Matches the existing grammar and the vocabulary of Decision 036; room for `decision check` in milestone 2 | "Decision" also names the architecture records in `docs/decisions/` |
| B. Top-level verbs | `ask`, `pending`, `answer` | Short to type | Breaks the noun–verb pattern; `ask` and `answer` are likely to collide with later commands |
| C. `queue` group | `queue add`, `queue list`, `queue answer` | Avoids the word "decision" | Answered records are no longer queued, so the name misleads after the answer |

**Evidence:** command list in `src/cli.ts`; Decision 036 already calls them "decision requests".
**Risk of A:** agents may confuse a decision request with a decision record. Mitigation: prose always says "decision request", the config key is `decisionPoints` (distinct from the existing `features.decisions`, which governs decision records), and the flow page explains the difference.

`decision request` reads the request body from a YAML or JSON file, or from standard input (`--from FILE` or `--from -`), because multi-line evidence and risks are awkward as shell flags, especially in PowerShell. `decision answer ID --option OPTION --by NAME --via terminal|agent|factory --reason TEXT [--statement TEXT]` takes flags, because an answer is short.

### D2. Where requests and answers live

| Option | For | Against |
|---|---|---|
| **A. Tracked files in `.cliewen-openspec/decisions/` (recommended)** | One place to list; plan, route and change decisions share it; visible in diffs, reviews and CI; precedent in `.cliewen-openspec/reviews/`, which uninstall preserves as authored content | Pending requests are on the branch where they were made, so an agent polling only `main` does not see them |
| B. Inside each change, `openspec/changes/<name>/decisions/` | Moves to the archive with its change | Plan and route decisions have no change; listing means scanning every change; OpenSpec owns that directory and has moved files between releases (Decision 037) |
| C. Untracked local state, such as a Git-ignored directory | No commits needed | Invisible to CI and reviewers; fails criteria 2 and 4 |
| D. Git commit messages or notes, as the Go tool does for acceptance | No extra files | A pending request has no commit yet; notes are not pushed by default; hard to list |

**Evidence:** `.cliewen-openspec/reviews/*.yaml` already stores tracked review records here; the Go tool keeps its approval file outside the repository and copies it into the merge commit message ([investigation](investigation.md#storage)).

### D3. File format for pending and answered decisions

| Option | For | Against |
|---|---|---|
| **A. One YAML file per decision; the answer is added to the same file (recommended)** | The diff that answers a request shows question and answer together; one file per decision avoids conflicts between branches; YAML matches Decision 036's example, the config file and review records | The request part must not change after the answer; the answer must record a digest of the request to detect that |
| B. Separate request and answer files | The request file never changes | Two files per decision; a stray answer without its request is possible |
| C. One append-only JSON Lines log | Simple to append | Every branch appends to the same file, so merges conflict (fails criterion 6); poor to read |
| D. Markdown with YAML front matter | Long evidence reads well | Two parsers; free text tempts structure into prose that agents cannot parse |
| E. One shared YAML file holding every request and answer | Everything in one place | Every branch edits the same file, so merges conflict as in C; the file grows without bound and each answer's diff is buried in unrelated history |

Settings and records stay apart. The single configuration file under Decision 038, `.cliewen-openspec/config.yaml`, holds only settings, including each point's `ask` or `auto` policy (D6). Decision files hold data: what was asked and what was answered. Putting records into the configuration file would break Decision 038's "only settings and their values" and make every answer a configuration change.

File name: `<subject>-<point>.yaml`, mirroring Decision 036's `CH-218-accept`. A repeated request for the same point and subject, after a rejection for example, gets `-2`, `-3`. A pending request is one without `answer`; a stale answer is computed, not stored (see D4).

Example of an answered request in option A. The values are illustrative:

```yaml
version: 1
id: add-decision-queue-approve-proposal
point: approve-proposal
title: Approve the proposal "Add the decision queue"
question: Approve this proposal for implementation?
options:
  - id: approve
    effect: Implementation may start.
  - id: revise
    effect: The agent revises the proposal and asks again.
  - id: reject
    effect: The change is closed without implementation.
evidence:
  - The proposal covers every decision criterion.
risks:
  - The queue format becomes a contract that later milestones depend on.
recommendation:
  option: approve
  reason: All consequential choices have recorded answers.
subject:
  baseline: 5ff1ed6a…            # commit the digests were taken at (informational)
  paths:
    openspec/changes/add-decision-queue/proposal.md: sha256:3f2a…
requested:
  by: claude-code
  at: 2026-12-11T14:00:00Z
answer:                          # absent while pending
  option: approve
  by: A. Maintainer
  via: agent                     # terminal, agent or factory
  statement: "Approved, go ahead."
  reason: Choices D1–D6 answered.
  at: 2026-12-11T15:10:00Z
  request: sha256:9b1c…          # digest of every field above answer
```

```mermaid
stateDiagram-v2
    [*] --> pending: decision request
    pending --> answered: decision answer
    answered --> stale: bound content changes (computed)
    stale --> [*]: new request -2
    answered --> [*]
```

### D4. How a decision binds to the exact content

Decision 036 requires that "an answer cannot be reused for different content". This is the riskiest assumption below.

| Option | For | Against |
|---|---|---|
| **A. SHA-256 per named path, excluding the decision directory; baseline commit recorded for information (recommended)** | Committing the answer does not invalidate it; works for a proposal, a plan file or a whole tree; the same method as review records in `.cliewen-openspec/reviews/` | The request must name its paths; a too-narrow path list lets unbound content change unnoticed |
| B. Full commit ID, as the Go tool's acceptance does | Exact and simple; Git verifies it | Committing the answer creates a new commit, so a record stored in the repository can never match its own candidate |
| C. Git tree ID of the subject directory | One hash for a directory | Same problem as B whenever the decision directory is inside the subject; harder to explain to a reader |

Each decision point defines its default paths. For proposal approval: the change's `proposal.md`, `design.md` or `decision.md`, and `specs/`. `tasks.md` is bound with checkbox marks normalized, so ticking off tasks during implementation does not make the approval stale. Milestone 2 adds the base commit for acceptance, as the Go tool binds both candidate and base.

### D5. Which decision points this milestone ships

| Option | For | Against |
|---|---|---|
| **A. The mechanism plus proposal approval (`approve-proposal`) (recommended)** | Gives the queue a real use at once; this repository uses it on its own next change; proposal approval is a decision type in Decision 036 but belongs to no other milestone | Adds schema and skill guidance changes, which need an agent trial under Decision 041 |
| B. The mechanism only, with caller-named points | Smallest change | Callers invent points that have no policy, contrary to fixed flows under Decision 038; no real user until milestone 2 |
| C. Proposal approval and plan change | Uses the queue for this very plan sooner | Pulls milestone 4 work forward without its plan-state model |

Proposal approval stays advisory in this milestone: nothing blocks implementation without a recorded answer. Milestone 2's CI check is the first enforcement.

### D6. What `auto` means

| Option | For | Against |
|---|---|---|
| **A. `auto` is valid only for points whose conditions the engine defines (recommended)** | Matches Decision 036 ("auto decides when stated conditions hold"); no point decides by default | No shipped point allows `auto` until the direct route in milestone 3; the automatic path is tested internally only |
| B. `auto` takes the recommendation and records it | Works for every point now | An agent's recommendation becomes the decision; the configuration silently becomes "trust the agent" |

Under A, `decisionPoints.approve-proposal.policy: auto` is refused with a message that names the points that support `auto`.

```yaml
# .cliewen-openspec/config.yaml
decisionPoints:
  approve-proposal:
    policy: ask      # the only valid value in this milestone
```

## Riskiest assumption

**Assumption:** a decision stored as a file in the repository can bind to the exact content it concerns.

**Why it is risky:** the Go tool binds acceptance to a full commit ID and keeps the approval outside the repository until the merge commit. A tracked answer cannot do that: committing it changes the commit it names. If the binding is wrong, milestone 2 rebuilds the queue, and every recorded answer before that point is unverifiable.

**Credible alternative:** build acceptance first, as the Go tool did, and extract the generic queue from it in a later milestone. That keeps commit-ID binding where it works, but it means a second format migration and leaves route, plan and proposal decisions without a home in the meantime.

**Cheapest useful investigation:** a disposable Git repository test, run before `decision.md` is accepted. It creates a request bound by option D4-A, commits the answer, then (1) verifies the answer still matches, (2) edits a bound file and verifies the answer is stale, (3) edits only the decision file's request part and verifies the request digest fails, and (4) rebases the branch without content changes and verifies the answer still matches. It also models a milestone 2 acceptance record by adding a base commit to the subject.

**Stop or revise if:** the test shows an answer can survive a change to bound content, or acceptance cannot be expressed without a second binding mechanism. Then choose D4-B with the record kept outside the tree, as the Go tool does, and revise D2 and D3.

**Could the queue meet every criterion and still fail?** Yes, if agents keep asking in chat and never write a request. The CLI tests cannot catch that. The proposal-approval guidance therefore gets an agent trial under Decision 041: a fresh agent reaching approval writes a request, stops, and records the person's actual statement with `decision answer`.

## Reference: the Go tool's acceptance

The [investigation](investigation.md) reviews `internal/accept`, `internal/acceptpolicy`, `cmd/clue/accept.go` and the local acceptance capability at commit `de3c3c8`, as a reference for behavior. No code is copied. In short:

- **Keep:** binding to exact, fully spelled-out content identifiers; strict parsing that refuses unknown fields, extra YAML documents and unfilled placeholders; a preflight that changes nothing; rechecking all inputs immediately before acting and refusing if anything changed; a plain statement that the answerer's identity is declared, not authenticated; reading policy from the accepted base so a candidate cannot authorize itself (milestone 2); and plain refusals that explain retired inputs.
- **Change:** the Go record covers only acceptance and only the answer `accept`, so rejections leave no trace; there is no pending request with question, evidence, risks and recommendation; and the record lives outside the repository until merge, so nobody else can find it while it waits.

## What Changes

The owner chose option A for D1–D6 on December 11, 2026; [decision.md](decision.md) records the agreed behavior.

- New `decision request`, `decision list`, `decision show` and `decision answer` commands with JSON output.
- Decision files in `.cliewen-openspec/decisions/` in the format of D3, bound as in D4.
- A `decisionPoints` section in `.cliewen-openspec/config.yaml` with `ask` for `approve-proposal`.
- Proposal-approval guidance in the Delivery and Combined schemas that writes a request instead of only asking in chat.
- A flow page for the queue with a Mermaid diagram that marks its decision points and configuration fields.
- A user guide section and a `CHANGELOG.md` entry.

## Capabilities

### New Capabilities

- `decision-queue`: pending decision requests, answers, binding to content, and per-point policy.

### Modified Capabilities

- None. The proposal-approval guidance is specified in `decision-queue`, because no existing spec owns the schemas' approval boundary.

## Impact

- **CLI:** a new command group and JSON contract that later milestones and external agents depend on.
- **Configuration:** one new section in `.cliewen-openspec/config.yaml`; existing installations keep working without it, because a missing point defaults to `ask`.
- **Agent guidance:** schema text changes, so affected agent trials run under Decision 041.
- **Adopters:** new files appear under `.cliewen-openspec/decisions/` only when a request is written.
