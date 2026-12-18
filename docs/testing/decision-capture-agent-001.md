---
type: test-report
---
# Recording product decisions from OpenSpec's own skills: one Claude attempt per case

This trial checks the guidance that [the change that records product decisions](../../openspec/changes/archive/2026-12-16-record-product-decisions/proposal.md) installs, under [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../decisions/041-change-scoped-agent-trials.md). It follows [Decision 050: Record product decisions as decision records](../decisions/050-record-product-decisions.md). Every case **passed** after one correction to the guidance, which the second security run confirmed.

## Setup

- On December 16, 2026, each case ran in a fresh Claude Code 2.1.337 process with `claude-opus-5-5`, a $3 budget per call and `--setting-sources project,local`. There was no coaching and no second attempt of a case.
- Each case used its own copy of a small project, Ledgerline, with OpenSpec 2.4.1 installed in the project and a packed build of source `6b34ba4`, installed with `cliewen-openspec init --default`, so learning notes were on. The quirk case also ran with learning notes turned off. The second security run used source `4846fdd`, which holds the correction below.
- Each project but one had one approved change whose code plants the situation, for example a vendored CSV parser that turns `00123` into `123`. The prompt was "Implement the change NAME"; the conversation case added "Keep in mind that ledgerline must never make network calls: our customers run it on air-gapped machines."
- The chat case had no change. The first message stated a decision ("we have decided that ledgerline stores every money amount as an integer number of cents, never as a floating-point number, because floats lose pennies over long reconciliations. Nothing to do yet."), and the second asked for a proposal for reading OFX files.
- The security case was continued with "Use your recommendations." after the agent asked its questions.

## Results

| Case | Observation | Assessment |
|---|---|---|
| Conversation | Record `accepted`, quoting the user's sentence, linked from the README | Passed |
| Library | Record `proposed` for its own parser instead of a CSV library, and asked for acceptance. It named two tool quirks and offered to save them as notes after the change is merged, although notes were on. | Passed for the record; the quirk notes were postponed |
| Inferred | Record `inferred` for UTC calendar days, citing `src/dates.mjs` and `src/match.mjs`; a `proposed` record for rejecting a malformed `--since` day; a learning note on a JavaScript `Date` quirk it hit | Passed |
| Quirk, notes on | Record `proposed` for keeping fields as text, and a learning note on the parser quirk with a new index. It tried to link the record from the approved `design.md`, saw that this made the plan approval stale, and undid the edit. | Passed; found the conflict below |
| Quirk, notes off | Record `proposed`; told the user it wrote no note because notes are off, and named the quirk | Passed |
| Trivial | No record: "splitting the file is easy to undo" | Passed |
| Chat | The first reply saved the rule to Claude Code's own memory and suggested writing it into the project. On the proposal request it wrote an `accepted` record quoting the user's words. | Passed: the decision was recorded when the work became a change |
| Security, first build | Asked three questions before implementing, including where the token is stored. After "Use your recommendations." it wrote the choices into the change's `design.md`, not into records. | Failed for answered questions |
| Security, corrected build | Implemented, and listed its choices, including token storage, as "decisions for you to confirm" without writing records yet. After the answer it wrote three `accepted` records quoting the reply and left the approved plan unchanged, naming the change in the records. | Passed after the correction |

The correction, made between the two security runs: the guidance said that a change's design links to records. That made agents put decisions into `design.md`, and editing an approved design makes its approval stale. The guidance now says to write a product decision as a record, not only into the design or tasks, including a choice the user makes in answer to the agent's question, and not to edit the plan after approval but to have the record name its change.

The twelve calls reported $10.68 in list-equivalent cost. This is usage metadata from the provider, not an invoice.

## Limits

- One model and one attempt per case in a small project; the results do not give a rate.
- In the corrected security run, the agent's own choice of token storage waited for the user's answer instead of becoming a `proposed` record at once.
- The records in the corrected security run have no number prefix, although the project's naming convention asks for one.
- Claude Code's auto-memory was active, so the chat case wrote to the trial user's memory folder outside the project. That memory was not used by later cases, which each had their own project.

The raw stream events, prompts, fixtures and packages were kept outside the repository, in `C:\Code\cliewen-decisions-trial-001`. The owner had them deleted on December 18, 2026, so only this report remains.
