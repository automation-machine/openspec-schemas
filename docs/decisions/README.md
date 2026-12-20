---
type: index
---
# Decisions

These records hold the choices that bind Automa, grouped by subject with the heart of the product first. Numbers show the order in which decisions were made, not their weight. Acceptance describes the intended design, not implementation or release status; each record states relevant limits. A superseded record keeps its reasoning and links to its replacement. The words used here are defined in [the glossary](../glossary.md); detailed commands live in [configuration](../configuration.md) and [the evidence contract](../testing/evidence.md).

The records are being rewritten for Automa in three batches, as [the triage of the decision records](../../openspec/changes/archive/2026-12-20-triage-the-decision-records/investigation.md) describes. Batch 1 is done, and batch 2 is proposed.

## Accepted decisions

### What Automa is

Flows, the trace and who does the work.

| Record | Decision | Current scope |
|---|---|---|
| [057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md) | Each flow defined once as a semantic definition; docs and code derived; OpenSpec's lifecycle a read-only flow; configuration picks branches; judges are control points; flows verifiable from traces; format decided by a prototype | Accepted December 18, 2026; amended the same day with the format chosen by the prototype: XState statecharts as YAML on each flow page, open architecture questions for milestone 6.3; amended December 20, 2026: Automa commands may wrap OpenSpec-owned steps, withdrawn the same day by Decision 062 |
| [062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md) | One record per step, written by an Automa command that notes what the repository shows; the tracked route recorded at OpenSpec's lifecycle hooks with no command wrapped; the direct route kept with one record and a reason; a flow check that compares a range of commits with its records and the repository and sends findings to a judge; unsigned at first | Accepted December 20, 2026, from the investigation define-the-heart-of-automa; supersedes Decision 043; not implemented |
| [060: Stay ignorant of who does the work](060-stay-ignorant-of-who-does-the-work.md) | Automa treats a person, an agent in any host and a factory alike; it sees only what its own commands record and what is in the repository; core mechanisms are actor-independent (commands, Git hooks, CI); host-specific ones are never required | Accepted December 19, 2026; amended December 20, 2026: Automa commands may hand out step guidance, withdrawn the same day by Decision 062 |
| [059: Develop Automa with Automa, with the same experience as its users](059-develop-automa-with-automa.md) | This repository uses Automa on itself; users get the same experience; rules for how work is done live in the product, maintainer files only hold what concerns maintaining Automa, and temporary rules name the plan item that moves them into the product | Accepted December 19, 2026 |

### The change engine

Where Automa ends and OpenSpec begins.

| Record | Decision | Current scope |
|---|---|---|
| [063: Build on a change engine through its hook points](063-build-on-a-change-engine-through-its-hook-points.md) | The change engine owns the change and its lifecycle; Automa owns flows, judges, trace, evidence and integration and attaches only at hook points; the direct route runs outside the engine's lifecycle; no setting twice; one adapter | Accepted December 20, 2026; supersedes Decisions 023, 037, 042 and 045; the trace part is not implemented |
| [058: Keep OpenSpec a replaceable change engine, and track its versions](058-keep-openspec-a-replaceable-change-engine.md) | Each release records its OpenSpec version; every new OpenSpec version is reviewed for new capabilities and breaking changes; Automa attaches only through hook points so the change engine can be replaced | Accepted December 18, 2026; amended December 20, 2026: Automa commands may wrap OpenSpec-owned steps, withdrawn the same day by Decision 062 |
| [047: Follow OpenSpec: report and guide, and leave enforcement to the project](047-report-and-guide-enforcement-is-the-projects.md) | Cliewen guides inside OpenSpec's flow and reports with exit codes; it never blocks a push, requires no host and ships no CI; the documentation shows how to run `decision check` in any CI | Accepted December 14, 2026 |
| [048: Require OpenSpec 2 or newer](048-require-openspec-2.md) | The minimum moves from OpenSpec 1.15.0 to 2.0.0, tested with 2.4.1; the 1.x routes leave the tests | Accepted December 14, 2026; amended December 20, 2026 by Decision 062: the trace needs OpenSpec 2.3 |
| [046: Export accepted specs when a team leaves OpenSpec](046-export-accepted-specs-when-leaving.md) | A one-way `specs export` to `<docsRoot>/specs/`, run by `uninstall`, with a guide and a `check` warning; no mirror and no change to where OpenSpec keeps specs | Accepted December 14, 2026 |

