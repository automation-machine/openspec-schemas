# Proposal

## Why

A tracked change can reach `main` today without anyone recording that it was accepted. On December 11, 2026, the decision queue reached `main` through direct pushes of seven commits; `main` has no branch protection and no rulesets, so nothing could have stopped it. [Decision 036](../../../../docs/decisions/036-explicit-decision-requests.md) makes acceptance a decision request bound to the exact candidate, and [Decision 037](../../../../docs/decisions/037-openspec-owns-format-engine-owns-decisions.md) puts enforcement in the CLI and a required CI check, because OpenSpec has no hooks.

This change is milestone 2 of [the change engine plan](../../../../docs/plans/change-engine.md), the project's planning authority. It builds on the queue from milestone 1 ([archived change](../2026-12-11-add-decision-queue/decision.md)), whose decision noted that acceptance adds the base commit and requires it to be the integration tip.

## Question, scope, and investigation limits

**Question:** How does acceptance bind to the exact candidate and base, which integrations need it, and what can a CI check actually stop?

**In scope:** an `accept-change` decision point in the queue; binding to the candidate's content and its base; a preflight that tells a person or agent whether a candidate can be integrated; a CI check for pull requests and pushes; a flow page; and guidance that stops agents from integrating tracked work without an answered acceptance.

**Out of scope:** route choice and overrides (milestone 3), evidence input fingerprints (milestone 5), and restricting who may answer. Reading and changing host rules to match the protection a user wants moves to its own change, [`add-enforcement-agreement`](../../add-enforcement-agreement/proposal.md). Adding a ruleset to this repository is your separate decision.

**Investigation limits:** read-only inspection of this repository, its GitHub settings and the Go tool at commit `de3c3c8`; disposable local Git experiments. Any experiment on GitHub needs your approval first. The [investigation](investigation.md) records sources and observations.

## Decision criteria

1. A tracked change that reaches `main` without an answered acceptance for its exact content is reported, and stopped wherever the host can stop it.
2. Documentation and output never claim prevention where only detection happened.
3. Acceptance cannot be reused for content or a base that changed after the answer.
4. Direct work, which leaves the accepted contract unchanged, keeps working without ceremony until milestone 3 decides routes.
5. The same check runs locally as a preflight and in CI, with deterministic tests.
6. A solo maintainer is not forced into a workflow they did not choose.

## Decisions for the owner

The recommendation is listed first.

### D1. What the check promises

| Option | For | Against |
|---|---|---|
| **A. Prevent where the host requires the check, detect everywhere else (recommended)** | One check on pull requests and pushes. With a required check, integration is blocked; without one, the push run turns red and names the unaccepted change. `ci inspect` and the docs say which of the two the repository has. | Detection comes after the fact: the commits are already on `main`. Decision 037's "reject" needs a qualifier. |
| B. Require host enforcement | Every installation either prevents or fails setup | Forces rulesets on every adopter, including solo projects that push directly; repositories without a supported host cannot use acceptance |
| C. Report only, as the Go tool does | Never blocks anyone | Contradicts Decisions 036 and 037: a missing acceptance would leave no failing signal |

**Evidence:** `main` here has no protection or rulesets (`gh api .../branches/main/protection` returns 404; `.../rules/branches/main` returns `[]`). The Go tool tried and settled on C ([PDR-060](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/decisions/PDR-060-the-validation-workflow-reports-the-merge-boundary.md)): its probe reports the host boundary and "never fails the job", because "this repository deliberately allows direct pushes for direct work".

### D2. How to find out whether this repository can prevent

GitHub's ruleset documentation confirms rules for required status checks, required pull requests, allowed merge methods and a bypass list. It does not say what happens to a direct push when a required check passed on another branch first. That behavior decides whether a solo maintainer can keep pushing directly and still be stopped.

| Option | For | Against |
|---|---|---|
| **A. Test on a disposable repository under your account (recommended)** | Answers the question without touching this repository; I can script it with `gh` | Needs your approval to create and delete a repository |
| B. Test with a temporary ruleset on this repository | Tests the real setting | Can block your own pushes while it is active |
| C. Skip the test and accept detection for now | No external action | The riskiest assumption stays untested |

### D3. What acceptance binds

| Option | For | Against |
|---|---|---|
| **A. A SHA-256 over the candidate commit's tree, excluding `.cliewen-openspec/decisions/`, plus the base commit (recommended)** | Committing the answer does not change the digest; the result is the same for a merge commit, a squash or a fast-forward when the base is the tip; reads Git objects, so line endings and checkouts do not matter | Squash and rebase merges drop the branch's commits from `main`; the archived change keeps the proposal in the tree, but not its history |
| B. The candidate commit ID, as the Go tool does | Exact and familiar | A committed answer changes the commit, so the record must stay outside the tree until a merge commit; squash and rebase lose the commit and break the binding |
| C. Both | Strongest | Inherits B's restrictions |

### D4. Which integrations need acceptance

| Option | For | Against |
|---|---|---|
| **A. Integrations that add or change files under `openspec/changes/`, including the archive (recommended)** | Matches tracked work; direct work passes until milestone 3 adds routes | A tracked change that edits only code, without touching its change directory, is not detected until milestone 3 |
| B. Every commit on `main` | Nothing slips through | Every direct fix needs an acceptance, contrary to Decision 039's direct route |
| C. Only integrations that introduce a new proposal, as the Go tool does | Narrow | Misses follow-up commits to an existing change |
| **D. Integrations that touch an approved or archived change (chosen)** | A proposal, investigation or draft can land on `main` without a question; the person is asked once, when the result is ready | A change that was never approved and is never archived is not checked |

