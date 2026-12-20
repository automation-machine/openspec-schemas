---
type: decision
category: architecture
status: proposed
---
# Verify that a flow was followed from signed step records

<!-- Proposed by the agent from the investigation pilot-flow-evidence-in-toto. Since December 20, 2026, Decision 062 decides how steps are recorded: at OpenSpec's lifecycle hooks, without Automa commands owning the transitions. What remains open here is signing those records and key custody, which waits until the unsigned trace is in the product. The owner accepts or changes it. -->

## Context

[Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md) requires that Automa can verify that a flow was followed, and [Decision 060: Stay ignorant of who does the work](060-stay-ignorant-of-who-does-the-work.md) rules out mechanisms that depend on one agent host. The prototype that reconstructed the route from artifacts was fragile: Git timestamps can be rewritten, squash merges collapse the order of commits, several steps leave no trace, and the time of a push is unknown. The investigation `pilot-flow-evidence-in-toto` tested signed in-toto Link attestations in DSSE envelopes with a script, Claude Code and Codex CLI. The format, the receipts and the reconciling gate worked, but two of the five owner-agreed criteria were not met: a holder of the signing key could forge a record, the prototype's trusted keys and flow definition sat in the tree the actor edits, and output tokens were 24 percent above the baseline on a short flow. The owner chose further investigation before this decision is bound.

## Decision

The mechanism that the pilot tested is proposed as Automa's way of verifying a flow. It is proposed by the agent and awaits the owner's acceptance, after the follow-up investigation.

- **Commands own the transitions.** A step that moves a flow forward is an Automa command. It checks that the flow allows the step now, performs the effect only then, and writes the record. The actor never reports its own progress. A command may run an OpenSpec-owned step, such as `openspec archive`, as the effect of a transition so it leaves a record, and hand out the guidance for the next step; this amends [Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md), [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](058-keep-openspec-a-replaceable-change-engine.md) and [Decision 060: Stay ignorant of who does the work](060-stay-ignorant-of-who-does-the-work.md).
- **Guidance comes with a receipt.** A command hands out the guidance for the next step and a receipt that the transition must carry, so a transition proves that the guidance for exactly that step was fetched.
- **One signed record per step.** Each record is an [in-toto](https://github.com/in-toto/attestation) Statement v1 with the Link predicate in a DSSE envelope. Its materials include the digest of the previous record, which chains the log, and its subject is what the step produced. The log lives in the repository, per change.
- **Trust anchors come from outside the project under test.** The trusted public keys and the flow definition, like the checker, come from a pinned package or CI configuration, never from the change's own tree. Otherwise an actor can register its own key or loosen the flow.
- **Plain DSSE in the core.** The core signs with `node:crypto` and has no new dependency, so Automa's minimum Node version is unchanged. `sigstore` is an optional step in CI.
- **A gate outside the actor reports.** A check runs in CI from a pinned package, never from a file of the project under test. It verifies the signatures and the chain, replays the records through the flow's statechart, and reconciles the log with the repository: what the repository shows, such as an archived change, must have a matching record. It reports with an exit code, and a change is ready to land when the flow has passed the archive. [Decision 047: Follow OpenSpec: report and guide, and leave enforcement to the project](047-report-and-guide-enforcement-is-the-projects.md) stands: Automa ships no CI and never blocks a push, and a project may enforce the gate in CI or with a host rule. Without one, a bypass or a forgery is seen after it lands.
- **Signing gives tamper evidence, and its limit is open.** A record shows later whether it was edited. Protection against forgery by the actor depends on who holds the signing key and how a record is signed without giving the actor the key; that custody design is still open and the follow-up investigation tests it. A solo project with a local key gets tamper evidence against edits, not against its own key, and the guide says so.
- **The core stays independent of who acts** (Decision 060): the mechanism uses commands, Git and CI, and no feature of an agent host.

## Consequences

- Verification no longer depends on timestamps or on which commits survive a merge, and steps without a file can leave a record.
- `decision check` becomes one case of the flow check, and the judge steps use the existing decision records, which bind an answer to what was judged.
- Effects are named operations and not command lines, because shell strings behave differently by platform.
- A trace that the actor can forge with the key is not verified. Steps that leave no record stay guidance, and the flow says which.
- Overhead measured in the first round was about 10 percent in cost and about 24 percent in output tokens on a short flow; a complete flow must be measured before building.
- Decisions 057, 058 and 060 are amended to allow Automa commands to wrap OpenSpec-owned steps and hand out guidance; the change engine boundary otherwise stands.
- The design is drawn in milestone 6.3 and built in milestone 6.4 of [the change engine plan](../plans/change-engine.md), after the follow-up investigation.
