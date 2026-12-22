# Spec Delta

## Purpose

A new project starts without front matter that nobody reads.

## ADDED Requirements

### Requirement: Write the documentation README without front matter
When a project has no README in its documentation root, `init` SHALL write one that starts with its title and has no front matter. An existing README SHALL stay as written.

#### Scenario: A new documentation README [INST-010]
Test-type: Integration
- **WHEN** `init` runs in a project without a documentation README, and in one whose README has `type: overview`
- **THEN** the first project gets a README that starts with `# Project documentation`, and the second project's README is unchanged
