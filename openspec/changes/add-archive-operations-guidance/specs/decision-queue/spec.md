# Spec Delta

## ADDED Requirements

### Requirement: Check plan approval before implementation
The apply instruction of Delivery and Combined SHALL tell the agent to run `cliewen-openspec decision list --json` before implementing and, when the change has no `approve-proposal` decision answered `approve`, to ask for approval with the existing steps and stop.

#### Scenario: The apply instruction checks approval [DESQ-025]
Test-type: Unit
- **WHEN** an agent reads the apply instruction of Delivery or Combined
- **THEN** it names the decision list, the `approve` answer and stopping before implementation

### Requirement: Say when approval comes
The proposal step's instruction SHALL say that plan approval is asked after `tasks.md` and is not needed to write the proposal.

#### Scenario: The proposal step names the approval point [DESQ-026]
Test-type: Unit
- **WHEN** an agent reads the proposal instruction of Delivery or Combined
- **THEN** it says that approval comes after `tasks.md`