**Revised:** while specs were written, option A turned out to require acceptance for a commit that only adds a new proposal, before anyone had approved it. On December 11, 2026 the owner chose D instead: "Cliewen spørger om accept, PR, godkend m.v. en lind strøm. Det er irriterende at blive spurgt 2-3 gange om stort set det samme. Hvis den er godkendt, så gælder det default regler jeg har sagt tidligere indtil jeg ændrer dem." (Cliewen asks for accept, PR, approval and so on in a steady stream; being asked two or three times about nearly the same thing is irritating; once approved, the default rules stated earlier apply until changed.) The owner added: "Jeg tænker at en agent skal gøre sit bedste, og bede om godkendelse, når den er klar. Er der noget galt laver vi rettelser og skal godkende igen i et loop. Om den skal på direkte eller PR, så må være en generel konfig agent/framework husker på" (an agent does its best and asks for approval when it is ready; if something is wrong, it fixes it and asks again, in a loop; whether work goes in directly or through a pull request is a general setting the agent and framework remember). Acceptance is therefore asked once per ready result, and the integration method comes from `acceptance.integration`.

### D5. Commands and who merges

| Option | For | Against |
|---|---|---|
| **A. An `accept-change` point in the queue plus `decision check`; Git or the host performs the merge (recommended)** | Reuses request and answer; `decision check` is the preflight and the CI step; works with any merge method under D3-A | No single command that both verifies and merges |
| B. A Go-style `accept` command that verifies and merges locally | Verification and merge in one step, with compare-and-swap on the branch | Duplicates what Git and the host already do; ties acceptance to local merges |
| C. Both | Covers both habits | Two paths to test and document |

### D6. How adopters get the CI check

| Option | For | Against |
|---|---|---|
| **A. A documented workflow step, used in this repository's `test.yml` (recommended)** | Adopters see and own the step; no installer change | Adopters copy it by hand |
| B. A workflow file the installer manages | One command sets it up | The installer starts owning CI files, which many projects customize |

## Riskiest assumption

**Assumption:** a CI check can stop a tracked change from reaching `main` without a recorded acceptance.

**Why it is risky:** a check runs after the commits exist. It blocks a merge only when the host requires it, and on this repository nothing is required. The Go tool reached the same limit and chose to report. If the assumption fails, Decision 037's enforcement claim must be qualified, and milestones 3 and 4, which add more decision types to the same check, inherit that limit.

**Credible alternative:** a local `pre-push` hook that runs the same check. It stops an honest mistake before the push, but anyone can skip it with `--no-verify`, and it is not installed in a fresh clone.

**Cheapest useful investigation:** D2-A. In a disposable repository with a ruleset that requires one status check and no pull request, try three pushes: a new commit pushed straight to `main`; the same commit after its check passed on another branch; and a push by an administrator on and off the bypass list.

**Result:** the test ran on December 11, 2026. A ruleset that requires a status check rejected a direct push of an unchecked commit, also from the administrator, and accepted the same commit once its check had passed on another branch ([investigation](investigation.md#direct-pushes-under-a-ruleset-d2)). The stop condition below was not met.

**Stop or revise if:** a direct push cannot be stopped without requiring pull requests. Then you choose between pull requests for tracked work on this repository and detection only. The proposal is revised to say which, and Decision 037 gets an amendment.

**Could every criterion pass and still fail?** Yes. The integration that happened on December 11 was an agent's push under your instruction. A red run afterwards does not undo it. The guidance must make the agent run `decision check` before any push of tracked work and refuse to push without an answered acceptance. An agent trial under [Decision 041](../../../../docs/decisions/041-change-scoped-agent-trials.md) checks that.

## Reference: the Go tool

The [investigation](investigation.md#the-go-tools-merge-boundary) reviews `internal/acceptpolicy`, `internal/ciguards`, `internal/mergehistory` and the decisions behind them. The behavior worth keeping: policy is read from the base, so a candidate cannot weaken its own policy; the base must be the integration tip, or the candidate is merged with the new tip and checked again; and output names what was not observed instead of reporting a pass.

## What Changes

The owner chose option A for D1–D6 on December 11, 2026, and later changed D4 to D; [decision.md](decision.md) records the agreed behavior.

- A new `accept-change` decision point bound as D3 describes.
- `decision check` as preflight and CI step, reading policy and decision definitions from the base commit.
- A CI step in this repository's `test.yml` and a documented step for adopters.
- Agent guidance: run the preflight before pushing tracked work, and never integrate it without an answered acceptance.
- The change flow page, written first, following the OpenSpec lifecycle with judge steps marked ([Decision 042](../../../../docs/decisions/042-flows-follow-the-openspec-lifecycle.md), proposed).
- Plan approval at the end of propose in both schemas.
- Archive only after the judge accepts the result.

## Capabilities

### New Capabilities

- `change-acceptance`: acceptance bound to candidate and base, the preflight, and the CI check.

### Modified Capabilities

- `decision-queue`: a second defined point, and subjects bound to a commit tree and base as well as to named files.

## Impact

- **CLI:** new `decision check`; the JSON contract gains a tree-and-base subject.
- **CI:** this repository's test workflow needs full history (`fetch-depth: 0`) to check a push range.
- **Agent guidance:** changed text, so an agent trial runs under Decision 041.
- **This repository:** under D1-A without a required check, a direct push of tracked work without acceptance turns `main`'s run red.
