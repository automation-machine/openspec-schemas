# Spec Delta

## Purpose

A plan approval request can only be answered in a way that Automa counts, and the guidance says how.

## ADDED Requirements

### Requirement: Fix the options of plan approval
A request at `approve-proposal` SHALL offer exactly the options `approve`, `request-changes` and `reject`, as a request at `accept-change` offers its three. Only `approve` counts as plan approval. The options SHALL be checked when a request is written, not when a decision file is read, so earlier requests with other options still load and can be answered. The Delivery and Combined schema guidance SHALL name the three options where it asks for plan approval.

#### Scenario: A plan approval request with other options is refused [DESQ-027]
Test-type: Integration
- **WHEN** an agent requests `approve-proposal` with options that are not exactly `approve`, `request-changes` and `reject`, for example `go-ahead` and `stop`, or `approve` and `revise`
- **THEN** the command writes nothing and says that the options must be exactly `approve`, `request-changes` and `reject`

#### Scenario: The guidance names the options [DESQ-028]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** the guidance for requesting plan approval names `approve`, `request-changes` and `reject`

#### Scenario: An earlier request with other options still works [DESQ-029]
Test-type: Integration
- **WHEN** a decision file written before this rule asks for plan approval with `approve` and `revise`
- **THEN** `decision list` shows it, `decision answer` records `revise` on it, and `decision check` counts an `approve` answer as plan approval
