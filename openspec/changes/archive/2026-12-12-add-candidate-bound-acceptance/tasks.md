# Tasks

<!-- Read decision.md first. Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. Scenario names refer to specs/change-acceptance/spec.md unless marked decision-queue. -->

## Work and completion checks

- [x] 1.1 Register the `change-acceptance` prefix `ACPT`, chosen by the owner, and assign IDs to the spec scenarios. `DESQ-018` was allocated for automatic acceptance, which the owner replaced with one acceptance per ready result; it stays unused. Check: `cliewen-openspec ac next` succeeded for both capabilities and `openspec validate add-candidate-bound-acceptance` passes.
- [x] 1.2 Finish the change flow page, `docs/guide/change-flow.md`, first: OpenSpec phases, Cliewen steps and judge steps in three styles with a legend, both judge steps with their decision points and settings, archive after acceptance, the CI outcomes and the GitHub ruleset steps; keep its "Planned" note until the flow works. Add it to `site/pages.mjs`. Mark Decision 042 accepted and Decision 038 superseded, with links both ways and the index updated. Use the Humanizer skill. Tests (Integration): "The flow page names its point, setting and both outcomes". Check: `npm test` and `cliewen-openspec docs check`.
- [x] 1.3 Ask for plan approval at the end of propose: move the `approve-proposal` guidance in the Combined schema from the decision artifact to the tasks artifact, and in Delivery from apply to the tasks artifact. Let Combined allocate acceptance IDs when specs are written, and ignore the frontmatter `status:` line of `decision.md` in the approval binding. This repository's installed copies refresh from the published package at release, as `AGENTS.md` requires. Tests (Integration): decision-queue "Plan approval is asked once the plan is complete" and "Recording the approval in decision.md keeps it answered". Check: `npm test`.
- [x] 1.4 Add Git object reading behind one module: the tree digest of a commit excluding `.cliewen-openspec/decisions/`, a file's content at a commit, ancestry, and changed paths between two commits. Tests (Integration, disposable Git repository): "Committing the answer keeps the digest". Check: `npm test`.
- [x] 1.5 Add `acceptance.branch`, `acceptance.integration` and the `accept-change` point to the configuration and point definitions. Tests (Unit): "Defaults and refusals" and "The integration method is a setting". Check: `npm test`.
- [x] 1.6 Extend the OpenSpec adapter to map changed paths to change names, including archive directories with a date prefix, and to decide which touched changes need acceptance. Tests (Integration): "Archiving a change needs its acceptance" and "A change before approval lands without acceptance". Check: `npm test`.
- [x] 1.7 Add tree-bound subjects to `decision request` for `accept-change`: clean tree, base and ancestry, the fixed options, and the subject fields; list and show compare only the request digest for them. Tests (Integration): "A request binds the candidate's tree and base", "A request that cannot be bound is refused", decision-queue "A tree-bound request records its base and tree" and "Later commits do not make an accepted candidate stale". Check: `npm test`.
- [x] 1.8 Make `decision answer` refuse an `accept-change` answer when `HEAD`'s tree digest differs from the bound tree. Tests (Integration): "An answer is refused after the candidate changed". Check: `npm test`.
- [x] 1.9 Add `decision check` with candidate and base options, configuration from the base, decision files from the candidate, per-change reasons, exit codes and versioned JSON. Tests (Integration): "An accepted change passes after any merge method", "A candidate cannot change the configuration that checks it", "Agents read the result as JSON", "A missing or unusable acceptance fails with its reason", "A new acceptance after requested changes passes" and "Integration without tracked changes passes". Check: `npm test`.
- [x] 1.10 Let the archive made after acceptance pass: find the accepted tree in the base or the pushed range and allow only the change's own directories and `openspec/specs/` to differ from it. Tests (Integration): "The archive after acceptance passes" and "An archive commit with other changes fails". Check: `npm test`.
- [x] 1.11 Cover pushed ranges: one accepted state per push, and a message when the previous tip is not an ancestor. Tests (Integration): "Two integrations in one push fail" and "Rewritten history fails". Check: `npm test`.
- [x] 1.12 Add the `decision-check` job to `.github/workflows/test.yml` with full history, the three triggers and their bases, and event values in environment variables. Tests (Integration): "The workflow runs the check with full history". Check: `npm test`; the first CI run after push confirms that the job's check run is reported. The CI confirmation waits for the first push of this branch (task 3.1).
- [x] 1.13 Change the integration guidance in the Delivery and Combined schema sources. Tests (Integration): "Acceptance is asked once and authorizes integration" and "Installed guidance requires the check before a push". Check: `npm test`.
- [x] 1.14 Update the CLI reference and `docs/configuration.md`, amend Decision 037 to say the check prevents integration where the host requires it and detects it otherwise, and remove the flow page's "Planned" note. Use the Humanizer skill. Check: `npm test` and `cliewen-openspec docs check`.
- [x] 1.15 Add a `CHANGELOG.md` entry for adopters: the flow, the new command and point, the configuration keys, plan approval at the end of propose, what the CI step stops with and without a host rule, and that older versions refuse a configuration with `acceptance`. Check: `cliewen-openspec docs check`.

