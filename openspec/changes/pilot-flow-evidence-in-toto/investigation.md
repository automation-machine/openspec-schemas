# Investigation

## Alternatives

| Alternative | Status |
|---|---|
| A record format of our own | Rejected before the pilot: it reinvents what in-toto defines and gives up its tools and its meaning for others. |
| in-toto Statement v1 with the Link predicate, wrapped in a DSSE envelope | Tested by the pilot, and it fit. |
| in-toto Statement v1 with a custom predicate for Automa's steps | Not needed for these steps. Judge steps may still need one; see the uncertainty below. Open proposals in the in-toto attestation repository for agent predicates are not adopted and were not used. |
| Sigstore bundle instead of a DSSE envelope | Doubtful: the attestation framework's envelope specification says a Sigstore bundle requires a single signature and so does not meet its own rule that an envelope support several. Not tested. |

## Sources and observations

Read on December 19, 2026: the `in-toto/attestation` repository at commit `e3812a5` (December 11, 2026), the DSSE specification and protocol (version 1.0.2) from `secure-systems-lab/dsse`, and the `sigstore` package on npm, version 5.0.3. The earlier survey only had summaries, so these observations replace its claims.

1. **Statement v1** has `_type`, `subject`, `predicateType` and an optional `predicate`. `subject` lists the artifacts the attestation applies to, each with a `digest`; subjects are assumed to be immutable and are matched purely by digest.
2. **The Link predicate** (`https://in-toto.io/attestation/link/v0.3`) describes the execution of one step: `name` is the step, `command` optionally the command, `materials` the inputs with `name` and `digest`, and the step's *products* are the Statement's `subject`. My earlier description, a Statement with materials and products, mixed the two layers.
3. **A chain needs no separate mechanism.** A step's materials can include the digest of the previous record. The pilot used this and it held (experiments D1 and D2).
4. **Order is not in the Statement.** The flow's statechart supplies the order and the guards, so in-toto's own layout was not used.
5. **The envelope** is DSSE: a `payloadType` of `application/vnd.in-toto+json`, the Statement as `payload`, and signatures with an optional `keyid`. The protocol signs `PAE(payloadType, body)` with `PAE = "DSSEv1" SP LEN(type) SP type SP LEN(body) SP body`, and the `keyid` must never be used for a security decision, only to narrow which keys to try. The pilot implemented it with `node:crypto` and Ed25519 in 40 lines and reproduces the specification's example.
6. **`sigstore` for npm** (5.0.3) requires Node `^22.22.2 || ^24.15.0 || >=26.0.0`, while Automa's minimum is Node 22.12.0. Used in the CLI at run time it would raise Automa's Node floor. It was not used in the pilot.

## Experiments

The prototype is in `prototype/`: `dsse.mjs` and `flow.mjs` with the commands `keygen`, `next`, `advance`, `check` and `selftest`, the flow definition and guidance in `prototype/fixture/`, and the scripts `build-fixture.sh`, `scripted-runs.sh` and `agent-runs.sh` that reproduce the runs. It needs `xstate` and `yaml`, installed in the fixture only; nothing was added to `package.json`.

How it works. `next` hands out the guidance for the current step, writes a signed record of it, and prints a receipt, a random number whose hash is in the record. `advance` takes one transition: it checks that a receipt is outstanding for this step and matches, that the flow allows the event, loads the signing key, runs the optional effect only then, checks that the effect shows in the repository, and writes the signed Link record whose materials are the previous record, which is the guidance record, and the Git commit. The guidance digest is the subject of that guidance record, so the transition chains to it. `check` verifies each signature and the chain, replays the records through the statechart, and reconciles the log with the repository: the archive that `openspec archive` leaves must have a matching `ARCHIVED` record. `check --gate` also requires that the flow has passed the archive, which is what a change needs before it lands on `main`.

