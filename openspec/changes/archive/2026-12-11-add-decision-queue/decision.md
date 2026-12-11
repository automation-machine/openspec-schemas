---
type: decision
status: accepted
outcome: delivery
---
# Outcome and chosen approach

## Recommendation and reasoning

Deliver the decision queue with option A for every choice in the [proposal](proposal.md#decisions-for-the-owner). The owner chose these options. The [binding test](investigation.md#binding-test-for-the-riskiest-assumption) supports the riskiest choice, D4: an answer committed to the repository still matches its content, and changed content or a changed request is detected.

## Approach and alternatives

The owner chose each option in conversation on December 11, 2026. The alternatives and their evidence are in the proposal.

| Choice | Selected |
|---|---|
| D1 Commands | A `decision` group: `decision request --point POINT --subject SUBJECT --from FILE\|-`, `decision list [--pending] [--json]`, `decision show ID [--json]`, `decision answer ID --option OPTION --by NAME --via terminal\|agent\|factory --reason TEXT [--statement TEXT]` |
| D2 Location | Tracked files in `.cliewen-openspec/decisions/` |
| D3 Format | One YAML file per decision, named `<subject>-<point>.yaml` with `-2`, `-3` for repeats. The answer is added to the same file with a digest of the request. Settings stay in `.cliewen-openspec/config.yaml` |
| D4 Binding | SHA-256 per named path, excluding `.cliewen-openspec/decisions/`; the baseline commit is recorded for information |
| D5 Points | The mechanism plus `approve-proposal` |
| D6 `auto` | Valid only for points whose conditions the engine defines; no point in this milestone supports it |

Agreed behavior:

- `decision request` writes a pending request with title, question, options with their effects, evidence, risks, a recommendation with its reason, the bound subject, and who requested it and when. It refuses a point the engine does not define, missing fields, unknown fields, more than one YAML document and unfilled placeholders, as the Go tool's approval record does.
- `decision list` and `decision show` report each request as `pending`, `answered` or `stale`. `stale` is computed when bound content no longer matches, or when the request part differs from the digest stored in the answer. `--json` gives a stable, versioned shape.
- `decision answer` accepts only a listed option. It refuses an already answered request and a stale request. It rechecks the bound content immediately before writing. It records the answerer, channel, reason, the person's statement when given, the time and the request digest, and prints that the answerer's identity is declared, not authenticated.
- `decisionPoints.<point>.policy` in `.cliewen-openspec/config.yaml` takes `ask` or `auto`. A missing point means `ask`. `auto` on a point without engine-defined conditions is refused with a message naming the points that support it, and in this milestone that list is empty. The automatic path writes the same record with `via: policy` and its reason; it is tested internally until milestone 3 brings the first point that uses it.
- For `approve-proposal`, the default subject is the change's `proposal.md`, `decision.md` or `design.md`, `specs/` and `tasks.md`, with task checkboxes normalized.
- The Delivery and Combined schema guidance asks the agent, at proposal approval, to write an `approve-proposal` request and stop. When the person answers in conversation, the agent records the answer with `decision answer`, using the person's own words as the statement. Approval stays advisory: nothing blocks implementation without an answer until milestone 2's CI check exists.
- A flow page documents the queue with a Mermaid diagram that marks the `approve-proposal` point and its `decisionPoints` field ([Decision 038](../../../../docs/decisions/038-documented-fixed-flows-and-one-configuration-file.md)).

Code that reads OpenSpec change directories for the subject paths goes behind one adapter, under [Decision 037](../../../../docs/decisions/037-openspec-owns-format-engine-owns-decisions.md).

## Risks and verification

- **Digests and line endings:** the implementation fixes one rule for reading bound text and tests it with a Windows checkout that uses `core.autocrlf` ([investigation limits](investigation.md#binding-test-for-the-riskiest-assumption)).
- **Request digest stability:** timestamps and other scalars are stored as strings so every reader computes the same canonical form.
- **Two meanings of "decision":** prose says "decision request", and the configuration key `decisionPoints` stays separate from `features.decisions`, which governs decision records.
- **Agents keep asking in chat:** the changed schema text gets an agent trial under [Decision 041](../../../../docs/decisions/041-change-scoped-agent-trials.md). In the trial, a fresh agent reaching proposal approval must write a request, stop, and record the person's actual statement.
- **Contract lock-in:** the JSON shape and the file `version: 1` are what later milestones and external agents build on. Deterministic CLI and JSON tests cover every command, every refusal and each of the binding test's cases on every commit.

Verification: a deterministic test suite for the commands, the file format and the policy reader; `docs check` for the flow page and guide; and the agent trial above. Specs and tasks name the acceptance cases.

## Approval and remaining uncertainty

Recorded agreement: in conversation on December 11, 2026 the owner chose D1–D6 option A and then approved the proposal ("Ja, jeg godkender proposalen"). The approval came after the binding test and this decision were presented.

Accepting this decision authorizes writing specs and tasks and then implementing them. It does not authorize archive, push, a pull request or a release.

Remaining uncertainty: whether agents follow the new guidance. The agent trial will show it.

## Durable record and follow-up

- The new capability `decision-queue` holds the requirements, including the proposal-approval guidance. No existing spec owns the schemas' approval boundary, so no existing capability changes.
- Milestone 2 of [the change engine plan](../../../../docs/plans/change-engine.md) adds the base commit to the subject and requires it to be the integration tip.
- Decision 036 stays the architecture record. No new decision record is needed, because these choices implement it.
