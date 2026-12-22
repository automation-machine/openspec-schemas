# Spec Delta

## Purpose

Learning notes carry only the front matter used to choose and verify them.

## ADDED Requirements

### Requirement: Keep learning note front matter to the fields in use
The learning note template SHALL have `status`, `scope`, `lastVerified` and `source` as its only front matter fields. Notes with other fields SHALL stay as written.

#### Scenario: A new note from the template [LEARN-006]
Test-type: Integration
- **WHEN** Automa is installed or updated in a project that has a learning note with `type: learning`
- **THEN** the installed template has only the four fields, and the existing note is unchanged
