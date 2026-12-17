---
type: decision
category: product
status: accepted
---
# User documentation describes the current release

## Context

The user guides and the configuration reference grew one release at a time. Each release added sentences such as "Version 0.2.0 adds …", "Published 0.1.0 does not …" or "the alpha …", and linked to old release qualifications. A reader who installs Automa today must filter out history to learn what the product does. [Decision 016: Serve user projects with a clear boundary for maintainer tooling](016-user-projects-and-maintainer-tooling.md) already puts development history in maintainer documentation, but it does not say that the guides describe only the current release, so history kept coming back.

## Decision

User documentation describes what the current release does. The owner decided this on December 17, 2026.

- The guides under `docs/guide/`, the configuration reference, the README and the site name no earlier versions, say what an earlier version lacked, or link to old release records.
- The CHANGELOG records what changed in each version. Release preparation, trials and qualification records stay under `docs/releases/` and `docs/testing/`.
- A guide may still name features that are planned, as long as it marks them as planned and says nothing about when earlier versions changed.
- Version numbers remain where the reader needs them today: the version a reference covers, the minimum Node and OpenSpec versions, which installations `update` accepts, and the commands that install a version.

## Consequences

- Each release replaces the version a guide names instead of adding a sentence about it.
- A review of user documentation removes history it finds, without a separate decision.
