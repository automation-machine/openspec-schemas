# Investigation proposal

## Question and motivation

Which of the 62 decision records still hold for Automa, which should be replaced by new Automa records, and which are history?

The owner said on December 20, 2026 that many records date from Cliewen, the predecessor, and that the decisions should be rewritten from the ground up for Automa once its heart was defined. [The investigation that defined the heart of Automa](../archive/2026-12-20-define-the-heart-of-automa/decision.md) has done that, and milestone 6.2 of [the change engine plan](../../../docs/plans/change-engine.md) is now this rewrite. The owner agreed the same day to start with a triage: one table of every record with a proposed outcome, judged together, before any record is rewritten.

A reader today meets 62 records. Several cover one subject across four files, some record one-time events, and 36 name a product that no longer exists. A new contributor or agent cannot tell which choices bind Automa.

## Scope and constraints

- Every file `docs/decisions/001` to `062` gets one proposed outcome and a reason.
- Records on one subject are grouped under a proposed new Automa record, with a working title.
- Each place where a record conflicts with [the vision](../../../docs/vision.md) or with [Decision 062: Record every run at the change engine's hook points and check it against the repository](../../../docs/decisions/062-record-runs-at-hook-points-and-check-them.md) is named.
- The triage proposes an order for the rewrite.

Constraints:

- Existing records keep their file names, numbers and text, including the name Cliewen, as [Decision 049: Rename Cliewen to Automa](../../../docs/decisions/049-rename-to-automa.md) and the repository conventions require. A replaced record is marked superseded and links to its replacement.
- A decision record holds a choice of the project, not a process step.
- A record that describes one flow cannot be rewritten finally before that flow is drawn in milestone 6.1; the triage marks those.

Out of scope: writing the new records, changing any existing record, and changing code or guides.

## Decision criteria and investigation limits

The triage supports a decision when:

1. Every one of the 62 records has exactly one outcome.
2. Every proposed new record names the records it replaces, and no record is replaced twice.
3. Each conflict with the vision or Decision 062 names the sentence in question.
4. The owner can accept, change or reject each group without reading the old records.

Limits: the triage reads each record's decision section and the index, not every line of every record; no agent trials and no cost beyond one review by an agent in a clean context.

## Existing knowledge

- [The decision index](../../../docs/decisions/README.md) lists each record with its scope.
- [The investigation that defined the heart of Automa](../archive/2026-12-20-define-the-heart-of-automa/investigation.md) lists the records that Decision 062 changes.
- The five records already superseded are Decisions 004, 013, 038, 039 and 043.
- The plan's milestone 6.2 names three outcomes for a record: it stands, is amended, or is superseded by a new record.