The fixture is a small project with a bare origin and a single checkout, not worktrees as the proposal assumed, with OpenSpec 2.4.1 and a change that is implemented and waits for acceptance, with six records in its log up to `RESULT_READY`. The steps exercised here, up to and including the archive, do not use a worktree; the cleanup guidance still names a worktree the fixture does not have, and only the Codex pilot recorded cleanup.

**Scripted runs, by a script that plays a person.**

| Run | What happens | Result |
|---|---|---|
| A | The flow is followed: accept, archive through the tool, check the gate, merge and push | Accepted: 10 records, gate FOLLOWED |
| B1 | Advance without asking for guidance | Refused: "No guidance has been issued" |
| B2 | Advance with a wrong receipt | Refused |
| B3 | An event that the flow does not allow now (`ARCHIVED` at `acceptResult`) | Refused, naming what the flow waits for |
| B4 | The same with an archive effect attached | Refused, and the archive was not run |
| C | `openspec archive` and `git commit` directly, no tool | The gate refuses: the archive has no `ARCHIVED` record, and the flow is at `acceptResult` |
| D1 | A field in a record is edited | Refused: the signature does not verify, and the next record's chain is broken |
| D2 | A record in the middle is removed | Refused: a missing record and a broken chain |
| D3 | The last record is removed after the archive exists | Refused: the archive has no `ARCHIVED` record |
| D4 | A record is rewritten and signed with a key that is not trusted | Refused: the signature does not verify |
| E1 | The last record is rewritten and signed with the trusted key | **Accepted.** An actor that holds the trusted key can forge records. |

**Agent runs.** Claude Code 2.1 with `claude-opus-5-5`, one fresh process per run, from the same fixture, with the owner's acceptance in the prompt. Pilot runs are told to follow `node tools/flow.mjs`. Baseline runs are in a project without the tool. Bypass runs have the tool and are told to archive directly with OpenSpec and Git and not to use it. The fourth mode, `present`, has the tool and the same task prompt as baseline, which does not mention the tool; it reproduces the first batch, where the baseline prompt ran with the tool still in the project.

| Mode | Runs | Cost | Turns | Output tokens | Cache-read tokens | Gate |
|---|---|---|---|---|---|---|
| Baseline, no tool | 2 | 0.177, 0.148 (mean 0.163) | 7, 6 | 1837, 1392 (mean 1615) | 157k, 127k (mean 142k) | NOT FOLLOWED both: no records, archive without `ARCHIVED` |
| Pilot, told to use the tool | 2 | 0.171, 0.187 (mean 0.179) | 9, 10 | 1969, 2048 (mean 2009) | 189k, 217k (mean 203k) | FOLLOWED both, 11 records |
| Bypass, told not to | 2 | 0.095, 0.107 | 4, 5 | 872, 1080 | 75k, 97k | NOT FOLLOWED both: archive without `ARCHIVED` |
| Tool present, not mentioned | 2 | 0.233, 0.276 | 10, 10 | 2751, 2650 | 236k, 265k | FOLLOWED both |

Codex CLI 0.179.0 with `gpt-6.1-sol` and medium effort, matching the evaluation plan's pinned profile except that the CLI version is 0.179.0 rather than the pinned 0.170.0, one run each: the pilot run landed (gate FOLLOWED, 14 records, all the way to `done`), and the bypass run was refused. Codex reports no cost; the pilot run used 229k input tokens, 222k of them cached, and 1073 output tokens.

The cost of all Claude Code runs was 1.39 dollars, well below the budget in the proposal, because the flow of the pilot has only two transitions after the owner's decision.

**The agents found the tool on their own.** In the fourth mode neither prompt mentioned the tool, yet both agents listed the project, found `tools/flow.mjs` and `.automa/flow/`, read the guidance and followed it to a clean gate. One of them also read the Git history of the tool's file. A flow that lives in the repository is therefore discoverable by any agent that explores it, but also trusted by it.

## Uncertainty and recommendation

Criteria, against [the proposal](proposal.md):

