# The change flow

A change is work that has its own directory under `openspec/changes/`, with a proposal, specs and tasks. It goes through two judge steps: the plan is approved before implementation, and the result is accepted before it reaches the integration branch, `main` by default. Between and after those steps, the agent works without asking.

A small fix committed without a change directory is direct work. It does not go through this flow.

## The flow

```mermaid
flowchart TD
    subgraph PROPOSE["OpenSpec: propose"]
        P1[proposal.md] --> P2["Combined only: investigation.md, decision.md"]
        P2 --> P3["specs/ and tasks.md<br/>Delivery also design.md"]
    end
    P3 --> J1{"Judge: approve the plan<br/>approve-proposal<br/>decisionPoints.approve-proposal.policy"}
    J1 -- request-changes --> P1
    J1 -- reject --> X[Change closed]
    J1 -- approve --> AP
    subgraph APPLY["OpenSpec: apply"]
        AP[Agent implements the tasks with their tests]
    end
    AP --> VE
    subgraph VERIFY["OpenSpec: verify"]
        VE[Agent verifies against the specs]
    end
    VE --> EV[Automa: evidence and closure review]
    EV --> J2{"Judge: accept the result<br/>accept-change<br/>decisionPoints.accept-change.policy"}
    J2 -- request-changes --> AP
    J2 -- reject --> X
    J2 -- accept --> AR
    subgraph ARCHIVE["OpenSpec: archive"]
        AR["Sync specs to openspec/specs/<br/>and archive the change"]
    end
    AR --> G["Automa: push or pull request<br/>acceptance.integration"]
    G --> CL["Automa: clean up worktree and branches<br/>automa cleanup<br/>cleanup.enabled"]
    G --> C{"Automa CI: decision-check"}
    C -- acceptance found --> OK[Run passes]
    C -- acceptance missing --> F["Run fails, or the host rejects the push<br/>when a host rule requires the check"]

    classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f;
    classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16;
    classDef judge fill:#fde68a,stroke:#b45309,color:#3b1d00;
    class P1,P2,P3,AP,VE,AR openspec;
    class EV,G,CL,C,OK,F,X automa;
    class J1,J2 judge;
    style PROPOSE fill:#eff6ff,stroke:#1d4ed8
    style APPLY fill:#eff6ff,stroke:#1d4ed8
    style VERIFY fill:#eff6ff,stroke:#1d4ed8
    style ARCHIVE fill:#eff6ff,stroke:#1d4ed8
```

| Color | Meaning |
|---|---|
| Blue, in boxes labeled "OpenSpec" | An OpenSpec phase. OpenSpec fixes what happens here; Automa supplies the schemas and guidance it runs. |
| Green, labeled "Automa" | A step Automa adds: evidence and review, integration, and the CI check. |
| Yellow diamond | A judge step. It names its decision point and the setting in `.automa/config.yaml` that controls it. |

Both judge settings accept only `ask` today: the judge is always asked. Whether OpenSpec writes the planning files one at a time (`continue`) or all at once (`ff`) is chosen in OpenSpec, with `openspec config profile` and the command you run; plan approval comes after the last one either way. The flow follows Decision 042 in the project repository, `docs/decisions/042-flows-follow-the-openspec-lifecycle.md`.

## Who the judge is

The judge is whoever has the authority to answer. Usually that is a person. In a software factory it can be an agent acting as judge. Each answer is recorded in `.automa/decisions/` with who answered and how: `terminal` when the judge runs the command, `agent` when an agent records what a person said, or `factory` when an automated system answers under its own authority. See [Decision requests](decisions.md).

## The two judge steps

**Approve the plan.** At the end of the propose phase, when every planning file for the change's schema is written and `openspec validate` passes, the agent writes an `approve-proposal` request and stops. The request offers exactly `approve`, `request-changes` and `reject`. `request-changes` sends the plan back to the agent, which changes it and asks again. `approve` is the only answer the agent's guidance counts as approval to start implementing.

**Accept the result.** After verification, when the tasks are done and verified, evidence is collected and the closure review is finished, the agent writes an `accept-change` request and stops. The request is bound to the exact content of the result and to the tip of `main` it was built on. `request-changes` sends the work back; the agent makes the changes and asks again, as often as needed. `accept` lets the agent finish without further questions.

