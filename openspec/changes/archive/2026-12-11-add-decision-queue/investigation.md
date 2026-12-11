# Investigation

## Alternatives

The alternatives for each choice are compared in the [proposal](proposal.md#decisions-for-the-owner) (D1–D6), where the owner reads them. This file holds the observations behind them. One further alternative applies to the whole change: keep decisions in conversation, as today. It fails Decision 036 outright, because nothing survives the session, so it is not compared further.

## Sources and observations

All Go references point to commit [`de3c3c8`](https://github.com/cliewen/cliewen/tree/de3c3c89d6374cedee68d3c357cd0ff5834680ad), read from a local clone on December 11, 2026. They are a reference for behavior; no code is to be copied.

### What the Go tool's acceptance does

Sources: [`cmd/clue/accept.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/cmd/clue/accept.go), [`internal/accept/accept.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/accept/accept.go), [`internal/accept/approval.go`](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/internal/accept/approval.go), [local acceptance design](https://github.com/cliewen/cliewen/blob/de3c3c89d6374cedee68d3c357cd0ff5834680ad/docs/capabilities/CAP-012-local-acceptance/design.md).

`clue accept <candidate> --base <base> [--check] [--approval FILE]` works in three steps:

1. **Preflight.** Both IDs must be distinct, full lowercase commit IDs. The checkout must be the integration branch at exactly the base, with a clean index and working tree, including untracked files, and no Git operation in progress. The candidate must contain the base. Exactly one change proposal must be introduced between base and candidate. The candidate's files are read from Git objects into a temporary snapshot, never checked out, so Git filters and hooks cannot alter what is validated. `--check` stops here and changes nothing.
2. **Decision.** Either a person types `accept CH-xxx` on an interactive terminal, or `--approval FILE` supplies a recorded decision. Before either, the command prints the change, its title, candidate, base, any human evidence, and the statement that "Git identity and this prompt do not prove human presence".
3. **Integration.** The command repeats the whole preflight and refuses if the summary, branch or tree differs from what was shown. It writes a merge commit from the candidate tree with parents base and candidate, and advances the branch with a compare-and-swap ref update. It never pushes.

The approval record is strict YAML:

| Go field | Meaning | Proposed equivalent |
|---|---|---|
| `type: acceptance-approval` | Record kind | `point` |
| `decision: accept` | The only allowed answer | `answer.option`, any listed option |
| `candidate`, `base` | Full commit IDs | `subject` (D4); milestone 2 adds the base |
| `approved-by` | Declared approver | `answer.by` |
| `approval-source` | Where the approval came from | `answer.via` |
| `statement` | The person's actual words | `answer.statement` |
| `recorded-at` | RFC 3339 time | `answer.at` |

Observed validation rules worth keeping:

- Unknown fields and a second YAML document are refused (`decode` with known fields only).
- Fields that still hold template placeholders (`REPLACE_WITH_…`, `<REQUIRED>`) or are blank are refused.
- The record file is read twice, before the summary is printed and immediately before integration, and integration stops if the bytes differ.
- A record from an older template (`brief-sha256`) and the retired `--brief` flag are refused with a sentence that says why, rather than a generic error.
- Acceptance policy is read from the base commit, not from the working tree or the candidate, so a candidate cannot select a weaker policy for itself.

### Storage

The Go tool keeps the approval file wherever the caller puts it, usually outside the repository, and copies it into the merge commit message under `## Recorded human approval`. The decision is therefore findable only after acceptance, and only by reading commit messages. A rejection leaves no record at all.

This repository already stores tracked YAML records in `.cliewen-openspec/reviews/`. Each record names a `baseline` commit and a SHA-256 digest per input file; for example, `change-check-external-documentation-links.yaml` binds 34 input paths. Uninstall removes only files listed in the installation manifest, so authored records in `.cliewen-openspec/` survive (`planUninstall` in `src/core.ts`).

### Command surface in this repository

`src/cli.ts` groups commands as noun and verb: `ac next`, `ac coordinate`, `docs check`, `ci inspect`, `evidence compose`. The configuration key `features.decisions` already exists and controls architecture decision records under `docs/decisions/`, which is why the proposal uses `decisionPoints` for policy.

### Gaps against Decision 036

| Decision 036 requires | Go tool | This repository today |
|---|---|---|
| Pending request with title, question, options, evidence, risks, recommendation | None; a summary is shown only at the terminal | None |
| One answer command for people and agents | Terminal prompt or approval file, acceptance only | None |
| Answerer and reason recorded | Approver, source and statement, acceptance only | None |
| Binding to exact content | Full candidate and base commit IDs | Review records bind file digests |
| `ask`/`auto` policy per point | Acceptance mode `local` or `pr` only | None |
| Automatic decisions still recorded | Not applicable | None |

## Experiments

### Binding test for the riskiest assumption

**Method:** a throwaway Node script, not product code, ran on December 11, 2026 with Git 2.56.1 on Windows in a new repository outside this one. It modeled option D4-A: a request file in `.cliewen-openspec/decisions/` bound `proposal.md` and `tasks.md` by SHA-256 of their working-tree text, with CRLF turned into LF and task checkboxes normalized. The answer stored a SHA-256 of the request fields, computed over the parsed YAML with keys sorted. The script used the `yaml` package already installed in this repository and also recorded a base commit, to model milestone 2 acceptance.

**Observed results:** all six steps behaved as expected.

| Step | Content bound | Request intact | Base in history |
|---|---|---|---|
| 1. Answer committed on top of the bound content | match | match | yes |
| 2a. A task checkbox ticked | match | match | yes |
| 2b. Bound proposal text edited | **stale** | match | yes |
| 3. Request question edited after the answer | match | **mismatch** | yes |
| 4. Branch rebased onto a moved `main`, no bound changes | match | match | yes |
| 5. Same files copied onto a history without the base | match | match | **no** |

**Conclusion:** committing the answer does not invalidate it, edits to bound content and to the answered request are both detected, and a base commit can be added to the subject without a second mechanism. The stop condition in the proposal was not met.

**Limits and findings for the design:**

- Step 4 passes because the old base is still an ancestor. That is right for proposal approval, but acceptance needs a stricter rule: the recorded base must be the integration tip, as the Go tool requires. Milestone 2 owns that rule.
- Digests depend on how text is read. The test normalized line endings so that Windows checkouts with `core.autocrlf` do not show false staleness. The implementation must fix one rule, either normalized working-tree text or committed blobs as the Go tool reads them, and test it on Windows.
- The request digest depends on a canonical form of the parsed YAML. Timestamps and other scalars must parse to the same values in every reader, so the format should keep them as strings.
- Renaming a bound file makes the answer stale. That is acceptable, because the reader approved content at a named place.
- One tamper case and one content edit were tried; the test does not cover every field or encoding.

## Uncertainty and recommendation

The recommendations are in the proposal (D1–D6), and the owner chose option A for all six on December 11, 2026. The binding test supports D4-A within the limits above. One uncertainty remains: whether agents will write requests instead of asking in chat. Only the planned agent trial can show that.
