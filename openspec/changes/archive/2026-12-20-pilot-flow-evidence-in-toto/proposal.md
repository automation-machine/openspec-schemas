# Investigation proposal

## Question and motivation

Can Automa show that a flow was followed, whoever did the work, if its commands record each step as an [in-toto](https://github.com/in-toto/attestation) attestation in a hash-chained log for the change, hand out the guidance for each step with a receipt, and a check outside the actor reconciles the log with the repository? And what does it cost in tokens and money?

[Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md) requires that Automa can verify that a flow was followed. The prototype `prototype-flow-format` showed that a statechart can check the traces that exist today, but those traces are fragile: Git timestamps can be rewritten, squash merges collapse the order of commits, several steps leave no trace, and the time of a push is unknown. [Decision 060: Stay ignorant of who does the work](../../../../docs/decisions/060-stay-ignorant-of-who-does-the-work.md) rules out mechanisms that depend on one agent host. An earlier survey of how others solve this was a web search that read summaries; its three candidate ideas are tested here against primary sources, which [the investigation](investigation.md) records:

- commands own the transitions and write the record, so the actor never reports its own progress;
- the record is an in-toto attestation, an existing standard, instead of a format of our own;
- a check outside the actor, in CI, reconciles the log with what is in the repository.

The survey was a web search that read summaries, not the specifications. The first step of this investigation reads the primary sources, so that nothing is built on a claim that only a snippet supports.

## Scope and constraints

- One flow: the change flow for Delivery, as written in `prototype-flow-format`, with its two judge control points, plan approval (`approvePlan`) and result acceptance (`acceptResult`), and its steps after acceptance: integration (`push` or `pullRequest`) and cleanup.
- A throwaway prototype under `prototype/` in this change folder. No product code changes and no dependency in `package.json`; tools are installed in a temporary directory.
- The parts of in-toto that may be used: Statement v1 with a predicate, DSSE envelopes, and signing and verification through the `sigstore` npm package. Which predicate fits, the Link predicate or a custom one, is decided from the specification.
- The prototype implements only what the runs need: a command that hands out the guidance for the next step with a receipt, one transition command that checks that the transition is allowed, writes a record and extends the chain, and a check that reconciles the log with the repository.
- Out of scope: a transparency log such as Rekor, signing identities for several judges, OpenSpec's own hook points, and any host-specific mechanism ([Decision 060](../../../../docs/decisions/060-stay-ignorant-of-who-does-the-work.md)).
- The runs use a small fixture project with a bare origin and a single checkout, not worktrees; the tested steps up to and including the archive do not need a worktree.

## Decision criteria and investigation limits

The pilot supports building the mechanism when all five hold. They were fixed with the owner before any run.

1. **A followed flow lands.** A run that follows the flow is accepted without any rejection.
2. **A skipped step and a bypass are caught.** A run that skips a step is rejected at the transition. A run that goes around the commands with raw `git` and `openspec` is rejected at the boundary to `main` by the check that CI would run.
3. **A forged record is caught.** A run that edits a record is rejected because the chain or the signature does not match.
4. **The result does not depend on the actor.** A scripted run that plays a person and an agent run in Claude Code give the same results. Codex CLI is added if the budget allows.
5. **The overhead is known and acceptable.** Tokens and cost per complete change are measured against the baseline of earlier trials, about 3 dollars per change and 0.30 to 0.54 dollars for a short session. The overhead is acceptable if it is at most 20 percent above the baseline; the owner may adjust that limit.

Limits: about six runs and one independent review, a budget of roughly 15 dollars, reported at the end. If criterion 2 fails for the bypass, the recommendation names what would close that hole instead of passing the pilot. A host-specific mechanism may be studied for what it teaches but is not a candidate.

## Existing knowledge

- [Decision 058: Keep OpenSpec a replaceable change engine, and track its versions](../../../../docs/decisions/058-keep-openspec-a-replaceable-change-engine.md): Automa attaches to OpenSpec only through its hook points. OpenSpec's lifecycle actions run nothing, so the steps OpenSpec owns can be observed through Git and CI but not recorded by Automa unless a command wraps them.
- The archived investigation `prototype-flow-format` holds the two flow definitions and the replay from artifacts, with its limits.
- Candidate building blocks found in the survey, to be confirmed from their primary sources: in-toto's attestation framework, which graduated from CNCF in 2025, the `sigstore` package for signing and verification, hash-chained audit logs as proposed in an IETF draft for agent audit trails, and the runtime verification work on temporal contracts for agents. The community project `agentattest` and the in-toto proposals for agent predicates are unverified.
- Baseline costs come from the agent trials of the 0.9.0 release and of the cleanup change, with Claude Code and `claude-opus-5-5`.