### Judges and decisions

Who decides, and from what.

| Record | Decision | Current scope |
|---|---|---|
| [064: A judge decides from a decision request](064-a-judge-decides-from-a-decision-request.md) | One request format and one queue for every control point; a person, an agent or a policy judges; plan approval authorizes implementation, acceptance authorizes archive and integration; flow findings become a third point | Accepted December 20, 2026; supersedes Decisions 026 and 036; the point for flow findings is not implemented |
| [050: Record product decisions as decision records](050-record-product-decisions.md) | Agents record decisions that matter for the product from conversation, their own choices and the existing system, as accepted, proposed or inferred; quirks become learning notes or an offer to turn them on | Accepted December 16, 2026 |
| [024: Use optional prototypes to resolve consequential uncertainty](024-optional-user-approved-prototypes.md) | The user chooses prototype experiments; agents suggest them for specific unresolved questions and preserve findings and feedback | Implemented in development source; three-case trial and limits accepted; archived November 10, 2026 |

### Evidence and acceptance IDs

What must be shown, and how criteria are identified.

| Record | Decision | Current scope |
|---|---|---|
| [065: Agree the evidence before the code, and say what it proves](065-agree-the-evidence-before-the-code.md) | What must be shown is agreed before implementation; linkage, execution and freshness are checked by a command and sufficiency by a judge; tests are checked for whether they can fail; project-defined test types | Accepted December 20, 2026; supersedes Decisions 003, 008, 017 and 019 |
| [005: Let capabilities own persistent AC sequences](005-capability-owned-ac-identities.md) | Capabilities own sequences across prefix changes | Native allocation implemented; external adapters planned |
| [029: Keep local acceptance IDs and offer explicit Git coordination](029-optional-git-ac-coordination.md) | Local default, opt-in shared authority, permanent reservations and recovery | Archived November 17, 2026; Windows/Linux Node 22/24 CI green; limits retained |

### Documentation and writing

Where a project's knowledge lives and how it is written.

| Record | Decision | Current scope |
|---|---|---|
| [066: Keep durable documentation in known places](066-keep-durable-documentation-in-known-places.md) | Vision, goals and decision records under `docsRoot`; the owner states vision and goals; existing documents keep their addresses; adoption says what is missing; accepted specs stay with the change engine | Accepted December 20, 2026; supersedes Decisions 006, 007, 025 and 044; adoption is not implemented |
| [011: Prefer Mermaid for diagrams and plain text for file trees](011-mermaid-and-plain-text-diagrams.md) | Prefer Mermaid for diagrams and plain text for file trees and simple sketches | Guidance plus development-source syntax checks; no visual-rendering guarantee |
| [012: Apply clear writing and diagram guidance across agent-authored text](012-clear-writing-across-agent-output.md) | Apply clear writing and diagram guidance to all agent-authored text, including code comments, commits, and PR descriptions | Repository instructions and all delivery stages; advisory guidance |
| [033: Check documentation with independent advisory defaults](033-read-only-documentation-checks.md) | Read-only local links, optional metadata and included Mermaid syntax checks; independent off/advisory/enforce policies | Archived November 18, 2026; review corrections and 160-test Windows/Linux CI pass on Node 22.12.0 and 24; verification limits retained |
| [054: User documentation describes the current release](054-user-documentation-describes-the-current-release.md) | Guides, configuration reference, README and site describe only the current release; history goes in the CHANGELOG and release records; planned features stay marked as planned | Accepted December 17, 2026 |
| [055: Name active changes in plain text](055-name-active-changes-in-plain-text.md) | Documents outside `openspec/changes/` name an active change instead of linking into its folder; closure repairs links only inside the archived change | Accepted December 17, 2026 |
| [040: Keep plans in the repository and collect ideas in one inbox](040-plans-in-repository-and-one-inbox.md) | In-repository plans the judge edits directly; one inbox for ideas, todos, learnings and issues, dated and unnumbered | Accepted December 11, 2026; amended December 12, 2026; not implemented |
| [020: Add optional project learnings and Humanizer support](020-optional-learnings-and-humanizer.md) | Independent learning retrieval and host-mediated writing-skill guidance | 0.1.0 content accepted and change archived; 86-test platform checks and bounded host observations retained; unobserved host states remain explicit |

