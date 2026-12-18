# closure-cleanup Specification

## Purpose

Remove a finished change's worktree and its local and remote branch after integration, keep anything that is not provably finished, and report what happened the same way in every agent.

## Requirements

### Requirement: Remove finished work
`automa cleanup` SHALL remove a change's worktree and its local and remote branch when the branch is merged into the integration branch and the worktree has no uncommitted or untracked files. It SHALL treat a branch as merged when its tip is an ancestor of the remote integration branch, or when GitHub reports that the branch's pull request was merged with that tip.

#### Scenario: A merged change is removed [CLEAN-001]
Test-type: Integration
- **WHEN** a change's branch was pushed to the integration branch and its worktree is clean
- **THEN** the command removes the worktree, the local branch and the remote branch and reports each as removed
- **AND** a remote branch that the host already deleted is reported as already gone while the rest is removed

#### Scenario: A squash-merged pull request counts as merged [CLEAN-002]
Test-type: Integration
- **WHEN** the branch tip is not in the integration history but GitHub reports its pull request merged with exactly that tip
- **THEN** the command removes the worktree and branches
- **AND** when GitHub reports no merged pull request for that tip, or cannot be reached, the branch stays and the report names the check that could not confirm it

### Requirement: Keep work that is not finished
The command SHALL remove nothing for a branch that is not merged or whose worktree has uncommitted or untracked files, and SHALL report what is in the way. It SHALL NOT remove the integration branch or the checkout it runs in.

#### Scenario: Unfinished work stays [CLEAN-003]
Test-type: Integration
- **WHEN** the branch is not merged, or its worktree holds an untracked or modified file
- **THEN** nothing is removed for that branch and the report says "not merged into main" or names the files
- **AND** a clean worktree beside it is still removed when its own branch is merged

#### Scenario: The integration branch and the current checkout stay [CLEAN-004]
Test-type: Integration
- **WHEN** the branch is the integration branch, or the command runs inside the worktree it would remove
- **THEN** it removes nothing, and for the current checkout the report tells the agent to run the command from the main checkout

### Requirement: One report in every agent
The command SHALL print a text report and, with `--json`, a machine-readable report, each listing what was removed and what was kept with a reason, and SHALL exit 0 for kept work. `--dry-run` SHALL report what it would remove and remove nothing.

#### Scenario: The report lists removed and kept work [CLEAN-005]
Test-type: Integration
- **WHEN** the command runs on one merged and one unmerged branch with `--json`, and again with `--dry-run`
- **THEN** the JSON has `removed` and `kept` entries with a reason for each, and the exit code is 0
- **AND** the dry run changes no worktree or branch

### Requirement: Turn cleanup off
`cleanup.enabled` in `.automa/config.yaml` SHALL default to true. When it is false, the command SHALL remove nothing and say that cleanup is off. An invalid value SHALL be rejected.

#### Scenario: The setting controls cleanup [CLEAN-006]
Test-type: Integration
- **WHEN** `cleanup.enabled` is absent, true, false or not a boolean
- **THEN** absent and true remove finished work, false removes nothing and reports that cleanup is off, and a non-boolean value is rejected with a message naming the setting

### Requirement: Closure runs cleanup after integration
The installed closure reference and acceptance guidance SHALL tell the agent to run `automa cleanup` after the push or after the pull request is merged, and to show its output unchanged.

#### Scenario: Guidance runs cleanup after integration [CLEAN-007]
Test-type: Unit
- **WHEN** an agent reads the installed closure reference and acceptance guidance
- **THEN** both name `automa cleanup` after integration and tell the agent to show its output unchanged
- **AND** a reference without that step is reported as missing it
