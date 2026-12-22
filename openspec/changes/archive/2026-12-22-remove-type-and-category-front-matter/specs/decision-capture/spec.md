# Spec Delta

## Purpose

Decisions carry only the front matter that a reader or `automa check` uses.

## ADDED Requirements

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
