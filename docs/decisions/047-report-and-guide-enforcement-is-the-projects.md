---
type: decision
category: product
status: accepted
---
# Follow OpenSpec: report and guide, and leave enforcement to the project

## Context

OpenSpec informs and asks. `openspec validate` exits 1 on an invalid change but runs only when someone calls it, archive asks before it continues, and lifecycle actions are instructions to an agent, not enforced checks. It ships no CI and no Git hooks. Cliewen's acceptance check has the same shape: `decision check` exits 1 when an integration lacks an accepted result. [Decision 036: Present every decision point as an explicit decision request](036-explicit-decision-requests.md) already leaves what a failed check stops to the host. [The lifecycle investigation](../../openspec/changes/archive/2026-12-14-hook-into-openspec-lifecycle/investigation.md) showed that guidance inside OpenSpec's own flow, not a rule outside it, is what stops an agent at the judge steps.

An earlier plan treated a required CI check as part of the design and listed host adapters for GitLab and Bitbucket. That would tie Cliewen to the hosts it adapts and would stop a person who calls `git push`.

## Decision

- **Cliewen builds on OpenSpec's model.** It guides agents inside OpenSpec's own flow, through the schemas, the apply instruction and `operations.archive`, and it reports problems with exit codes. Cliewen never blocks a `git push` itself: it installs no Git hook and changes no host rule.
- **No host is required.** The decision queue, acceptance and `decision check` use only Git. `ciInspection` is an optional convenience that reads GitHub.com checks and supports no other host.
- **Cliewen ships no CI.** A project may run `decision check` in its own CI, a Git hook or a merge check. The documentation explains the command, its arguments and exit codes, and shows one worked example, so a project on any host can wire it in.
- **Enforcement is the project's choice.** A project that wants a failed check to stop an integration sets a rule on its host. This repository sets none: `decision check` runs in its CI and reports, and agents run it before each push and read its exit code.

## Consequences

- A failed check on `main` is seen after the push, unless the project chose a host rule.
- The enforcement agreement ([`add-enforcement-agreement`](../../openspec/changes/archive/2026-12-14-add-enforcement-agreement/proposal.md)) and host adapters for GitLab and Bitbucket are no longer planned. Reconsider them if a project asks.
- The change flow guide describes a host rule as an option, and a new guide explains how to run the check in any CI.
- Agent guidance says to run `decision check` as its own command and read its exit code, because a pipe that hides the exit code let a failing check be pushed.
