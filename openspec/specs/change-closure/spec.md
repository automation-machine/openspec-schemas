# change-closure Specification

## Purpose
Preserve useful project knowledge and report actual closure outcomes around OpenSpec archive using the project's existing settings and policies.

## Requirements

### Requirement: Proportionate pre-archive review
Closure guidance SHALL review affected specs, durable documents, decisions, tests, reusable lessons, and unresolved work according to existing feature and policy settings. It SHALL preserve project authorities and paths and require new records only when useful.

#### Scenario: Delivery changes accepted behavior
- **WHEN** a delivery is ready for archive
- **THEN** guidance reconciles its actual scope with affected documentation and decisions and applies existing test lifecycle and evidence policies
- **AND** shared active assertions and reserved identities remain protected during retirement

#### Scenario: Disabled facilities
- **WHEN** planning, documentation, decisions, learnings, or lifecycle review is disabled under its existing settings
- **THEN** the corresponding optional work is skipped and authored files remain intact
- **AND** enabled evidence checks and existing outcome and approval boundaries still apply

#### Scenario: No useful new document
- **WHEN** closure produces no durable decision or reusable lesson
- **THEN** guidance does not require a new record, note, empty index, or separate closure artifact

### Requirement: Supported archive-session access
The package SHALL provide an installed closure reference, shared apply guidance, and an opt-in example using native OpenSpec archive operation guidance. The example SHALL preserve existing project guidance and explain its advisory agent-level scope and version limits.

#### Scenario: Separate archive session
- **WHEN** a project follows the documented opt-in setup on supported OpenSpec
- **THEN** native archive instructions expose an entry pointing to the installed reference while retaining existing entries
- **AND** guidance applies to Automa workflow changes and respects native paths, choices, and archive behavior

#### Scenario: Direct CLI or unavailable operation inputs
- **WHEN** archive is performed directly through the CLI or the operation-guidance lookup is unavailable
- **THEN** documentation explains that closure work must be requested separately and is not executed automatically by the archive command

### Requirement: Outcome-appropriate closure
Guidance SHALL distinguish delivered behavior from investigation findings and no-delivery outcomes. Discovery and combined no-delivery closure SHALL preserve useful findings and unresolved uncertainty using their existing outcome contracts.

#### Scenario: Investigation ends without delivery
- **WHEN** discovery or a combined no-delivery outcome is archived
- **THEN** guidance retains actual findings, cleanup outcomes, decision status, and relevant follow-up without requesting product execution evidence for unimplemented behavior

### Requirement: Reassess future work after actual completion
With planning enabled, guidance SHALL reassess affected future work after successful archive against actual outcomes, dependencies, and project completion criteria. It SHALL use the selected authority and existing ticket-access and authorization rules.

#### Scenario: Next item no longer holds
- **WHEN** the delivered result invalidates a later plan item's premise
- **THEN** guidance records or proposes the appropriate revision at the authority and seeks direction for material changes in agreed scope
- **AND** it prepares the next detailed proposal only when that work is selected

#### Scenario: Ticket cannot be updated
- **WHEN** the selected ticket is read-only, inaccessible, or not authorized for update
- **THEN** guidance reports the actual archive outcome and the concrete pending update separately
- **AND** archive alone is not reported as ticket completion or Git integration

### Requirement: Report actual state and evidence freshness
Guidance SHALL report archive location, actual spec synchronization, remaining work, and relevant verification limits in a brief handoff. It SHALL preserve revision freshness rules and distinguish successful archive from partial or failed operations.

#### Scenario: Archive succeeds and tracked inputs change
- **WHEN** archive or subsequent documentation edits change tested inputs
- **THEN** guidance finishes intended tracked edits before committing and recollecting required permanent-spec evidence
- **AND** earlier evidence is identified as historical until refreshed