### Workflows, installation and tools

The schemas, what Automa installs, and its other commands.

| Record | Decision | Current scope |
|---|---|---|
| [001: Share project knowledge across a small schema collection](001-shared-base-and-schemas.md) | A small schema collection shares a common base | Delivery, discovery, and all implemented; bounded 0.1.0 content accepted, distribution separate |
| [002: Distinguish the shared base from selectable workflows](002-base-and-workflow-names.md) | Base names the internal foundation, not a selectable workflow | Naming and product boundary |
| [015: Keep combined investigation and delivery behind explicit agreement](015-combined-workflow-and-approval-boundaries.md) | Keep combined investigation/delivery behind explicit agreement, with a genuine no-delivery branch | Graph and metadata/evidence checks implemented; authorization and execution history still require review |
| [014: Own generated resources and recover failed installation changes](014-installer-ownership-and-recoverable-lifecycle.md) | Track generated-resource ownership and recover failed lifecycle changes without losing project data | Ownership, conflict, recovery, and default preservation implemented; tool gates and 0.1.0 upgrade route reviewed and archived November 10, 2026; release verification limits retained |
| [016: Serve user projects with a clear boundary for maintainer tooling](016-user-projects-and-maintainer-tooling.md) | Serve adopting projects without making maintainer tooling a user requirement | Accepted product boundary; standalone bundles and separate maintainer tools exist; user-project validation remains project-specific |
| [032: Require Node 22.12+ and include the Mermaid parser](032-node-22-minimum-and-bundled-diagram-checks.md) | Raise the runtime floor with documentation checks; diagram parsing needs no separate installation | Archived November 18, 2026; exact minimum and newer runtime pass Windows/Linux CI; real Node 20 rejection verified; published requirements unchanged |
| [052: Make every part of Cliewen configurable](052-everything-is-configurable.md) | Every part has a setting, including each external skill; defaults keep today's behavior, and behavior without a setting is reviewed | Accepted December 17, 2026 |
| [053: Make every feature look the same in every agent](053-features-look-the-same-in-every-agent.md) | What a feature shows comes from the CLI or a fixed template and is shown unchanged; trials compare hosts | Accepted December 17, 2026 |
| [051: Lean on maintained skills above a fixed baseline](051-lean-on-maintained-skills.md) | External skills do what they do better, are optional and enabled by the user, and are updated only after asking; Cliewen keeps a baseline that works without them | Accepted December 17, 2026 |
| [030: Make focused context selection optional and native-first](030-optional-native-first-context-selection.md) | Independent off/guided selection with native retrieval, learning gates and advisory limits | Archived November 17, 2026; green CI; one partially passing agent attempt |
| [031: Enable focused context selection by default](031-guided-context-selection-default.md) | Guided for missing settings; explicit off preserved; existing frontmatter informs selection | Archived November 17, 2026; default preservation and green CI verified; targeted agent limits retained |
| [034: Inspect required CI checks without changing integration policy](034-advisory-ci-enforcement-inspection.md) | Explicit GitHub.com inspection, advisory defaults, selected check identities and separate bypass visibility | Archived November 19, 2026, after [review corrections and green CI](../testing/ci-enforcement-inspection-001.md) |
| [056: Cleanup removes only what it can prove is finished](056-cleanup-removes-only-what-it-can-prove-is-finished.md) | A remote branch goes only when the integration branch holds all its commits and it is still at the checked commit; a locked worktree folder does not stop the branches; a pull request counts only when merged into the integration branch | Accepted December 18, 2026 |
| [049: Rename Cliewen to Automa](049-rename-to-automa.md) | Product Automa; repository `automation-machine/openspec-schemas`; site `automation-machine.dev`; schemas `automa-discovery`, `automa-delivery`, `automa-all`, internal `automa-base`; command `automa`; project folder `.automa/`; npm package `@automation-machine/automa`, with the whole family under `@automation-machine`; renamed now | Accepted December 16, 2026; package and timing December 17, 2026 |
| [035: Consolidate Cliewen into this repository as a change engine](035-consolidate-into-one-change-engine-repository.md) | One repository on `main`; important features from both implementations; the Go tool archived after migration; name deferred | Direction accepted December 11, 2026; [the change engine plan](../plans/change-engine.md) orders the work |

