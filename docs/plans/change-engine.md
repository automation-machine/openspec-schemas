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

The engine guides agents inside OpenSpec's own flow and reports a missing acceptance with `decision check`; it does not block a push ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../decisions/047-report-and-guide-enforcement-is-the-projects.md)). A project that wants a failed check to stop an integration sets a rule on its own host.

## Milestones

Each milestone becomes one or more OpenSpec changes when it becomes actionable. This repository uses each capability on itself as soon as it exists.

1. **Decision queue.** Pending decision requests with title, question, options, evidence, risks and recommendation; an answer command that records answerer, reason and candidate; `ask` and `auto` policy per decision point in the single configuration file; machine-readable listing of pending requests.
2. **Candidate-bound acceptance.** Acceptance as the first decision type, bound to the exact candidate and base, with a preflight and a check that reports an integration without it ([Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../decisions/047-report-and-guide-enforcement-is-the-projects.md)).
3. **Routes and overrides.** Dropped on December 12, 2026: the judge chooses the route, and the choice is not recorded or checked ([Decision 043](../decisions/043-the-judge-chooses-the-route.md)). The optional task list for direct work moves to milestone 4.
4. **Vision and goals, plans and the inbox.** Three changes, in this order ([Decision 040](../decisions/040-plans-in-repository-and-one-inbox.md)):
   - **4a. Vision and goals.** A vision and goals in known places that agents read before proposing work, without links between specs and goals, building on the optional product context of [Decision 025](../decisions/025-product-intent-and-user-journeys.md). The owner placed this first on December 12, 2026.
   - **4b. Plans and next work.** In-repository plans with milestone state, a next-work command, and an optional ordered task list for direct work ([Decision 043](../decisions/043-the-judge-chooses-the-route.md)). The judge edits a plan directly; a plan change is not a decision request. A new agent session cannot find the active plan on its own, or know that the next milestone should become an OpenSpec change. The next-work command in milestone 4b should solve this without requiring a pointer in `AGENTS.md`. Order change directories naturally with a number prefix that Cliewen allocates, as it does for acceptance criteria. The owner approved the number prefix on December 11, 2026. OpenSpec accepts lowercase names that start with a digit, such as `0012-add-auth`, and the archive adds its date in front. It applies to new changes; existing directories, including `add-candidate-bound-acceptance` and `add-enforcement-agreement`, keep their names, because renaming a change also changes the paths its approval is bound to.
   - **4c. The inbox.** One inbox for ideas, todos, learnings and issues, with promotion. Items carry the date they were registered and no number; the user chooses the order.
5. **Evidence inputs.** Fingerprints of the inputs that produce evidence, so a decision can show it applied to the same candidate; review records bound to revisions. Require several verification types per acceptance criterion. The [existing-project adoption analysis](../analysis/existing-project-adoption.md) shows that the current declaration rule blocks both complete and incomplete multi-type evidence. Its investigation was closed on December 13, 2026 without a delivery change.
6. **Documented flows and features.** One Mermaid page per flow with decision points and their settings, and a check that keeps diagrams and code in step ([Decision 042](../decisions/042-flows-follow-the-openspec-lifecycle.md), which superseded Decision 038). Each earlier milestone adds its flow page as it lands; this milestone adds the check and fills gaps. Write the guide that explains how to run `decision check` in any CI, with one worked example, and say in the change flow guide that a host rule is optional. Teach agents to run the check as its own command and read its exit code ([Decision 047](../decisions/047-report-and-guide-enforcement-is-the-projects.md)). The owner required on December 16, 2026 that the documentation also: lists every feature, so it is clear what the schemas can do; describes every feature that has options in the guide, with its default and an example, checked against the settings in the code; and uses flows both in the guide and in the maintainer documentation, so users and maintainers can see how a feature works.
7. **Migration.** Move the projects that use the Go tool, starting with Robocode Tank Royale, then model2diagram. Port the remaining important Go-tool features, move its open work here, and archive its repository. Brownfield extraction from an existing specification corpus. Its investigation decides whether the specs must be migrated or can be left out: the accepted specs that OpenSpec keeps in `openspec/specs/`, and the delta specs in archived changes. The owner added this on December 15, 2026.
8. **Compatibility and leaving.** Raise the minimum OpenSpec version to 2.0.0 in the release check, the documentation and the tests ([Decision 048: Require OpenSpec 2 or newer](../decisions/048-require-openspec-2.md)). The owner decided this on December 14, 2026. Deliver `cliewen-openspec specs export`, its run by `uninstall`, the guide and the `check` warning ([Decision 046: Export accepted specs when a team leaves OpenSpec](../decisions/046-export-accepted-specs-when-leaving.md)). It serves [the goal that product knowledge outlives the tools](../goals/knowledge-outlives-the-tool.md).
9. **Decision capture.** Detect decisions and record them. The owner, December 14, 2026: it is essential that Cliewen detects decisions, writes them down, and asks or informs the user that a decision was registered. Today only plan approval and acceptance are recorded. An agent makes other choices along the way without saying so, such as an edit to the plan before a decision was accepted. To decide: how an agent recognizes a choice that nobody made (a rule in the guidance, a prompt at each artifact step, or a check of the change against its plan), where it is recorded (the change's `design.md`, or a decision record when the choice matters beyond the change), and what the user sees (a line in every handoff naming each registered decision and where it lives).
10. **Rename to Automa.** The owner chose the name on December 16, 2026 ([Decision 049: Rename Cliewen to Automa](../decisions/049-rename-to-automa.md)). Rename the repository, schemas and command, point `cliewen.dev` to the new repository, and migrate existing projects. The command becomes `automa` and the project folder `.automa/`. Still to decide: the npm package name and when.

The owner has not yet confirmed the order. Suggested: milestone 8, the CI guide in milestone 6, then milestone 9, then the rest in numeric order, and milestone 10 last. Renaming after the migration means migrated projects change their `.cliewen-openspec/` folder a second time.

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

- Repository role marker.
- External reference repair.
- Identifier allocation for artifact types beyond acceptance criteria and decisions.
- Ticket-system adapters for plans.

Until the inbox exists in milestone 4c, this list is its record.

## Verification

Deterministic CLI and JSON tests run on every commit; agent trials run for changed agent-facing text ([Decision 041](../decisions/041-change-scoped-agent-trials.md)).
