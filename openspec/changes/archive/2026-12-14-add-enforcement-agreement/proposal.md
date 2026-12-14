# Proposal

> **Closed without delivery on December 14, 2026.** [Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](../../../../docs/decisions/047-report-and-guide-enforcement-is-the-projects.md) removes the premise: Cliewen reports and guides, requires no host and changes no host rule, so there is no enforcement agreement to negotiate. The text below is kept as it was.

## Why

Candidate-bound acceptance ([`add-candidate-bound-acceptance`](../add-candidate-bound-acceptance/proposal.md)) stops an unaccepted push only when the host requires its check; otherwise it detects the push afterwards. Whether a repository gets prevention or only detection depends on host rules that Cliewen does not read today, that the user may lack the rights to change, that an administrator may refuse to change, and that can change later without the user knowing. A user then believes `main` is protected when it is not, or finds direct pushes rejected after someone added a pull request rule.

This change lets the user choose the protection they want, shows what the host actually enforces, and records the best compromise they can get. When the host's rules change, Cliewen notices on the next run and the user and Cliewen adjust together. The owner described this model on December 11, 2026, while milestone 2 of [the change engine plan](../../../../docs/plans/change-engine.md) was being prepared, and moved it out of that milestone to keep acceptance small. It builds on [Decision 036](../../../../docs/decisions/036-explicit-decision-requests.md): changing a host rule affects people outside the repository, so it always needs an answered decision request.

## Question, scope, and investigation limits

**Question:** How does Cliewen find out what the host enforces, agree a level with the user, notice when the host's rules change, and change them only with consent?

**In scope:** enforcement levels; a host adapter for GitHub; an agreement recorded in the decision queue; reporting the observed level and any change in the rules in `decision check`, locally and in CI; changing one host rule after an answered decision; texts a non-administrator can send to an administrator.

**Out of scope:** adapters for GitLab, Bitbucket and other hosts, which stay as todos in the plan's inbox; contacting anyone on the user's behalf; changing acceptance results because of host rules.

**Investigation limits:** read-only GitHub API calls against this repository; a disposable repository for tests that change rules, after your approval; a token without administration rights for the readability question, after your approval. The [investigation](investigation.md) records the observations so far.

**Depends on:** `add-candidate-bound-acceptance`, which provides `decision check` and the `decision-check` job that a host rule would require.

## Decision criteria

1. Host rules are read on every run and never cached as fact. Output names when they were read and what could not be read.
2. A level the host cannot confirm is reported as `unknown`, never as `enforced`.
3. A change in the host's rules, weaker or stricter, is reported on the next run with what it means for the user's workflow.
4. Cliewen changes a host rule only after an answered decision that names it, and only with administration rights.
5. A user without administration rights, or whose administrator refuses, ends with a recorded, working compromise instead of repeated warnings.
6. Offline work keeps working; host problems never change the acceptance result.

## Decisions for the owner

The recommendation is listed first.

### D1. Whether to record an agreement

Three levels describe what happens to an unaccepted push to the integration branch:

| Level | Result | Needs |
|---|---|---|
| `enforced` | The host rejects the push | A host rule that requires the `decision-check` job |
| `detected` | The push lands; the run on the branch fails visibly | Only the repository's workflow |
| `advisory` | Only the agent's own check before pushing, which can be skipped | Nothing on the host |

| Option | For | Against |
|---|---|---|
| **A. An enforcement agreement (recommended)** | The user chooses a target level as a decision; Cliewen reads the host on every run and reports the observed level; a gap comes with options that fit the user's rights; a refusal becomes a recorded compromise; a change in the host's rules makes the agreement stale, so Cliewen asks again | A new decision point and a host adapter to maintain |
| B. Report the observed level only | Simple; no new decision point | Nothing records which level was agreed, so a silently removed rule looks like a normal state |
| C. Report the host rules as the Go tool does | Already understood | Does not tell the user what to do, and never notices that the rules changed |

**Evidence:** `gh api repos/cliewen-openspec/cliewen-openspec` reports the caller's rights, and `branches/main` reports whether the branch is protected ([investigation](investigation.md#what-cliewen-can-read-from-github)). The Go tool reads rules on every run and names what it could not see ([PDR-060](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/decisions/PDR-060-the-validation-workflow-reports-the-merge-boundary.md)).

### Sketch of option A

- **Reading the host.** A host adapter reads the integration branch's rules and the caller's rights on every `decision check`. GitHub uses the `gh` token or `GITHUB_TOKEN`; hosts without an adapter report `unknown`.
- **The agreement.** `decision request --point agree-enforcement --subject <branch>` offers the levels as options. Each option's effects say what it needs. For `enforced` without a matching rule, Cliewen creates the rule after the answer when the user has administration rights; otherwise it prints a ready-to-send text for an administrator with the exact rule and the reason.
- **Compromise.** If an administrator refuses, the user requests a new agreement and chooses the level the host can give. The reason records why.
- **Changed rules.** The answered agreement records a digest of the rules that matter to the workflow: required checks, pull request rule, linear history, merge methods, signatures and the bypass list when readable. A difference on a later run makes the agreement stale and the check explains the consequence, for example "pull requests are now required, so direct pushes to `main` will be rejected". Locally, the agent writes a new request, shows it and stops.
- **Changing a rule.** Only after an answer that selects it, only the one rule the answer names, and Cliewen reads the rules again afterwards to report whether it took effect.

Point names, subject format and output are designed after D1 is answered and the riskiest assumption is tested.

## Riskiest assumption

**Assumption:** a user without administration rights can read enough of the host's rules to tell `enforced` from `detected`.

**Why it is risky:** GitHub hides some protection details and bypass lists from callers without administration access (PDR-060). If the relevant rules are hidden, most users in organizations would only ever see `unknown`, and the agreement could not notice changes for them.

**Cheapest useful investigation:** in a disposable repository with a ruleset that requires a check, read `rules/branches/main` and `branches/main` with a fine-grained token that has only read access, and record what is visible.

**Stop or revise if:** the required check is not visible without administration rights. Then the agreement relies on what CI can observe and the proposal is revised.

## What Changes

<!-- Update after investigation; no delivery is a valid outcome. -->

## Capabilities

### New Capabilities

- `enforcement-agreement`: levels, the host adapter, the agreement, and reporting changed rules.

### Modified Capabilities

- `decision-queue`: a new point and a subject bound to observed host rules.
- `change-acceptance`: `decision check` also reports the observed and agreed level.

## Impact

- **Network:** `decision check` calls the host's API; without network or a token the level is `unknown` and the acceptance result is unchanged.
- **Host settings:** this change can alter a repository's rules, always after an answered decision.
- **Agent guidance:** changed text, so an agent trial runs under [Decision 041](../../../../docs/decisions/041-change-scoped-agent-trials.md).
