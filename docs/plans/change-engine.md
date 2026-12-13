---
type: plan
status: active
---
# Build the change engine

The owner confirmed the direction on December 11, 2026 in [Decision 035: Consolidate Cliewen into this repository as a change engine](../decisions/035-consolidate-into-one-change-engine-repository.md) and approved this plan the same day. The plan orders the work and may change until it is complete.

This plan is the project's selected planning authority under the shared planning guidance in [`.cliewen-openspec/planning.md`](../../.cliewen-openspec/planning.md). Milestones become OpenSpec changes under `openspec/changes/` when they become actionable; each change links back here, and this plan does not repeat their status.

## Goal

One repository delivers an engine for changes that a person or a software-factory agent can drive. Every decision point is visible, answerable and recorded ([Decision 036](../decisions/036-explicit-decision-requests.md)). OpenSpec owns the format and this engine owns decisions, acceptance, traceability and evidence ([Decision 037](../decisions/037-openspec-owns-format-engine-owns-decisions.md)). The projects that use the Go tool today can move here, and its repository can be archived.

## Riskiest assumption

The engine can enforce decisions although OpenSpec has no hooks. Enforcement relies on the CLI plus a required CI check that rejects integration without a recorded decision. Milestone 2 tests this first and most cheaply: if a branch without a recorded acceptance decision can still reach `main` in this repository, the enforcement design must change before later milestones build on it.

## Milestones

Each milestone becomes one or more OpenSpec changes when it becomes actionable. This repository uses each capability on itself as soon as it exists.

1. **Decision queue.** Pending decision requests with title, question, options, evidence, risks and recommendation; an answer command that records answerer, reason and candidate; `ask` and `auto` policy per decision point in the single configuration file; machine-readable listing of pending requests.
2. **Candidate-bound acceptance.** Acceptance as the first decision type, bound to the exact candidate and base, with a preflight and a CI check that rejects integration without it.
3. **Routes and overrides.** Dropped on December 12, 2026: the judge chooses the route, and the choice is not recorded or checked ([Decision 043](../decisions/043-the-judge-chooses-the-route.md)). The optional task list for direct work moves to milestone 4.
4. **Vision and goals, plans and the inbox.** Three changes, in this order ([Decision 040](../decisions/040-plans-in-repository-and-one-inbox.md)):
   - **4a. Vision and goals.** A vision and goals in known places that agents read before proposing work, without links between specs and goals, building on the optional product context of [Decision 025](../decisions/025-product-intent-and-user-journeys.md). The owner placed this first on December 12, 2026.
   - **4b. Plans and next work.** In-repository plans with milestone state, a next-work command, and an optional ordered task list for direct work ([Decision 043](../decisions/043-the-judge-chooses-the-route.md)). The judge edits a plan directly; a plan change is not a decision request.
   - **4c. The inbox.** One inbox for ideas, todos, learnings and issues, with promotion. Items carry the date they were registered and no number; the user chooses the order.
5. **Evidence inputs.** Fingerprints of the inputs that produce evidence, so a decision can show it applied to the same candidate; review records bound to revisions.
6. **Documented flows.** One Mermaid page per flow with decision points and their settings, and a check that keeps diagrams and code in step ([Decision 042](../decisions/042-flows-follow-the-openspec-lifecycle.md), which superseded Decision 038). Each earlier milestone adds its flow page as it lands; this milestone adds the check and fills gaps.
7. **Migration.** Move the projects that use the Go tool, starting with Robocode Tank Royale, then model2diagram. Port the remaining important Go-tool features, move its open work here, and archive its repository.

## Porting inventory