If the plan files change after approval, or the result changes after acceptance, the answer no longer applies and the agent asks again.

## What the agent does without asking

After `accept`, the agent:

1. runs the OpenSpec archive phase, which updates `openspec/specs/` from the change's specs and moves the change to `openspec/changes/archive/`;
2. integrates it as `acceptance.integration` says: `push` (the default) pushes to `main`, and `pull-request` opens a pull request;
3. after the push, or once the pull request is merged, switches to `main` and runs [`automa cleanup BRANCH`](cli.md#cleanup), which removes the change's worktree and its local and remote branch when they are finished.

Archiving happens only after acceptance. Releases are not part of this flow and still need their own request.

## What CI checks

The `decision-check` job runs `automa decision check` on every pull request and push. It looks for an accepted `accept-change` for every approved change the integration touches, bound to the same content and base. Changes that are not yet approved, such as a new proposal, pass without one, and so does direct work. The archive commit made after acceptance also passes, because it only moves the accepted change into the archive and updates `openspec/specs/`.

Add the job to your project's workflow. This GitHub Actions example assumes `automa` is a dev dependency and `main` is the integration branch:

```yaml
on:
  push:
    branches: ['**']
  pull_request:
jobs:
  decision-check:
    runs-on: ubuntu-latest
    env:
      EVENT_NAME: ${{ github.event_name }}
      REF_NAME: ${{ github.ref_name }}
      PR_BASE: ${{ github.event.pull_request.base.sha }}
      PUSH_BEFORE: ${{ github.event.before }}
    steps:
      - uses: actions/checkout@v7.0.1
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v7.1.0
        with:
          node-version: 24
      - run: npm ci
      - shell: bash
        run: |
          if [ "$EVENT_NAME" = pull_request ]; then base="$PR_BASE"
          elif [ "$REF_NAME" = main ]; then base="$PUSH_BEFORE"
          else base=origin/main; fi
          if [ -z "$base" ] || [ "$base" = 0000000000000000000000000000000000000000 ]; then base=origin/main; fi
          npx --no-install automa decision check --base "$base"
```

The check needs the full history (`fetch-depth: 0`) to compare commits. A pull request is checked against its base commit, a push to `main` against the previous tip, and a push to another branch against `main`. Event values go through environment variables, so they never become part of the script.

CI must not run an older Automa than the one used to request acceptance. An older version does not know the files a newer one writes, so it can fail a change that is accepted. Only the version of Automa matters, not the version of your AI agent, such as Claude Code or Codex: the agent runs the `automa` command, and that command does the comparison.

The simplest way is to have Automa as a dev dependency. Its version is then in `package.json` and the lock file, and `npx --no-install automa` runs that version in CI and on your machine. Your AI agent must run it the same way: plain `automa` can start a globally installed copy with another version. When you update Automa, commit the changed dependency together with the files that `automa update` changes. If Automa is installed separately, for example globally on your machine, you have to keep that installation and CI in step yourself.

When a change lacks acceptance and the check runs an older Automa than the one that last updated the project, the message names both versions. If the check is so old that it does not know a field or a setting, it stops with an error about that instead.

What a failed check stops depends on the host:

| Host setting | Result of a push without acceptance |
|---|---|
| A rule requires the `decision-check` job | The host rejects the push |
| No such rule | The push lands, and the run on `main` fails |

On GitHub, the rule is a ruleset on `main` that requires the `decision-check` status check. To add it:

1. Open the repository's **Settings**, then **Rules** and **Rulesets**, and choose **New ruleset**, then **New branch ruleset**.
2. Name it, and set **Enforcement status** to **Active**.
3. Under **Target branches**, add the default branch.
4. Turn on **Require status checks to pass** and add `decision-check`.
5. Leave the bypass list empty. Anyone on it can push past the rule.

Rulesets need GitHub Pro for private repositories owned by a personal account. With the rule in place, every commit, including direct work, must pass the check on another branch before it can be pushed to `main`: push the branch, wait for the check, then push the same commit to `main`.

## Changing the flow

The two judge steps and their order are fixed. A configurable flow, for projects that prefer a different one, is not supported and would need a new project decision.
