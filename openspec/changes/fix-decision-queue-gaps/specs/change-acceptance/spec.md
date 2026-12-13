# Spec Delta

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
