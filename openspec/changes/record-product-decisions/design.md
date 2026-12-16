# Design

## Context

[The decision capture investigation](../archive/2026-12-16-capture-decisions/investigation.md) tested one instruction in the shared guidance and found it sufficient. [Decision 050: Record product decisions as decision records](../../../docs/decisions/050-record-product-decisions.md) adds the owner's rules on chat, learning notes and their trace.

## Approach and Alternatives

- **One instruction file, `schemas/base/instructions/decision-capture.md`,** added to the shared routing that every artifact step and the apply step already receive, and appended to the installed `closure.md`, which the archive session reads. A command that writes records was not needed in the investigation.
- **Statuses:** the template's status line lists `proposed`, `accepted` and `inferred`. No code checks the status, so the change is text only.
- **Learnings on by default:** the default in `src/core.ts` becomes `true`. `init` writes it into new configs as before.
- **Existing projects, once:** `update` reads the installed version from the manifest. When that version is older than the first release with the new default, and `learnings.enabled` is `false`, it sets `true` by editing that one value and reports it. Comparing with the installed version, not with the current value alone, keeps a later choice of `false`. The first release with the new default is a constant set when the release is cut.
- **Trace:** the learning template gains a `source` field with the two forms.

## Durable Decisions

[Decision 050](../../../docs/decisions/050-record-product-decisions.md) covers the rules. The "once, by installed version" rule for existing projects is a design choice in this change.

## Risks and Verification

- The instruction makes every step longer. The trial showed no harm in six cases, but long instructions can dilute others.
- The release constant must match the version that ships the change, or the one-time switch runs too early or not at all. A test covers both sides of the comparison.
- An agent trial per source, including a decision made in chat before the user asks for a proposal, checks the guidance from OpenSpec's own skills.
