# Investigation

Work in progress: the sources have been read; the prototype and the runs have not been done. Sections that depend on them are marked.

## Alternatives

| Alternative | Status |
|---|---|
| A record format of our own | Rejected before the pilot: it reinvents what in-toto defines and gives up its tools and its meaning for others. |
| in-toto Statement v1 with the Link predicate, wrapped in a DSSE envelope | The candidate this pilot tests. |
| in-toto Statement v1 with a custom predicate for Automa's steps | Fallback if the Link predicate does not fit. Open proposals in the in-toto attestation repository for agent predicates are not adopted and are not used. |
| Sigstore bundle instead of a DSSE envelope | Doubtful: the attestation framework's envelope specification says a Sigstore bundle requires a single signature and is therefore not compliant with its own ITE-5 envelope rules, which require support for several signatures. |

## Sources and observations

Read on December 19, 2026: the `in-toto/attestation` repository at commit `e3812a5` (December 11, 2026), the DSSE specification from `secure-systems-lab/dsse`, and the `sigstore` package on npm, version 5.0.3, modified December 15, 2026. The earlier survey only had summaries, so these observations replace its claims.

1. **Statement v1** has `_type`, `subject`, `predicateType` and an optional `predicate`. `subject` lists artifacts that the attestation applies to, each with a `digest`; subjects are assumed to be immutable and are matched purely by digest.
2. **The Link predicate** (`https://in-toto.io/attestation/link/v0.3`) describes the execution of one step. `name` identifies the step, `command` optionally the command that ran, `materials` the inputs (each with `name` and `digest`), and `byproducts` and `environment` are opaque. The step's *products* are the Statement's `subject`. My earlier description, a Statement with materials and products, mixed the two layers; this is the correct one.
3. **A chain needs no separate mechanism.** A step's materials can include the digest of the previous step's record, so each record names its predecessor, the same way in-toto links one step's products to the next step's materials. The prototype must confirm that this is enough to detect a removed or edited record.
4. **Order is not in the Statement.** It is the verifier's job. The flow's statechart supplies the order and the guards; in-toto's own layout is not needed.
5. **The envelope** is DSSE by recommendation: `payloadType` `application/vnd.in-toto+json`, a `payload` that is the Statement, and a list of signatures with an optional `keyid`. Several signatures are allowed, which suits several judges later. The DSSE specification is short, and it signs a serialization of the payload type and the payload. The protocol section must be read in full before it is implemented.
6. **`sigstore` for npm** offers `sign`, `attest(payload, payloadType)` and `verify`. It requires Node `^22.22.2 || ^24.15.0 || >=26.0.0`, while Automa's minimum is Node 22.12.0. Using `sigstore` at run time in the CLI would raise Automa's Node floor; used only in CI or in this pilot it would not. Signing without a Sigstore identity, with a local key, was not confirmed from its documentation and is part of the pilot.

## Experiments

Not run. The plan, from [the proposal](proposal.md):

1. A throwaway prototype under `prototype/`: a command that hands out the guidance for the next step with a receipt, one transition command that checks the flow's guard and writes a DSSE-wrapped Link attestation whose materials include the previous record and the guidance digest, and a check that reconciles the log with the repository.
2. Runs A to D on a fixture project: a run that follows the flow, a run that skips a step, a run that goes around the commands, and a run that edits a record, with a scripted person and a Claude Code agent, and with tokens and cost recorded.
3. An independent review of the pilot's result.

## Uncertainty and recommendation

Open after reading the sources:

- Whether the Link predicate is enough, or Automa needs a predicate of its own for judge steps, which carry the answer and who gave it.
- Where the receipt belongs in a record: as a material, as a byproduct, or in both.
- Whether the core signs with plain DSSE and `node:crypto`, which needs no dependency and keeps the Node floor, or depends on `sigstore`, which gives Sigstore's keyless signing but raises the floor.
- How a step that OpenSpec owns, such as archive, becomes a record: by a command that wraps it, or by the check reading the repository, since OpenSpec's lifecycle actions run nothing.
- Where the log lives so that it follows the history and survives removing Automa: one file per change under `.automa/`, committed.

Recommendation: recorded after the runs.
