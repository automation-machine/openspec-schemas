---
type: architecture
---
# Implementation architecture

Automa is built around its flows: lifecycles and workflows, defined once, with judges as control points and OpenSpec's hook points as the boundary to the change engine. [Flows: the backbone of Automa](flows.md) explains the model, and [The trace and the flow check](trace.md) describes how a project checks that a flow was run.

## Technology and OpenSpec integration

Automa follows OpenSpec's toolchain so projects can use the same runtime and package manager. The CLI is written in TypeScript, runs on Node.js and ships through npm. The compatibility target is the platforms OpenSpec supports, subject to [Decision 069: Supported Node and OpenSpec versions](../decisions/069-supported-node-and-openspec-versions.md).

Custom schemas define which artifacts a change produces, their order and the instructions for preparing them. The CLI handles checks and decisions that require more than artifact instructions. [Decision 063: Build on a change engine through its hook points](../decisions/063-build-on-a-change-engine-through-its-hook-points.md) describes the intended boundary, including the [decision requests defined in Decision 064: A judge decides from a decision request](../decisions/064-a-judge-decides-from-a-decision-request.md).

## Architecture guidance for adopting projects

Automa recommends the first two levels of the C4 model when they help explain a system. A system context diagram shows who uses the system and which external systems it depends on. A container diagram shows the applications and data stores inside it and how they communicate. Both are optional. Keep faster-changing component and code details close to the implementation.

## Implementation and evidence flow

The executable delegates to repository operations in `src/core.ts`. `src/delivery.ts`, `src/discovery.ts`, and `src/all.ts` assemble standalone bundles from the text sources under `schemas/`, using the shared loader and guidance in `src/schema-source.ts`. The combined workflow uses native skip_specs metadata for no-delivery outcomes and checks its small decision contract before product evidence. The package exposes only public OpenSpec schema/configuration surfaces.

```mermaid
flowchart TD
    CLI[Automa CLI] --> Installer[Transactional installer]
    Installer --> Schema[Delivery schema and templates]
    Schema --> Change[OpenSpec change]
    Change --> Tests[Repository tests]
    Tests --> Adapter[Node reference adapter]
    Adapter --> Report[Revision-bound evidence report]
    Report --> Check[Automa check]
    Check --> Review[Human or agent assertion review]
    Review --> Archive[OpenSpec archive]
```

The installer journals content before writes and owns schema/template files through a hash manifest. Project configuration, ID registry and authored documents belong to the adopter. It preserves the default schema unless `--default` is explicitly requested.

In development source, `src/state-lock.ts` serializes local state mutations from reads through persistence. `src/ac-coordination.ts` adds optional Git-backed reservations, isolated from OpenSpec's artifact lifecycle. A dedicated remote ref stores permanent claims and request identities; the working-tree registry is a local mirror. Pending requests live under Git metadata and resume against the same authority after an interrupted publication or local write failure. See [allocation modes and recovery](../guide/cli.md#ac-coordinate-sync-resume-and-abandon).

The evidence report is generated output, ignored by Git. The adapter checks clean inputs before and after tests and includes runner exit status. The checker compares the full revision, inspects working-tree changes and resolves scenario references. It reports execution/linkage separately from the assertion review that still requires judgment.

Archive changes the tree and produces a new candidate revision. Re-run tests after committing the archived state before reporting permanent-spec evidence as current. No post-implementation report is an apply prerequisite.

See [evidence conventions](../testing/evidence.md) and [the shared-base decision](../decisions/001-shared-base-and-schemas.md).
