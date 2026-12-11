---
type: decision
category: product
status: accepted
---
# Consolidate Cliewen into this repository as a change engine

## Context

Two repositories implement the same method: the Go `clue` tool in [`cliewen/cliewen`](https://github.com/cliewen/cliewen) and this OpenSpec extension. Maintaining both splits effort, and neither covers everything. The Go tool has candidate-bound acceptance, route enforcement, plans with milestone state and a next-work command, typed validation, and evidence input fingerprints. This repository has OpenSpec integration, test-quality settings, documentation checks and CI inspection. The owner wants one engine for changes that a software factory, up to a fully automated one, can drive.

## Decision

Develop one product in this repository on `main`. Carry everything important from the Go tool and from this repository into it; record features deliberately deferred as inbox todos under [Decision 040: Keep plans in the repository and collect ideas in one inbox](040-plans-in-repository-and-one-inbox.md). Brownfield extraction, repository role and external reference repair start as such todos. Move open Go-tool work into this repository instead of finishing it there.

Use no long-lived version branch: the project has no users who need a stable `main`, and the 0.8.2 release preserves the current state. Changes still use short-lived branches when review needs them.

Defer the product name. When the owner chooses one, rename the repository and package; GitHub redirects the old repository address. Names screened on December 10–11, 2026 and found taken or risky for developer tooling include Runemark, Runestone, Moria, Mimir, Agenta, Agenda, Spec & Verify (`specverify`), Sayso, Nodly, Signoff and Aye-aye. Gavelo was found clear. These were web and registry checks, not legal clearance.

The Go tool receives fixes only, and only when they unblock a project that still depends on it. Archive its repository once the important features exist here and the projects using it have migrated. Keep the `cliewen.dev` domain, point it at this project's guide, and redirect it to the new name later.

## Status and consequences

The owner confirmed this direction on December 11, 2026 after a structured interview. It accepts the direction, not shipped behavior. [The change engine plan](../plans/change-engine.md) orders the work. This repository manages its own development with its own workflow from the start, so defects in the method surface during development.

This extends [Decision 021: Ship 0.1.0 first and use a direct transition](021-first-release-and-direct-transition.md), which kept the old runtime outside this product. That boundary now changes: the old runtime's important behavior moves in, reimplemented here rather than wrapped.
