# Vision

> **Draft.** An agent wrote this from the [README](../README.md), [the change engine plan](plans/change-engine.md) and [Decision 035: Consolidate Cliewen into this repository as a change engine](decisions/035-consolidate-into-one-change-engine-repository.md). The owner has not confirmed it.

## What the product is

An engine for software changes, built on [OpenSpec](https://openspec.dev/). A person or a software-factory agent can drive it. OpenSpec owns changes, specs and archive; the engine adds decisions, acceptance, traceability and evidence ([Decision 037: Let OpenSpec own the format and the engine own decisions](decisions/037-openspec-owns-format-engine-owns-decisions.md)).

## Whom it serves

Developers and agents who change software with OpenSpec, from a solo maintainer to a fully automated software factory. Projects that use the Go tool today are expected to move here.

## The problem

Unknown: no source states the problem in the users' own terms. The sources show what the product answers: decisions that are made but not visible or recorded, work that reaches `main` without the judge's acceptance, and claimed behavior without test evidence.

## In and out of scope

In scope: decision requests and answers, acceptance bound to an exact candidate, acceptance IDs and test evidence, documentation checks, vision and goals, plans and an inbox ([the change engine plan](plans/change-engine.md)).

Out of scope: the change format, spec sync and archive, which OpenSpec owns; Git integration and review policy, which each project owns; checking the judge's choices ([Decision 043: Let the judge choose the route without a record](decisions/043-the-judge-chooses-the-route.md)).

## Constraints on direction

- Extend OpenSpec through its own conventions ([Decision 023: Extend OpenSpec through its conventions](decisions/023-openspec-native-planning-and-closure.md)).
- One repository and one product; the Go tool gets fixes only until it is archived ([Decision 035](decisions/035-consolidate-into-one-change-engine-repository.md)).
- The product name is not chosen yet.
