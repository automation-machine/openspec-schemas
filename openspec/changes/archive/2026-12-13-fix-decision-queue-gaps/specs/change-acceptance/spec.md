# Spec Delta

## MODIFIED Requirements

### Requirement: Let the archive after acceptance pass

The archive the agent makes after `accept` SHALL not need a new acceptance. The check SHALL find the accepted `tree` at a commit between the accepted `base` and the candidate, and pass when later commits change only `openspec/changes/`, `openspec/specs/` and `.cliewen-openspec/decisions/`. The accepted `base` SHALL be the check base or in its history.

#### Scenario: The archive after acceptance passes [ACPT-021]
Test-type: Integration
- **WHEN** an accepted commit and the archive commit made after it are pushed together, or the archive commit is pushed after the accepted commit already reached the integration branch
- **THEN** the check exits 0 and reports the change as accepted and archived

#### Scenario: An archive commit with other changes fails [ACPT-022]
Test-type: Integration
- **WHEN** the commit after the accepted one also changes a file outside the change's directories, `openspec/specs/` and the decisions directory
- **THEN** the check exits 1 and reports that the content changed after acceptance

#### Scenario: Two accepted changes archived in separate pushes [ACPT-025]
Test-type: Integration
- **WHEN** two changes accepted in the same state are archived one per push
- **THEN** the check passes both pushes, and an archive push that also changes a file outside `openspec/` still fails

## ADDED Requirements

### Requirement: Refuse acceptance without new work
`decision request --point accept-change` SHALL refuse a candidate that is the same commit as the base, and the message SHALL say to commit the work on a branch.

#### Scenario: A request made on the integration branch's tip [ACPT-023]
Test-type: Integration
- **WHEN** acceptance is requested while HEAD is the tip of the integration branch
- **THEN** the request is refused with a message naming the branch, no file is written, and a request from a branch with new commits succeeds

### Requirement: Guide agents to finish outside edits before acceptance
The installed acceptance guidance SHALL tell agents to make edits outside the change before requesting acceptance, or as direct work after integration.

#### Scenario: A plan entry is needed after a change [ACPT-024]
Test-type: Unit
- **WHEN** an agent reads the installed acceptance guidance
- **THEN** it says that only the change's own files may change after acceptance, and that other edits come before the request or as direct work after integration