#### Scenario: Archive or synchronization fails
- **WHEN** the native operation fails or completes only part of the intended work
- **THEN** guidance inspects the reported result and current paths, reports what actually changed and what remains, and does not claim full closure or blindly repeat the operation

### Requirement: Review the actual delivery before archive

Delivery closure guidance SHALL ask agents to compare the actual implementation, tests, and affected documentation with the reviewed scope. It SHALL preserve findings and dispositions with the change and keep unresolved items visible.

#### Scenario: Implementation introduces extra behavior

- **WHEN** the actual diff includes behavior beyond the reviewed scope and accepted amendments
- **THEN** the guidance asks for a warning naming the added behavior, the scope it crosses, and its impact
- **AND** the scope owner may accept, remove, or defer it

#### Scenario: Delivery is incomplete or unverified

- **WHEN** reviewing each agreed outcome against the delivered result and its evidence
- **THEN** guidance distinguishes missing behavior from missing or unavailable evidence
- **AND** an item stays open until it is resolved or its removal or deferral is accepted

#### Scenario: The change has an accepted amendment

- **WHEN** the archive review finds a documented scope decision
- **THEN** the agent assesses the delivery against the amended request and preserves the decision with the archived change

### Requirement: Review release notes before archive

When release note guidance applies, closure instructions SHALL ask the agent to review the delivered user impact and follow the project's release note conventions. They SHALL use a clear existing destination without additional approval, request direction when placement is ambiguous or creating a new changelog, and reconcile an existing entry for the same change. Note handling SHALL remain nonblocking.

#### Scenario: Review release notes during delivery closure [CLOSE-001]
Test-type: Integration

- **WHEN** an agent retrieves the installed closure guidance for a completed change
- **THEN** the guidance covers user impact, existing conventions, ambiguous or missing destinations, and duplicate prevention
- **AND** discovery without delivery and disabled guidance add no release note work

### Requirement: Select a review method for the requested diff

When code review applies, agents SHALL use a suitable available host review command or skill, or review the requested diff directly. Report the actual scope, method, findings, and limits.

#### Scenario: Host can review the requested diff [CLOSE-002]
Test-type: Integration

- **WHEN** a host review facility covers the requested changes
- **THEN** use it within existing authorization and record the reviewed scope

#### Scenario: Host cannot see local edits [CLOSE-003]
Test-type: Integration

- **WHEN** the requested diff includes local edits a host reviewer cannot cover
- **THEN** review the diff directly and identify the method and any remaining limits

### Requirement: Bound review rounds and scope follow-up

The reviewing agent SHALL assess intent, code, and maintainability on the full requested diff once. It SHALL restrict subsequent review to changes since the last reviewed state and unresolved findings. Review alone SHALL NOT authorize edits.

#### Scenario: Project configures the review budget [CLOSE-004]
Test-type: Integration

- **WHEN** a review starts
- **THEN** the agent counts the first review toward review.maxRounds, which defaults to one
- **AND** only authorized fixes to confirmed medium or more severe findings can trigger another round
- **AND** the agent reports low findings together, stops on no new fixes or at the limit, and identifies any fixes awaiting review

### Requirement: Name active changes in plain text
Writing and closure guidance SHALL tell agents that documents outside `openspec/changes/` name an active change in plain text and link to specs and decision records instead of into the change folder. Closure guidance SHALL repair links only inside the archived change after archive.

#### Scenario: Guidance names the change instead of linking it [CLOSE-005]
Test-type: Unit
- **WHEN** an agent reads the installed writing guidance and closure reference
- **THEN** they say that documents outside `openspec/changes/` name an active change in plain text and do not link into its folder
- **AND** the closure reference repairs links only inside the archived change and asks for no edit outside the change after archive

#### Scenario: Guidance that repairs moved links anywhere is reported [CLOSE-006]
Test-type: Unit
- **WHEN** the closure reference asks for repair of moved-file links without limiting it to the archived change, or the writing guidance lacks the plain-text rule
- **THEN** the check names the missing rule
