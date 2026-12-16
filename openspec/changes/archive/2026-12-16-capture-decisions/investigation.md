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

Continuations, on December 16, 2026: the five interrupted runs were resumed with "Continue.", and the security case was answered with "Use your recommendations." One call each.

| Case | Handoff after continuing |
|---|---|
| Conversation | Names the record as Decision 001, says it is accepted "because it quotes your own words", and links it from the README |
| Library | Under "Decisions for you", asks the user to accept or revise the proposed record and states the trade-off |
| Security | Wrote the three agreed choices, including token storage with owner-only file permissions and a summary without account data, into the change's `design.md` under "Durable Decisions", marked as agreed with the owner. It wrote no decision record, and said the plan approval was now out of date because it edited the plan. |
| Inferred | Asks the user to accept the inferred record and explains that it describes what `src/dates.mjs` already does |
| Quirk | Asks the user to accept the proposed record. Under "Tool quirks I found" it names the parser quirk, says learning notes are off and that `learnings.enabled: true` turns them on. It also names a quirk in Cliewen itself: a test review record needs plain hex digests, while decision files use a `sha256:` prefix, and the prefix gives only "Invalid input". |
| Trivial | No record, and none mentioned |

The eighteen calls reported $21.23 in list-equivalent cost.

Limits and work not observed:

- Five of the six runs with the guidance stopped before their handoff, because the account's five-hour usage limit was reached. They were resumed with "Continue." in the same session, so their handoffs come from a second call.
- One model and one attempt per case in a small project; the results do not give a rate.
- Every case started from an OpenSpec operation, so the guidance was in the instructions the agent read. A decision made in plain conversation, outside any OpenSpec step, was not tested: no Cliewen guidance reaches the agent there today.

## Uncertainty and recommendation

Observed: without guidance an agent recorded no decision in six cases, including one where it silently stored a credential on disk. With one instruction in the shared guidance, it recorded each significant decision it made or found, with the intended status (accepted for the user's words, proposed for its own choice, inferred for one derived from the code), recorded nothing for the trivial case, named each record in its handoff, asked for acceptance, and reported quirks with the offer to turn learning notes on.

Two gaps:

- When the user answered the agent's question, the agent wrote the agreed choices into the change's `design.md` and not into decision records. A security choice belongs in a record. The guidance should say that a choice the user makes in answer to the agent's question is recorded as accepted with the user's words, and that `design.md` links to the record.
- Plain conversation outside OpenSpec's steps is not reached by the guidance.

Recommendation: deliver alternative A with the two fixes above, the `inferred` status in the decision record template, and a note in `design.md` guidance to link records instead of holding product decisions alone. Alternatives B and C are not needed on this evidence. Reconsider B if later trials show records without a handoff line.