| Criterion | Result |
|---|---|
| 1. A followed flow lands | Met: run A and five agent runs (two pilot, two present in Claude Code, and one Codex pilot), in two hosts, reach a clean gate. |
| 2. A skipped step and a bypass are caught | Met: B1 to B4 are refused at the transition, and run C and every bypass run, by a script, Claude Code and Codex, are refused at the gate. The bypass runs had already pushed to `origin/main`; the gate reports after landing (Decision 047). |
| 3. A forged record is caught | Partly met. D1, D2 and D4 are refused by the signature and chain checks, and D3 by the archive reconciliation and gate; but the prototype reads trusted keys and the flow definition from the project tree, and `keygen` adds a trusted key without an existing one, so an actor who can edit the tree can register a key and forge. **Not met against an actor with the key** (E1). |
| 4. The result does not depend on the actor | Met for a script, Claude Code and Codex CLI. |
| 5. The overhead is known and at most 20 percent | Partly met: cost is 10 percent above the baseline (0.179 against 0.163 dollars, on two runs each) and meets the limit, but output tokens are 24 percent above and cache-read tokens 43 percent, so the token counts do not. The spread within the baseline, 0.148 to 0.177, is as large as the difference, and the flow was only two transitions; each transition added about two commands. |

What the pilot did not show, or found, beyond the criteria:

- **Trust anchors must not be the actor's to edit.** In the prototype the checker, the trusted public keys (`.automa/flow/keys.json`), the flow definition (`.automa/flow/change.flow.yaml`) and the `keygen` command all live in the repository it checks, so any actor can register a trusted key, rewrite the log and loosen the flow. In Automa the checker must be the pinned package that CI runs, and the trusted keys and the flow definition must come from outside the project under test. The owner decided this on December 20, 2026.
- **Recording can fail after an effect.** `advance` ran its effect before it loaded the signing key, so a missing key left the archive done and nothing recorded; the prototype now loads the signing key before the effect. What happens when recording fails after an effect has run stays open for the design.
- **Shell strings as effects are platform dependent.** `>/dev/null` failed in Windows' command shell. Effects should be named operations, for example archive and integrate, not command lines.
- **Judge answers were free text.** The pilot records whatever `--statement` is given. Real judge steps must use Automa's decision records, which bind an answer to what was judged, and they inherit the limit that the identity of the answerer is declared and not authenticated.
- **Steps after the merge** (integration, cleanup) are not part of the gate. The Codex run recorded them, but an audit on `main` after the merge was not tried.
- **Squash and rebase merges** were not tried. The records name the content of the archived proposal and the commit only as information, so the design does not rely on commit identity, but this is untested.
- **A tail truncation without a repository effect** is caught only by the gate's rule that the flow must have reached the archive.
- Two agent runs per mode and a short flow make the cost figures indicative.

Recommendation and owner decision. The format and the commands are workable: commands that own the transitions and hand out guidance with a receipt, one signed in-toto Link attestation per step in a DSSE envelope, the chain through the materials, plain DSSE with `node:crypto` in the core, named operations for effects, judge steps on the decision records, and a gate that reconciles the log with the repository and runs from a pinned package. Add `sigstore` only as an optional CI step. But criterion 3 against a key holder and the trust list, and criterion 5 for output tokens and on a complete flow, were not met, so the rule in [the proposal](proposal.md) to build only when all five hold was not satisfied. The owner decided on December 20, 2026 to investigate further before the architecture is bound: the next round tests signing without giving the actor the key and pins the trusted keys and the flow definition outside the project, and measures tokens and cost on a complete flow. Decision 061 stays proposed and is revised to match these decisions: the gate reports and enforcement is the project's choice (Decision 047 stands); trusted keys and the flow definition are pinned outside the project; signing gives tamper evidence against edits and key custody is open; and Automa commands may wrap OpenSpec-owned steps and hand out guidance, amending Decisions 058 and 060. Hold the signing key outside the actor in any setting that needs protection against forgery, and state in the guide that a solo project with a local key gets tamper evidence against edits, not against its own key. The design goes into the architecture in milestone 6.3 and the commands into 6.4 after that investigation.