These features exist in the [Go tool's repository](https://github.com/cliewen/cliewen) and are missing or weaker here. Links point to commit `de3c3c8`, the Go tool's `main` when this plan was drafted, so they stay valid after later changes and archival. Port behavior, not code: the Go implementation is a reference, and each port is designed against Decisions 036 and 037.

| Feature | Milestone | Reference in the Go tool |
|---|---|---|
| Acceptance bound to exact candidate and base, with preflight and approval record | 2 | [`internal/accept`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/accept), [`internal/acceptpolicy`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/acceptpolicy), [`cmd/clue/accept.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/accept.go), [local acceptance capability](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-012-local-acceptance) |
| Merge history checks in CI | 2 | [`internal/mergehistory`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/mergehistory), [`internal/ciguards`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/ciguards) |
| Route choice and override, enforced in CI; not ported ([Decision 043](../decisions/043-the-judge-chooses-the-route.md)) | None | [`internal/ciguards`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/ciguards), [collaborative handoffs capability](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-006-collaborative-handoffs) |
| Plans with milestone state and a next-work command | 4b | [`cmd/clue/next.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/next.go), [`cmd/clue/planning.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/planning.go) |
| Learning capture with an eligibility rule | 4c | [`cmd/clue/planning.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/planning.go) |
| Bounded context slice for a change or plan | 4b | [`cmd/clue/context.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/context.go), [focused context capability](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-007-focused-context) |
| Evidence producers with fingerprinted inputs | 5 | [`internal/evidence`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/evidence), [`internal/evidenceexport`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/evidenceexport) |
| Test runner reports assessed against tests committed at a revision (unreleased) | 5 | [`internal/executionreport`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/executionreport), [`cmd/clue/execution_report.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/execution_report.go) |
| Intent review bound to proposal and base revisions (unreleased) | 5 | [`internal/intentreview`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/intentreview), [`cmd/clue/intent_review.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/intent_review.go) |
| Typed relationships, unique identifiers, status vocabularies and index drift checks | 6 | [`internal/corpus`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/corpus), [`internal/scaffold`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/scaffold), [validation capability](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-002-validate), [index capability](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-005-indexes) |
| Vision, goal and use-case chain with an intent report | 4a | [product intent capability](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-009-product-intent) |
| Documentation checks and settings (unreleased) | 6 | [`internal/docscheck`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/docscheck), [`cmd/clue/docs.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/docs.go) |
| Release discovery and previewed upgrade migrations | 7 | [`internal/release`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/release), [`internal/migrate`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/migrate) |
| Open configuration and workflow parity work | 7 | [Plan P-026](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/plans/P-026-configuration-and-workflow-parity.md) |

Deferred features below also link here: [extraction](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-003-extract) (`internal/parity`, `internal/carriers`, `internal/importedchange`), [repository role](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/role), [reference repair](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/refs) and [identifier allocation](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/idalloc).

This inventory comes from a read of both repositories on December 10, 2026. Recheck it against the Go tool before milestone 7 closes, so nothing important is lost.

## Deferred as inbox todos

- Choose the product name, then rename the repository, package and `cliewen.dev` redirect.
- Brownfield extraction from an existing specification corpus.
- Repository role marker.
- External reference repair.
- Identifier allocation for artifact types beyond acceptance criteria and decisions.
- Ticket-system adapters for plans.
- Run the agent trial for the decision queue's proposal-approval guidance ([Decision 041](../decisions/041-change-scoped-agent-trials.md)) before the next release. The owner deferred it when milestone 1 closed.
- Run the agent trial for the acceptance guidance from milestone 2 ([Decision 041](../decisions/041-change-scoped-agent-trials.md)): a fresh agent with a verified result writes one `accept-change` request, stops, and after `accept` archives and pushes without asking again.
- Plan approval goes stale when the approved specs change during implementation, and nothing reports it. `decision check` still counts the old answer as approval, which is the safe direction, but the queue keeps showing a stale approval for an accepted change. Milestone 2 used both the queue and acceptance on itself; see its [first-use learnings](../../openspec/changes/archive/2026-12-12-add-candidate-bound-acceptance/tasks.md).
- Edits outside the change, such as this inbox entry, cannot run between acceptance and integration, because only the change and `openspec/specs/` may change after acceptance. Guide agents to make them before the request or as direct work after integration.
- Adding a ruleset that requires `decision-check` on this repository's `main` is the owner's decision. Without it, the check detects an unaccepted push but does not stop it.
- A new agent session cannot find the active plan on its own, or know that the next milestone should become an OpenSpec change. The next-work command in milestone 4b should solve this without requiring a pointer in `AGENTS.md`.
- The enforcement agreement, moved out of milestone 2 by the owner on December 11, 2026: compare the protection a user wants with the host's rules, notice when those rules change, and change them only after a decision. Proposal: [`add-enforcement-agreement`](../../openspec/changes/add-enforcement-agreement/proposal.md).
- Host adapters for GitLab and Bitbucket, so the enforcement agreement can read and change their rules.
- Order change directories naturally with a number prefix that Cliewen allocates, as it does for acceptance criteria. The owner approved the number prefix on December 11, 2026. OpenSpec accepts lowercase names that start with a digit, such as `0012-add-auth`, and the archive adds its date in front. It applies to new changes; existing directories, including `add-candidate-bound-acceptance` and `add-enforcement-agreement`, keep their names, because renaming a change also changes the paths its approval is bound to.
- Make the decision queue's text output easier to read: evidence is joined with "; " after sentences that end in a period, and the reason is printed as "because The ...".
- A pending request whose bound files changed still shows as `pending`; only `answer` refuses it. There is no command to withdraw it, so milestone 2's first approval request was deleted by hand and written again. Show such a request as outdated and add a way to withdraw it.
- `decision request --point accept-change` made on the integration branch itself binds the local tip as both base and candidate. The push check then compares with the remote tip and fails with "base moved". Milestone 4a hit this on December 13, 2026 and was moved to a branch and accepted again. Refuse such a request or bind the remote tip as base.
- Give accepted specs a home that survives leaving OpenSpec. The owner noted on December 13, 2026 that `openspec/specs/` belongs to OpenSpec, so a project that switches away loses the path its specs live at ([goal: the knowledge outlives the tool](../goals/knowledge-outlives-the-tool.md)). OpenSpec 2.1.1 hardcodes `openspec/specs/` in its spec, list and archive commands, so moving them needs another route, for example an export when leaving, a mirror under `docs/`, or a setting proposed upstream.
- Require several verification types per acceptance criterion. The [existing-project adoption analysis](../analysis/existing-project-adoption.md) shows that the current declaration rule blocks both complete and incomplete multi-type evidence. Its investigation was closed on December 13, 2026 without a delivery change.

Until the inbox exists in milestone 4c, this list is its record.

## Verification

Deterministic CLI and JSON tests run on every commit; agent trials run for changed agent-facing text ([Decision 041](../decisions/041-change-scoped-agent-trials.md)).
