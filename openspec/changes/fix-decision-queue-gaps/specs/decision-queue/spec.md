# Spec Delta

## ADDED Requirements

### Requirement: Mark outdated requests
An unanswered decision whose bound content changed since the request SHALL be reported as `outdated` by list and show, with the changed paths named.

#### Scenario: A pending request's files change [DESQ-021]
Test-type: Integration
- **WHEN** a bound file changes before a pending request is answered
- **THEN** list and show report it as `outdated` and name the changed path, and `decision list --pending` does not include it

### Requirement: Withdraw an unanswered request
`decision withdraw ID --reason TEXT` SHALL remove a pending or outdated request's file and SHALL refuse an answered decision.

#### Scenario: Withdrawing requests [DESQ-022]
Test-type: Integration
- **WHEN** a pending request and an answered decision are withdrawn
- **THEN** the pending request's file is removed and the answered decision is refused and kept

### Requirement: Let an accepted result cover its plan approval
An `approve-proposal` decision SHALL be reported as `answered`, not `stale`, when a decision for the same change at `accept-change` is answered `accept` and its request is unchanged.

#### Scenario: The approved plan changed before acceptance [DESQ-023]
Test-type: Integration
- **WHEN** a change's approved files changed during implementation and its result was accepted
- **THEN** list and show report the approval as `answered`, while an approval without such an acceptance is still `stale`

### Requirement: Print decisions readably
The text output SHALL list evidence and risks one item per line and SHALL print the recommendation as the option followed by the reason as its own sentence.

#### Scenario: A request with sentences [DESQ-024]
Test-type: Unit
- **WHEN** a decision's evidence items and reason are full sentences
- **THEN** the summary prints each evidence item and risk on its own line and the recommendation as "OPTION. REASON" without "because"