### How this repository tests Automa and publishes its guide

These six are a plan for this repository and not decisions about the product. Batch 2 moves their content to [the rules for validating Automa](../testing/agent-evaluation.md#when-to-run-trials) and [the publishing rules](../guide/development.md#publishing-rules).

| Record | Decision | Current scope |
|---|---|---|
| [009: Evaluate fixed agent profiles and start with OpenCode pay-as-you-go](009-agent-evaluation-profiles-and-initial-provider.md) | Use representative agent profiles and trial OpenCode pay-as-you-go; Harbor remains a conditional candidate | Native CLI harness and reviewed trials retained; Decision 022 supersedes the full matrix; Harbor remains outside first-release scope |
| [018: Exercise guides with fresh coding-agent sessions](018-agent-guide-walkthroughs.md) | Recurring first-use guide trials with post-attempt reviews | Accepted; all three CLI adapters implemented and exercised on the prepared CSV guide |
| [022: Use targeted agent trials for major changes and each release](022-proportionate-agent-validation.md) | Run targeted major-change trials and at least one representative reviewed success per release cycle | Replaces mandatory full matrices, repetitions, and separate guide-profile quotas; deterministic validation and preserved findings remain |
| [041: Test the CLI contract on every commit and run agent trials for changed guidance](041-change-scoped-agent-trials.md) | Deterministic CLI and JSON tests always; agent trials for changed agent-facing text; full runs on request | Accepted December 11, 2026 |
| [010: Publish user documentation on GitHub Pages during development](010-publish-user-documentation-early.md) | Publish navigable user documentation on GitHub Pages during alpha development | Site, replay fixture, and build/browser checks implemented in source; Pages deploys pushed main commits |
| [027: Host the introduction and guide at the organization address](027-organization-guide-address.md) | Short root introduction, guide under `/guide/`, one source, and preserved old links | Address layout accepted; home, guide, and all 13 legacy redirects live and verified; archived November 16, 2026 |

### Finished work

The work these records ordered is complete.

| Record | Decision | Current scope |
|---|---|---|
| [021: Ship 0.1.0 first and use a direct transition](021-first-release-and-direct-transition.md) | First non-prerelease target and no legacy-user compatibility obligation | Accepted by the owner; source/Pages relocation and first-release preparation tracked separately from publication |
| [028: Prioritize OpenSpec 2 and configurable project improvements](028-configurable-improvements-on-openspec-2.md) | OpenSpec 2 first, then allocation, context, documentation checks, and CI inspection | First increment implemented; 117 tests and CI pass; agent timeout retained; archived November 16, 2026 |

## Proposed decisions

| Record | Decision | Current scope |
|---|---|---|
| [067: Acceptance IDs belong to capabilities](067-acceptance-ids-belong-to-capabilities.md) | A capability owns its ID sequence; IDs allocated when specs are written and never reclaimed; local by default, Git coordination by choice | Proposed December 20, 2026, batch 2 of the rewrite; supersedes Decisions 005 and 029 when accepted |
| [068: Clear writing and diagrams in everything an agent writes](068-clear-writing-and-diagrams-in-everything-an-agent-writes.md) | One writing rule and one diagram rule for every text an agent writes | Proposed December 20, 2026, batch 2 of the rewrite; supersedes Decisions 011 and 012 when accepted |
| [069: Supported Node and OpenSpec versions](069-supported-node-and-openspec-versions.md) | Node 22.12.0 and OpenSpec 2.0.0, rising to 2.3.0 with the trace; checked before writing; upgrades are the project's | Proposed December 20, 2026, batch 2 of the rewrite; supersedes Decisions 032 and 048 when accepted |
| [070: Select focused context by default](070-select-focused-context-by-default.md) | Guided selection by default, starting from the change engine's inventories and the project's own indexes | Proposed December 20, 2026, batch 2 of the rewrite; supersedes Decisions 030 and 031 when accepted |
| [071: Optional skills and learnings above a fixed baseline](071-optional-skills-and-learnings-above-a-fixed-baseline.md) | Automa works without skills; skills are optional and never installed by Automa; learnings on by default, index first | Proposed December 20, 2026, batch 2 of the rewrite; supersedes Decisions 020 and 051 when accepted |
| [061: Verify that a flow was followed from signed step records](061-verify-flows-from-signed-step-records.md) | Commands own the transitions and hand out guidance with a receipt; each step writes a signed in-toto Link attestation in a DSSE envelope, chained to the previous record; a gate from a pinned package reconciles the log with the repository and reports, with enforcement left to the project; trusted keys and the flow definition are pinned outside the project; signing gives tamper evidence, and key custody is open | Proposed December 20, 2026, from the investigation pilot-flow-evidence-in-toto; further investigation of key custody and a complete flow before acceptance; the owner accepts or changes it |

## Superseded decisions

| Record | Replacement |
|---|---|
| [003: Use familiar test types and preserve project definitions](003-project-defined-test-types.md) | Decision 065: Agree the evidence before the code, and say what it proves |
| [004: Test each task and offer TDD as an explicit approach](004-incremental-testing-and-optional-tdd.md) | Decision 019 retains incremental verification and removes the approach selector |
| [006: Preserve existing project authorities and document addresses](006-preserve-existing-project-authorities-and-paths.md) | Decision 066: Keep durable documentation in known places |
| [007: Keep durable knowledge in lightweight Markdown records](007-durable-documents-and-general-decision-records.md) | Decision 066: Keep durable documentation in known places |
| [008: Treat evidence as core without overstating what it proves](008-evidence-is-core-and-has-explicit-limits.md) | Decision 065: Agree the evidence before the code, and say what it proves |
| [013: Enforce TDD for behavior changes with explicit task exceptions](013-tdd-enforcement-and-task-exceptions.md) | Decision 019 removes TDD recording, ordering checks, and planned write blocking |
| [017: Separate test coverage, effectiveness, and lifecycle review](017-test-quality-and-lifecycle.md) | Decision 065: Agree the evidence before the code, and say what it proves |
| [019: Use spec-driven development with evidence-first verification](019-evidence-first-verification.md) | Decision 065: Agree the evidence before the code, and say what it proves |
| [023: Extend OpenSpec through its conventions](023-openspec-native-planning-and-closure.md) | Decision 063: Build on a change engine through its hook points |
| [025: Explain intent and journeys without duplicating specs](025-product-intent-and-user-journeys.md) | Decision 066: Keep durable documentation in known places |
| [026: Make human review useful without routine approval gates](026-meaningful-human-review-and-verification.md) | Decision 064: A judge decides from a decision request |
| [036: Present every decision point as an explicit decision request](036-explicit-decision-requests.md) | Decision 064: A judge decides from a decision request |
| [037: Let OpenSpec own the format and the engine own decisions](037-openspec-owns-format-engine-owns-decisions.md) | Decision 063: Build on a change engine through its hook points |
| [038: Document each fixed flow as a diagram kept in step with the code](038-documented-fixed-flows-and-one-configuration-file.md) | Decision 042 keeps fixed flows and diagram pages and replaces the single configuration file with no settings that duplicate OpenSpec's |
| [039: Keep two routes and let direct work carry a task list](039-two-routes-with-optional-direct-task-list.md) | Decision 043 keeps two routes and the task list and drops the recorded route choice and the override |
| [042: Let the OpenSpec lifecycle govern every flow](042-flows-follow-the-openspec-lifecycle.md) | Decision 063: Build on a change engine through its hook points |
| [043: Let the judge choose the route without a record](043-the-judge-chooses-the-route.md) | Decision 062 keeps both routes and gives the direct route one record with its reason |
| [044: Keep the vision and goals in known places](044-vision-and-goals-in-known-places.md) | Decision 066: Keep durable documentation in known places |
| [045: Attach Cliewen's apply and archive steps to OpenSpec's operations guidance](045-attach-cliewen-steps-to-openspec-operations.md) | Decision 063: Build on a change engine through its hook points |
