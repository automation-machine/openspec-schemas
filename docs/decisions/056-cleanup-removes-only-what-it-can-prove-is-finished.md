---
type: decision
category: product
status: accepted
---
# Cleanup removes only what it can prove is finished

<!-- Proposed by the agent while implementing the change clean-up-after-closure. The owner accepted it on December 18, 2026, answering "ja" to the question whether to accept the change and this record. -->

## Context

Milestone 12 of [the change engine plan](../plans/change-engine.md) asks for cleanup after a change is archived and integrated: the change's worktree and its local and remote branch go. The approved design deleted the remote branch only when it was at exactly the local tip, and reported a worktree folder that Windows could not delete as kept. Three agent trials and an independent review of the change `clean-up-after-closure` showed that both rules were wrong in practice. See [the trial report](../testing/cleanup-agent-001.md).

The agent made these choices after the plan was approved. [Decision 050: Record product decisions as decision records](050-record-product-decisions.md) asks for a record instead of an edit to the approved plan.

## Considered options

- Keep the approved rules. A remote branch that is only behind the merged tip then stays, and so does every branch whose worktree folder Windows holds. In the first trial the command kept everything.
- Delete the remote branch whenever the local branch is merged. That can delete commits that a teammate pushed to the branch after the merge.
- Prove each item separately and remove what is proven (chosen).

## Decision

`automa cleanup` removes each item only when it can prove that nothing is lost, and it reports every item it kept.

- A remote branch is deleted when every commit on it is part of the remote integration branch, and only while it is still at the commit that was checked. A remote branch with a commit that the integration branch lacks stays. A remote branch that is only behind the merged tip goes, because the integration branch already holds its commits.
- The remote branch is found by its exact ref, so a branch with a similar name is never checked or deleted in its place.
- A pull request counts as merged only when it was merged into the integration branch with the branch's tip.
- When a process holds the worktree folder, which happens on Windows when the agent runs inside it, Git still removes the worktree's files and registration. The command then removes the branches too and lists the worktree as removed, with a note about the folder that remains.
- Files that Git ignores, such as `node_modules`, are not counted as work and go with the worktree.

Usage errors exit 2, like every other Automa command. That follows the existing convention and is not a separate decision.

## Consequences

- Cleanup finishes in the situations the trials produced: a branch pushed before its acceptance and archive commits, and an agent that runs in the worktree it removes.
- Someone else's unmerged commits on a remote branch are never deleted by cleanup.
- The command removes a few more things than the approved design, which is why the owner is asked to accept this record.

## Related records

- [Decision 052: Make every part of Cliewen configurable](052-everything-is-configurable.md), which gives cleanup its setting.
- [Decision 053: Make every feature look the same in every agent](053-features-look-the-same-in-every-agent.md), which makes the command print the report.
- [Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](047-report-and-guide-enforcement-is-the-projects.md), which is why a kept item does not fail the command.

## Amendment: when cleanup runs (December 20, 2026)

<!-- Proposed by the agent from the investigation establish-the-change-flows, from choices an Automa maintainer made on December 20, 2026 while the flows were reviewed. An Automa maintainer accepts or changes it. -->

`automa cleanup` runs right after a push, and again when the next change is created, through Automa's action at OpenSpec's `change.create.before` hook; that catches a pull request merged in the meantime. For that it needs to find every finished branch, where today it cleans up the one named or the current one. Cleanup is not a step of closure, because a pull request may wait for its merge after closure has ended. Automa installs no Git hook for it: a hook lives in each clone and is not shared through the repository, so it could not reach every user.
