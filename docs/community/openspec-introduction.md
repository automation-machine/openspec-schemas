---
type: draft
---
# Introduce Automa for OpenSpec

The owner approved the introduction text on November 16, 2026. Submission is deferred until the owner explicitly says the project is ready to contact OpenSpec. No issue, PR, or message has been sent. The text below describes published 0.2.0 and the organization guide; refresh its facts and upstream instructions before any future submission.

## Submission route

Checked November 16: the [community schema catalog](https://github.com/Fission-AI/OpenSpec/blob/main/docs/customization.md#community-schemas) requests an issue with a repository link and a one-line description. The [contribution guide](https://github.com/Fission-AI/OpenSpec/blob/main/CONTRIBUTING.md) starts contributions with issues, reserves PRs for maintainers/invited contributors, and asks authors to personally review agent-drafted issues. Use the [issue-form chooser](https://github.com/Fission-AI/OpenSpec/issues/new/choose) and select documentation. Recheck the instructions if submission is delayed.

The [schema-sharing guide](https://github.com/Fission-AI/OpenSpec/blob/main/docs-lab/customize/schemas.md#sharing-schemas) still describes copying community schemas and a registry under development. A catalog request does not imply registry availability or endorsement.

## Draft issue

Title: Community schema catalog: Automa for OpenSpec

I've released [Automa for OpenSpec 0.2.0](https://github.com/automation-machine/openspec-schemas), an independent schema collection built on [OpenSpec](https://openspec.dev/). Its approach is spec-driven development with evidence-first verification: define expected behavior and useful evidence, work in small steps, and maintain tests and explanations as requirements change.

| Schema | Purpose |
|---|---|
| `automa-delivery` | Specify, implement, and verify an understood change |
| `automa-discovery` | Investigate uncertainty and recommend delivery, further investigation, or no change |
| `automa-all` | Investigate and continue to an agreed delivery in one change, or close without implementation |

A companion CLI installs project-local schemas, allocates acceptance IDs, and checks test outcomes, scenario linkage, and Git revision freshness. Configurable guidance covers test quality and maintenance, documentation, decisions, optional learnings, and writing skills. Version 0.2.0 adds work scoping, user-selected prototypes, product context, closure guidance, and automation before manual requests. OpenSpec retains synchronization and archive; projects retain Git and approval policy. Semantic quality and genuine approval still need review.

- [Guide and philosophy](https://automation-machine.dev/guide/)
- [Worked example](https://automation-machine.dev/guide/getting-started.html)
- [npm 0.2.0](https://www.npmjs.com/package/automa/v/0.2.0)

Release integration checks cover OpenSpec 1.15.0 and 1.17.0 on Windows/Linux with Node 22/24. The minimum Node 20.19/OpenSpec 1.15 lifecycle path is checked separately. These checks do not establish reliable autonomous behavior across all agents.

Would this fit the community schema catalog? Would you prefer one entry for the collection or one per schema? The repository documents CLI installation; I'd welcome guidance if you prefer another community distribution format.

## Candidate catalog description

Automa for OpenSpec: delivery, discovery, and combined schemas with durable decisions, maintained documentation, acceptance IDs, and configurable evidence-first verification.

## Local readiness

The [0.2.0 release record](../releases/0.2.0-release.md) identifies the published artifact and checks. Its [accepted support limits](../releases/0.2.0-acceptance.md) preserve failed/incomplete agent observations. Outreach still requires explicit owner instruction; this draft review authorizes no external submission or new agent trial.
