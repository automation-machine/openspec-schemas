# Investigation

## Alternatives

The [proposal](proposal.md#decisions-for-the-owner) compares the alternatives for D1–D6. This file holds the observations behind them.

## Sources and observations

### This repository and its host

Read-only checks on December 11, 2026:

| Check | Observed |
|---|---|
| `gh api repos/cliewen-openspec/cliewen-openspec/branches/main/protection` | HTTP 404, "Branch not protected" |
| `gh api repos/cliewen-openspec/cliewen-openspec/rules/branches/main` | `[]`, no active rules |
| `cliewen-openspec ci inspect` | `not-configured`: `ciInspection.repository` and `requiredChecks` are unset, so the host was not asked |
| `.github/workflows/test.yml` | Runs on `push` to `main` and on `pull_request`; `actions/checkout` uses its default depth of one commit, so a push range cannot be read without `fetch-depth: 0` |
| History of `main` | `5ff1ed6..189c83e`: seven commits in two direct pushes on December 11, including the whole decision queue change, at the owner's request |

The queue from milestone 1 binds named files by SHA-256 of their normalized text ([`src/decisions.ts`](../../../src/decisions.ts)) and defines one point, `approve-proposal` ([`src/decision-settings.ts`](../../../src/decision-settings.ts)). Its decision recorded that acceptance must add the base commit and require it to be the integration tip ([milestone 1 decision](../archive/2026-12-11-add-decision-queue/decision.md)).

### GitHub rulesets

Source: GitHub's [available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets), read on December 11, 2026.

- Required status checks: "all required status checks must pass before collaborators can merge changes into the branch or tag."
- Pull requests: "You can require that all changes to the target branch be associated with a pull request."
- Merge methods: a ruleset can "require a merge type of merge, squash, or rebase."
- Bypass: "you can allow certain users to bypass the rules in the ruleset", by role, team or app.

The page does not say what happens to a direct push to a branch whose ruleset requires a status check but no pull request, nor whether administrators bypass by default. Both remain **unverified**; D2 proposes how to find out.

### The Go tool's merge boundary

All references are at commit [`de3c3c8`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad), read from the local clone.

- [PDR-021](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/decisions/PDR-021-supported-merge-commit-history.md) accepts tracked changes only through a merge commit, because "squash loses those commits and rebase-and-merge rewrites their identities". The Go tool bound acceptance to commit IDs, so it needed the commits to survive.
- [PDR-060](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/decisions/PDR-060-the-validation-workflow-reports-the-merge-boundary.md) has the validation workflow ask GitHub which rules apply and report the answer as an annotation that "never changes the job's result". It rejected failing the check because the Go repository "deliberately allows direct pushes for direct work", so every run would turn red and the check would be switched off. It reports only what the workflow's token can see and names what it could not see: classic branch protection and bypass lists need administration access.
- [`internal/ciguards`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/ciguards) and [`internal/mergehistory`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/mergehistory) contain only tests. They run the shipped workflow steps against throwaway repositories: the boundary probe's notice and warnings, the route-override scope step, and a fixture showing that merge commit, squash and rebase leave different histories from the same diverged state.
- [`internal/acceptpolicy`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/acceptpolicy) reads `mode: local|pr` and a branch with strict YAML, defaulting to local acceptance on `main`. `clue accept` read this policy from the base commit and refused a candidate whose policy differed, so a candidate could not select a weaker policy for itself.

Behavior worth keeping: read policy and point definitions from the base; require the base to be the integration tip; name what was not observed instead of reporting a pass. Behavior to change: the Go check never fails, which leaves Decision 036's acceptance without a failing signal.

## Experiments

### Tree binding across merge methods (D3)

**Method:** a throwaway Node script ran on December 11, 2026 with Git 2.56.1 on Windows, outside this repository. For each merge method it created a base, a change branch with a proposal and a code file, bound a SHA-256 over `git ls-tree -r --full-tree` of the candidate excluding `.cliewen-openspec/decisions/`, committed an answer file on the branch, and integrated into `main`. Each method ran twice: with `main` still at the base, and after `main` gained an unrelated commit.

**Observed results:**

| Method | `main` at base | Digest unchanged by the answer | `main`'s tree matches the candidate | Candidate commit reachable from `main` |
|---|---|---|---|---|
| Merge commit | yes | yes | yes | yes |
| Squash | yes | yes | yes | **no** |
| Fast-forward | yes | yes | yes | yes |
| Rebase then fast-forward | yes | yes | yes | yes |
| Merge commit | moved | yes | **no** | yes |
| Squash | moved | yes | **no** | no |
| Fast-forward | moved | not possible | not possible | not applicable |
| Rebase then fast-forward | moved | yes | **no** | no |

**Conclusion:** when the base is the tip, the tree digest identifies the accepted content after every method, and committing the answer does not change it. When `main` has moved, no method keeps the match, so the check correctly treats the acceptance as stale: merge the new tip into the branch and accept again. Squash makes the candidate commit unreachable, which matters only if acceptance binds commit IDs (D3-B).

**Limits:** one file layout, no merge conflicts, no submodules or symbolic links, and one Git version. The digest reads Git objects, so line endings in a checkout do not affect it; that was not separately tested here.

### Direct pushes under a ruleset (D2)

The owner approved the test on December 11, 2026. A first attempt created a private repository under the owner's personal account and stopped when GitHub refused the ruleset: "Upgrade to GitHub Pro or make this repository public to enable this feature" (HTTP 403). On that plan, rulesets are unavailable for private personal repositories, so an adopter in that situation can only detect. `cliewen-openspec` is public, so the test ran in a public repository instead.

**Method:** a shell script ran on December 11, 2026 with `gh` as the owner, who is the repository administrator. It created a public repository containing only dummy files and pushed a base commit. It then added a ruleset on the default branch with a single rule: the status check `probe` must pass. The ruleset had no pull request rule and an empty bypass list. Statuses were set through the commit status API, not by a workflow. The repository was deleted after the run.

**Observed results:**

| Step | Push | Result | GitHub's message |
|---|---|---|---|
| 1 | A new commit with no status, directly to `main` | Rejected | "Required status check "probe" is expected." |
| 2 | The same commit to a side branch, then `probe` set to success, then directly to `main` | Accepted | Fast-forward |
| 3 | A commit whose `probe` status was failure, directly to `main` | Rejected | "Required status check "probe" is failing." |
| 4 | A commit never pushed elsewhere, so no status could be set | Rejected | "Required status check "probe" is expected." |
| 5 | A new commit with no status, after adding the repository admin role to the bypass list | Accepted | "Bypassed rule violations for refs/heads/main" |

**Conclusion:** a ruleset that requires a status check stops direct pushes without requiring pull requests, and it applies to the administrator unless the bypass list names them. A direct push is accepted only for a commit that already has a passing status, which it can only get on another branch first. A solo maintainer can keep pushing directly: push the branch, let the check pass, then push the same commit to `main`. Two consequences follow. A merge commit made locally is a new commit without a status, so it must also go to a branch first. And anyone on the bypass list can still push past the rule; GitHub shows the bypass in the push output, and the push-range check on `main` still reports it.

**Limits:** statuses came from the commit status API. A GitHub Actions job produces a check run, which required checks are documented to accept, but that was not tested here. One rule, one administrator, a public repository, and no organization-level rulesets were tested.

## Uncertainty and recommendation

The owner chose option A for D1–D6 on December 11, 2026. The D2 test answered the question that could have changed D1: GitHub can stop a direct push without requiring pull requests, so prevention is possible here once a ruleset requires the check. Whether to add that ruleset to this repository is a separate setting the owner decides. Until then, this repository gets detection only.
