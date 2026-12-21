# Spec Delta

## Purpose

A plan approval request can only be answered in a way that Automa counts, and the guidance says how.

## ADDED Requirements

### Requirement: Fix the options of each decision point
A request SHALL offer exactly the options of its point: `approve`, `request-changes` and `reject` at `approve-proposal`, and `accept`, `request-changes` and `reject` at `accept-change`. Only `approve` counts as plan approval and only `accept` as acceptance. The Delivery and Combined schema guidance SHALL name these options.

#### Scenario: A plan approval request with other options is refused [DESQ-027]
Test-type: Integration
- **WHEN** an agent requests `approve-proposal` with options that are not exactly `approve`, `request-changes` and `reject`, for example `go-ahead` and `stop`, or `approve` and `revise`
- **THEN** the command writes nothing and says that the options must be exactly `approve`, `request-changes` and `reject`

#### Scenario: The guidance names the options [DESQ-028]
Test-type: Integration
- **WHEN** the Delivery and Combined schemas are installed
- **THEN** the guidance for writing a decision request names `approve`, `request-changes` and `reject` for `approve-proposal`, and `accept`, `request-changes` and `reject` for `accept-change`
