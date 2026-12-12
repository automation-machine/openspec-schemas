---
type: decision
status: accepted
outcome: delivery
---
# Outcome and chosen approach

## Recommendation and reasoning

Deliver candidate-bound acceptance with option A for D1–D3 and D5–D6 and option D for D4 in the [proposal](proposal.md#decisions-for-the-owner). The owner chose these options on December 11, 2026 and approved the D2 test. The [test](investigation.md#direct-pushes-under-a-ruleset-d2) showed that a GitHub ruleset requiring a status check rejects a direct push of an unchecked commit, even from the administrator. A solo maintainer can therefore keep pushing directly and still be stopped, once the repository requires the check. The [merge-method experiment](investigation.md#tree-binding-across-merge-methods-d3) supports binding to a tree digest.

## Approach and alternatives

| Choice | Selected |
|---|---|
| D1 Promise | Prevent where the host requires the check; detect everywhere else. Output and docs say which. |
| D2 Test | Done; see the investigation. |
| D3 Binding | SHA-256 over the candidate commit's tree, read from Git objects and excluding `.cliewen-openspec/decisions/`, plus the base commit. |
| D4 Scope | An integration needs acceptance when it touches a change that has an answered approval or is archived. The judge is asked once per verified result. |
| Flow | The change flow follows the OpenSpec lifecycle under the proposed [Decision 042: Let the OpenSpec lifecycle govern every flow](../../../../docs/decisions/042-flows-follow-the-openspec-lifecycle.md): plan approval at the end of propose, acceptance after verification, archive only after acceptance. The flow page is written first. |
| D5 Commands | An `accept-change` point in the queue and `decision check`. Git or the host performs the merge. |
| D6 CI | A documented workflow step, used in this repository's `test.yml`. |

Agreed behavior:

- **The flow.** [`docs/guide/change-flow.md`](../../../../docs/guide/change-flow.md) is the reference and is finished before any code. The judge is whoever has authority to answer: usually a person, in a software factory possibly an agent. OpenSpec phases, Cliewen steps and judge steps are drawn in distinct styles.
- **Plan approval at the end of propose.** Both schemas ask for `approve-proposal` once every planning artifact exists, after `tasks.md`. In Combined this moves the request from the decision artifact to the tasks artifact. Both schemas allocate acceptance criteria IDs when specs are written; the Combined-only rule that held them back is removed. The `status:` line in `decision.md` is ignored when the approval's binding is checked, because the queue's answer is the approval. The owner chose this variant during implementation as the simplest.

- **Requesting acceptance.** `decision request --point accept-change --subject <change> --from FILE|-` requires a clean working tree. It binds the committed `HEAD` as candidate and the tip of the integration branch as base. The base must be an ancestor of the candidate. The subject records `base`, `candidate` (for information) and `tree`. The options are `accept`, `request-changes` and `reject`.
- **The integration branch** is set by `acceptance.branch` in `.cliewen-openspec/config.yaml`, default `main`. `acceptance.integration` is `push` (default) or `pull-request` and says how accepted work reaches it. The policy is `decisionPoints.accept-change.policy`, default `ask`; `auto` is refused, as for every current point.
- **`decision check`** decides whether one integration may happen. Its candidate is `--candidate REV` (default `HEAD`) and its base is `--base REV` (default the integration branch's local tip). It reads policy and point definitions from the base commit and decision files from the candidate commit, both from Git objects, so neither a working-tree edit nor the candidate can weaken them. A change needs acceptance when its files differ between base and candidate and, in the candidate, it has an `approve-proposal` decision answered `approve` or it is archived. Proposals, investigations and drafts before approval land without acceptance. For each change that needs acceptance, it requires an answered `accept-change` decision for that change with option `accept`, the same base, and a tree digest equal to the candidate's. It exits 0 when every tracked change is accepted or none is touched, and 1 otherwise, naming each change and the reason: no request, not answered, answered with another option, base moved, or content changed. `--json` gives the same result with a format version.
- **Archive after acceptance.** The agent archives only after `accept`. The archive commit passes the check without a new acceptance when the accepted tree is the base's or a commit's in the checked range, and the archive commit changes only the change's own directories, `openspec/specs/` and the decisions directory. An archive commit that changes anything else fails as changed content.
- **One integration per push.** In CI on a push to the integration branch, the base is the previous tip (`github.event.before`) and the candidate is the new tip. Two tracked changes integrated in separate merges within one push fail, because the second acceptance names a base that was not the previous tip; push them one at a time. A rewritten history, where the previous tip is not an ancestor, fails with a message saying the range cannot be assessed.
- **This repository's workflow** gains a `decision-check` job with full history, run on pull requests, on pushes to `main` and on pushes to other branches. On a side branch, the base is `origin/main`, so a commit can pass there before it is pushed to `main`, which a ruleset requires. Event values reach the script through environment variables, not expression interpolation.
- **Agent guidance.** The agent asks for acceptance once, when the result is verified: tasks done, evidence collected and review finished. It writes an `accept-change` request, shows it and stops. It records the judge's answer, with a person's own words when it relays them, and commits the decision file. On `request-changes` it makes the changes and asks again, in a loop. On `accept` it archives the change and integrates by `acceptance.integration`, pushing or opening a pull request, without asking again; an `accept` answer is the request to archive and integrate. It runs `decision check` before integrating and never pushes tracked work to the integration branch while the check fails. Releases still need their own request.
- **Docs.** The flow page marks both judge steps with their settings. It explains the two outcomes: with a ruleset that requires the `decision-check` job, a push without acceptance is rejected; without one, the push lands and the run on `main` turns red. It gives the ruleset steps and notes that private personal repositories need GitHub Pro for rulesets.

Code that reads change directories and archive names stays in the OpenSpec adapter from milestone 1 ([Decision 037](../../../../docs/decisions/037-openspec-owns-format-engine-owns-decisions.md)).

## Risks and verification

- **Bypass.** Anyone on a ruleset's bypass list can still push past it. GitHub prints the bypass, and the push run on `main` turns red. The guide recommends an empty bypass list.
- **Branch round trip.** With a ruleset, every push to `main`, direct work included, must be a commit that already passed on another branch. That is GitHub's behavior, observed in the test, and the guide states it.
- **Check runs.** The test used commit statuses. Whether an Actions job's check run satisfies the rule the same way is documented by GitHub but not tested here; the first run in this repository verifies it.
- **Spec sync after acceptance.** The archive commit may change `openspec/specs/` without a new acceptance. The check limits which paths may change, not what the synced specs say; OpenSpec's archive produces that content from the accepted delta specs.
- **Code-only tracked work.** A tracked change that edits only code, without touching its change directory, is not detected until milestone 3 adds routes.
- **Verification.** Deterministic tests in disposable Git repositories cover request binding, each refusal reason, merge commit, squash and fast-forward integrations, a moved base, a rewritten range, untracked direct work, and policy read from the base. The changed agent guidance needs an agent trial under [Decision 041](../../../../docs/decisions/041-change-scoped-agent-trials.md); the owner decides when it runs.

## Approval and remaining uncertainty

The owner chose D1–D6 option A and approved the D2 test in conversation on December 11, 2026. The owner then moved the enforcement agreement (D7) to its own change and approved this proposal, recorded in the decision queue as `add-candidate-bound-acceptance-approve-proposal`. While specs were written, the owner changed D4 to option D, described the loop model and the integration setting, asked for the flow page first with judge steps and OpenSpec phases marked, for archive only after acceptance, and for Decision 042 to supersede Decision 038. The revised proposal, decision, specs and tasks, the flow page draft and Decision 042 are submitted for approval as one request.

Approval authorizes implementing the tasks and accepts Decision 042. It does not authorize adding a ruleset to this repository or releasing. Archive and push follow the judge's `accept` of the result, as the flow describes.

## Durable record and follow-up

- New capability `change-acceptance`. `decision-queue` is modified: a second point, a tree-and-base subject, and plan approval at the end of propose.
- Decision 042 accepted; Decision 038 marked superseded with links both ways.
- Comparing the wanted protection with the host's rules, noticing when those rules change, and changing them after a decision continue in [`add-enforcement-agreement`](../../add-enforcement-agreement/proposal.md).
- [Decision 037](../../../../docs/decisions/037-openspec-owns-format-engine-owns-decisions.md) gets a short amendment saying that the check prevents integration where the host requires it, and otherwise detects it.
- Whether this repository adds the ruleset is a separate decision for the owner after delivery.