## Final review

- [x] 2.1 Review the delivery against the proposal, decision and specs, run `npm test`, `cliewen-openspec docs check` and `openspec validate add-candidate-bound-acceptance`, collect evidence for the scenarios, and review each test case with a controlled fault.

### Closure review (December 12, 2026)

Scope: every agreed outcome in `decision.md` is delivered and verified by the tagged tests in `test/acceptance.test.mjs` and `test/decisions.test.mjs`. Two additions were necessary: the flow page gives adopters a GitHub Actions example for the `decision-check` job, and the "Full defaults" block in `docs/configuration.md` now lists `accept-change` and `acceptance`, which `init` has written since task 1.5. No unrequested behavior was added.

Code review, one round (`review.maxRounds: 1`), of `main..add-candidate-bound-acceptance` read directly:

- Medium, fixed in 1.11: the archive rule accepted an accepted base newer than the check base, so two integrations in one push could pass. The accepted base must now be the check base or in its history.
- Low, not fixed: the check guards against mistakes, not tampering. Decision files are plain YAML, so a branch can delete an approval or write an answer by hand; Decision 036 already says answers are declared, not authenticated.
- Low, not fixed: a new change that reuses the name of an archived change counts as archived and needs acceptance from its first commit.
- Low, not fixed: after acceptance, any file under `openspec/specs/` may change, so an unrelated spec edit in the archive commit passes.
- Low, not fixed: without `--base`, the check uses the local `main`, which can lag behind `origin/main`; CI passes the base explicitly.

Assertion review: 65 controlled faults, one per case, each failed its targeted test on an assertion and was restored; see `.cliewen-openspec/reviews/change-add-candidate-bound-acceptance.yaml`. Four first attempts did not fail their test. Three faults were too weak and were replaced. One exposed a weak test: the `base-settings` case combined a branch redirect with an invalid `auto` setting, so the redirect was never exercised. The test now checks a valid redirect separately. The first evidence check also found that `ACPT-001` had no negative case and `ACPT-002` no positive one; the `untracked` and `merged` cases fill them.

Evidence: `cliewen-openspec check --change add-candidate-bound-acceptance` assessed 32 scenarios with fresh execution evidence and passed. The remaining `lifecycle-unresolved` warning predates this change: several permanent specs have scenarios without AC IDs, so lifecycle comparison cannot run in this repository.

## Workflow follow-up

- [x] 3.1 When the result is verified, request `accept-change` for this change once; after `accept`, archive and push, so the first push with the new job is itself checked.
- [x] 3.2 Record in the plan's inbox what helped or got in the way when using acceptance for the first time. The learnings are below; the inbox entry follows as direct work after integration, because only the change and `openspec/specs/` may change after acceptance.

### First use of acceptance (December 12, 2026)

The owner answered `accept` to `add-candidate-bound-acceptance-accept-change` on December 12, 2026: "accept, jeg godkender resultatet".

- Helped: one request with evidence, risks and a recommendation was enough; the owner answered once, and archive and push followed without further questions.
- Got in the way: a follow-up task that edits files outside the change, such as this inbox entry, cannot run between acceptance and integration. Plan such edits before the request, or do them as direct work after integration.
- Got in the way: the plan approval went stale when the specs changed during implementation, and nothing reports it. The check counts the old answer as approval, which is the safe direction, but the queue keeps showing a stale approval for an accepted change.
- Helped: running `cliewen-openspec check --change` after the fault review found two coverage gaps that the review itself did not.
