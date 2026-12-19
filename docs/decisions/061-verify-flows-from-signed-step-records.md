---
type: decision
category: architecture
status: proposed
---
# Verify that a flow was followed from signed step records

<!-- Proposed by the agent from the result of the investigation pilot-flow-evidence-in-toto. The owner accepts it with that investigation or changes it. -->

## Context

[Decision 057: Make flows the backbone of Automa](057-flows-are-the-backbone-of-automa.md) requires that Automa can verify that a flow was followed, and [Decision 060: Stay ignorant of who does the work](060-stay-ignorant-of-who-does-the-work.md) rules out mechanisms that depend on one agent host. The prototype that reconstructed the route from artifacts was fragile: Git timestamps can be rewritten, squash merges collapse the order of commits, several steps leave no trace, and the time of a push is unknown. A survey of how others solve it, and a pilot that tested the result with a script, Claude Code and Codex CLI, are in the investigation `pilot-flow-evidence-in-toto`.

## Decision

The mechanism that the pilot tested becomes Automa's way of verifying a flow. It is proposed by the agent and awaits the owner's acceptance.

- **Commands own the transitions.** A step that moves a flow forward is an Automa command. It checks that the flow allows the step now, performs the effect only then, and writes the record. The actor never reports its own progress.
- **Guidance comes with a receipt.** A command hands out the guidance for the next step and a receipt that the transition must carry, so a transition proves that the guidance for exactly that step was fetched.
- **One signed record per step.** Each record is an [in-toto](https://github.com/in-toto/attestation) Statement v1 with the Link predicate in a DSSE envelope. Its materials include the digest of the previous record, which chains the log, and its subject is what the step produced. The log lives in the repository, per change.
- **Plain DSSE in the core.** The core signs with `node:crypto` and has no new dependency, so Automa's minimum Node version is unchanged. `sigstore` is an optional step in CI.
- **A gate outside the actor.** A check runs in CI from a pinned package, never from a file of the project under test. It verifies the signatures and the chain, replays the records through the flow's statechart, and reconciles the log with the repository: what the repository shows, such as an archived change, must have a matching record. A change may land only when the flow has passed the archive.
- **The signing key is held outside the actor** wherever protection against forgery is needed, by CI or by a factory's orchestrator. A solo project with a local key gets tamper evidence against edits, not against its own key, and the guide says so.
- **The core stays independent of who acts** (Decision 060): the mechanism uses commands, Git and CI, and no feature of an agent host.

## Consequences

- Verification no longer depends on timestamps or on which commits survive a merge, and steps without a file can leave a record.
- `decision check` becomes one case of the flow check, and the judge steps use the existing decision records, which bind an answer to what was judged.
- Effects are named operations and not command lines, because shell strings behave differently by platform.
- A trace that the actor can forge with the key is not verified. Steps that leave no record stay guidance, and the flow says which.
- Overhead measured in the pilot was about 10 percent in cost and about 24 percent in output tokens on a short flow, so a full flow must be measured again.
- The design is drawn in milestone 6.3 and built in milestone 6.4 of [the change engine plan](../plans/change-engine.md).
