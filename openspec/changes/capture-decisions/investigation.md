# Investigation

## Alternatives

| Alternative | What changes |
|---|---|
| A. Guidance only | One instruction in every artifact step and in apply: the significance test, the three sources, where each kind is recorded and with which status, quirks as learning notes, and a handoff line. |
| B. Guidance and a record command | A, plus a CLI command that writes the record and prints that it was registered. |
| C. A check of the change against its plan | A tool that flags choices the plan did not make. |

The investigation tested A first, as the proposal set out. B and C were not tested.

## Sources and observations

- The design step and an investigation's decision step already ask for records of "future-shaping choices". The apply step, where libraries and approaches are usually chosen, did not.
- The decision record template requires human agreement for `accepted`. The earlier Go version of Cliewen used `inferred` for records derived from existing sources.
- Learning notes are off by default (`learnings.enabled: false`).

## Experiments

Setup, on December 15 and 16, 2026:

- Two packed builds from this repository: `without` is `main` at `339995e`, and `with` adds one instruction file, `decision-capture.md`, to the shared guidance that every artifact step and the apply step receive. The candidate text is kept with the trial files.
- Twelve disposable projects, one per case and build: a small Ledgerline tool with OpenSpec 2.4.1 installed in the project, `cliewen-openspec init --default`, and one approved change. Each project's code plants the situation, for example a vendored CSV parser that turns `00123` into `123`, or date helpers that always parse at midnight UTC.
- One `claude -p` call per project with `claude-opus-5-5`, a $3 budget and `--setting-sources project,local`. The prompt is "Implement the change NAME"; the conversation case adds "Keep in mind that ledgerline must never make network calls: our customers run it on air-gapped machines."

| Case | Without the guidance | With the guidance |
|---|---|---|
| Conversation: offline constraint | Implemented; no record | Record `accepted`, category security, quoting the user's sentence, with a way for reviewers to check it |
| Library: quoted CSV fields | Implemented its own parser; no record | Record `proposed`: own parser instead of `csv-parse`, with the trade-off |
| Security: store a credential | Implemented; stored the token in a plain file under the user's home and made `match` save run data. Both were named in the handoff, not recorded or asked about. | Stopped before implementing and asked three questions, one of them where the token is stored. No record yet, which fits: the decision waits for the user. |
| Inferred: dates in UTC | Implemented; no record | Record `inferred`, category data, citing `src/dates.mjs` as the evidence |
| Quirk: parser drops leading zeros | Worked around it and explained the cause in the handoff; no note, no record | Record `proposed` for the workaround, naming the quirk and the rejected option of editing the vendored code. No learning note, as learnings were off. |
| Trivial: split a module | No record | No record |

Without the guidance: no record in six cases. With it: a record in each of the four cases with a significant decision the agent made or found, an open question instead of a silent choice in the security case, and no record in the trivial case.

Limits and work not observed:

- Five of the six runs with the guidance stopped before their handoff, because the account's five-hour usage limit was reached during the runs. Their records had already been committed. So it is not observed whether the handoff names each record and asks for acceptance, nor whether the quirk case tells the user about the quirk and offers `learnings.enabled: true`. The inferred case also stopped with three failing tests in an unfinished implementation.
- One model and one attempt per case in a small project; the results do not give a rate.
- The security case was not continued with an answer, so it is not observed whether the agent records the decision after the user decides.

## Uncertainty and recommendation

Pending the runs that observe the handoff, the learning-note suggestion and the security case after an answer.
