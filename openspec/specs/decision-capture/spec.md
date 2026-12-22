# decision-capture Specification

## Purpose

Guide agents to record decisions that matter for the product as decision records, from the user's words, their own choices and the existing system, and to report quirks, so later people and agents know what was chosen and why.

## Requirements

### Requirement: Guide agents to record product decisions
Every artifact step, the apply step and the installed closure reference SHALL tell the agent which decisions to record and which not, the status for each source, to review the conversation since the last record at each step, and to name each record in the handoff.

#### Scenario: Every step carries the decision guidance [DCAP-001]
Test-type: Unit
- **WHEN** an agent reads the instruction of any artifact step or the apply step of Delivery, Discovery or Combined, or the installed `closure.md`
- **THEN** it names the significance test, the statuses accepted, proposed and inferred with their sources, the conversation review and the handoff line, and it excludes choices that are cheap to undo and process steps

### Requirement: Record an answered question as accepted
The guidance SHALL record a decision the user makes in answer to the agent's question as an accepted decision record with the user's words, not only in the change's design or tasks. The design step SHALL link to decision records; after the plan is approved, the record SHALL name its change instead of the plan being edited.

#### Scenario: The user answers the agent's question [DCAP-002]
Test-type: Unit
- **WHEN** an agent reads the decision guidance and the design step's instruction
- **THEN** an answer to the agent's question becomes an accepted record before the agent continues, the design step links to records, and after approval the record names its change instead of the plan being edited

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

### Requirement: Keep decision front matter to the fields in use
The decision record template and the Discovery decision template SHALL have `status` as their only front matter field, and the Combined decision template SHALL have only `status` and `outcome`. The schema guidance SHALL NOT ask for `type` or `category`. `automa check` SHALL accept a Combined `decision.md` with or without `type`, and SHALL still require a valid `status` and `outcome`.

#### Scenario: New decisions carry only fields in use [DCAP-005]
Test-type: Integration
- **WHEN** Automa is installed and an agent reads the decision templates and the instructions of the Delivery, Discovery and Combined schemas
- **THEN** the decision record and Discovery templates have only `status`, the Combined template has only `status` and `outcome`, and no instruction asks for `type` or `category`

#### Scenario: A Combined decision needs no type [DCAP-006]
Test-type: Integration
- **WHEN** `automa check --change` runs on Combined changes whose `decision.md` has a valid `status` and `outcome`, one without `type` and one with `type: decision`, and on changes whose `decision.md` lacks `outcome`, lacks `status`, or has a value that is not allowed in either
- **THEN** it reports `all-decision-required` for each of the invalid ones and for neither of the valid ones
