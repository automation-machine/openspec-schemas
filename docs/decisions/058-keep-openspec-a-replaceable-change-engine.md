---
type: decision
category: architecture
status: accepted
---
# Keep OpenSpec a replaceable change engine, and track its versions

## Context

Automa builds on OpenSpec: OpenSpec owns the change lifecycle and its processes, and Automa attaches its own flows at OpenSpec's extension points ([Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md)). Automa states a minimum OpenSpec version, 2.0.0, and the documentation says which version it was tested with, but nothing records which OpenSpec version each Automa release was developed on. OpenSpec itself gives no signal when a new version adds capabilities or breaks an extension point.

## Decision

The owner decided on December 18, 2026:

- **Know the OpenSpec version.** Each Automa release records the OpenSpec version it was developed and tested on.
- **Review every new OpenSpec version.** When OpenSpec releases a new version, Automa checks it for new capabilities that Automa could use and for breaking changes to the lifecycle, the processes or the hook points that Automa's flows attach to. The read-only description of the OpenSpec layer is the yardstick.
- **Keep the change engine replaceable.** Automa stays open to running without OpenSpec, either extracted from it or by running the same flows if OpenSpec is no longer the change engine. Automa's own lifecycles and workflows therefore attach to OpenSpec only through the documented hook points, so that another change engine, or Automa itself, could provide the same lifecycle and hook points.

## Consequences

- The review of a new OpenSpec version is a maintainer workflow, written with the other flows in milestone 6.1, and a scheduled check runs the read-only checks of the OpenSpec layer against the newest OpenSpec.
- The architecture in milestone 6.3 draws the boundary between Automa and its change engine at the hook points.
- This extends [Decision 046: Export accepted specs when a team leaves OpenSpec](046-export-accepted-specs-when-leaving.md), which keeps a team's specs readable without OpenSpec, to Automa's own flows.
- The vision's constraint to build on OpenSpec's conventions still holds for now; this decision keeps the dependency explicit and bounded.

## Amendment: commands may wrap OpenSpec-owned steps (December 20, 2026)

Withdrawn the same day by [Decision 062: Record every run at the change engine's hook points and check it against the repository](062-record-runs-at-hook-points-and-check-them.md): OpenSpec hands out the instruction at each lifecycle hook, so Automa commands neither wrap OpenSpec-owned steps nor hand out step guidance. The text below is kept for history.

The owner decided on December 20, 2026, from the investigation `pilot-flow-evidence-in-toto`: an Automa command may run an OpenSpec-owned step, such as `openspec archive`, as the effect of a flow transition, so the step can leave a signed record, and may hand out the guidance for that step. [Decision 061: Verify that a flow was followed from signed step records](061-verify-flows-from-signed-step-records.md) proposes that mechanism and remains proposed. The boundary otherwise stands: Automa's workflows attach to OpenSpec through its hook points, so another change engine, or Automa itself, could provide the same lifecycle and hook points.
