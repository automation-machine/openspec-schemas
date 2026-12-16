# Spec Delta

## ADDED Requirements

### Requirement: Guide agents to record product decisions
Every artifact step, the apply step and the installed closure reference SHALL tell the agent which decisions to record and which not, the status for each source, to review the conversation since the last record at each step, and to name each record in the handoff.

#### Scenario: Every step carries the decision guidance [DCAP-001]
Test-type: Unit
- **WHEN** an agent reads the instruction of any artifact step or the apply step of Delivery, Discovery or Combined, or the installed `closure.md`
- **THEN** it names the significance test, the statuses accepted, proposed and inferred with their sources, the conversation review and the handoff line, and it excludes choices that are cheap to undo and process steps

### Requirement: Record an answered question as accepted
The guidance SHALL record a decision the user makes in answer to the agent's question as accepted with the user's words, and the design step SHALL link to decision records instead of holding product decisions alone.

#### Scenario: The user answers the agent's question [DCAP-002]
Test-type: Unit
- **WHEN** an agent reads the decision guidance and the design step's instruction
- **THEN** an answer to the agent's question is recorded as accepted with the user's words, and the design step links to the records

### Requirement: Mark inferred decisions
The decision record template SHALL accept the status `inferred` and SHALL say that an inferred decision names its evidence and becomes accepted when the user confirms it.

#### Scenario: The template explains inferred records [DCAP-003]
Test-type: Unit
- **WHEN** an agent writes a decision record from the installed template
- **THEN** the template lists proposed, accepted and inferred, and says what inferred needs and how it becomes accepted

### Requirement: Report quirks
The guidance SHALL record a quirk as a learning note when learning notes are on, and SHALL tell the user about the quirk and offer to turn them on when the project turned them off.

#### Scenario: A quirk with learning notes off [DCAP-004]
Test-type: Unit
- **WHEN** an agent reads the decision guidance
- **THEN** it records a quirk as a learning note, and with learning notes off it tells the user and offers `learnings.enabled: true`, and a workaround the product relies on is also a decision
