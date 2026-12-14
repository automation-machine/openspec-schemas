# Investigation

## Alternatives

The [proposal](proposal.md#decisions-for-the-owner) compares the alternatives. This file holds the observations behind them.

## Sources and observations

### What Cliewen can read from GitHub

Read on December 11, 2026 as the repository administrator:

| Call | Observed |
|---|---|
| `gh api repos/cliewen-openspec/cliewen-openspec --jq .permissions` | `{"admin":true,"maintain":true,"pull":true,"push":true,"triage":true}`: the caller's own rights, so Cliewen can tell whether the user can change rules |
| `gh api repos/cliewen-openspec/cliewen-openspec/branches/main` | `protected: false`; classic protection off, no required checks |
| `gh api repos/cliewen-openspec/cliewen-openspec/rules/branches/main` | `[]`, no active ruleset rules |

**Unverified,** to check before the agreement is designed, with a token that lacks administration rights: whether `rules/branches/<branch>` and the branch's `protection` summary are readable, and which parts are hidden. [PDR-060](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/decisions/PDR-060-the-validation-workflow-reports-the-merge-boundary.md) found that classic protection details and bypass lists need administration access. Until verified, the design assumes Cliewen treats anything it cannot read as unknown and says so.

Rules that matter to the agreement, besides the required `decision-check` job: required pull requests (direct pushes stop working), required linear history (merge commits are refused; squash and rebase still keep the tree binding from `add-candidate-bound-acceptance`), restricted merge methods, required signatures, and the bypass list. A change to any of them can break the workflow the user agreed to, so the agreement records them all.

## Uncertainty and recommendation

The riskiest assumption in the proposal is untested. Test it before designing the agreement in detail.
