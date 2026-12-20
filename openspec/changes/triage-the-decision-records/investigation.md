# Investigation

## Alternatives

Three ways to handle the old records were compared.

| Alternative | What a reader meets afterwards | Cost |
|---|---|---|
| Edit every record in place to say Automa | 62 records, the same overlaps, and history that no longer matches what was decided at the time | Conflicts with Decision 049, which keeps the old text |
| Leave everything and add records only for new choices | 62 records plus new ones; the reader still cannot tell which bind Automa | None now, and the confusion grows |
| Replace groups of old records with one Automa record each | About 30 current records; the old ones are marked superseded and stay readable as history | Thirteen new records to write and accept |

The third was used for the triage below.

## Sources and observations

Read on `main` at commit `d141a02`: the decision section of all 62 records and [the decision index](../../../docs/decisions/README.md).

- 36 records name Cliewen. The name alone is no reason to replace a record: Decision 049 keeps old records as they are.
- 35 records fall into 13 subjects, with two to four records each.
- 18 records hold a single choice that still binds Automa.
- 3 records describe one-time events whose work is finished.
- 5 records are already superseded, and 1 is proposed.

## Experiments

No experiment was run. The method was reading and grouping; the result is the four tables below. The working titles are proposals.

### Replace with a new Automa record (35 records, 13 new records)

| New record, working title | Replaces | Why one record | Waits for milestone 6.1 |
|---|---|---|---|
| A. Build on a change engine through its hook points | 023, 037, 042, 045 | All four say what OpenSpec owns, what Automa owns and where Automa attaches. Decision 062 adds the lifecycle hooks. | No |
| B. Three workflows from one shared base | 001, 002, 015 | They describe the Delivery, Discovery and Combined schemas and their shared base. | Yes: the schemas are the change flows |
| C. Agree the evidence before the code | 003, 008, 017, 019 | Test types, what evidence proves, test quality and evidence-first verification are one approach. | No |
| D. Acceptance IDs belong to capabilities | 005, 029 | Allocation and its optional coordination in a team. | Partly: the ID lifecycle is a flow |
| E. A judge decides from a decision request | 026, 036 | What a request holds, who may answer, and that review stays useful without extra gates. | Partly: the request lifecycle is a flow |
| F. Durable documentation in known places | 006, 007, 025, 044 | Where vision, goals, decisions and product context live, and that existing paths are preserved. | No |
| G. Clear writing and diagrams in everything an agent writes | 011, 012 | One writing rule and its diagram rule. | No |
| H. Automa owns only what it installed | 014, 016 | Ownership of installed files, recovery, and the boundary to maintainer tooling. | Partly: installation is a flow |
| I. Supported Node and OpenSpec versions | 032, 048 | Two minimum versions; Decision 062 raises OpenSpec to 2.3. | No |
| J. Select focused context by default | 030, 031 | The second record only changes the default of the first. | No |
| K. Optional skills and learnings above a fixed baseline | 020, 051 | Both say Automa works without add-ons and uses them when enabled. | No |
| L. Validate Automa with deterministic tests and targeted agent trials | 009, 018, 022, 041 | Four records on how this repository tests Automa; Decision 022 already replaced parts of 009 and 018. | No |
| M. Publish the guide at the organization address | 010, 027 | Where user documentation is published. The addresses changed with the rename. | No |

### Stands as it is (18 records)

| Record | Still binds Automa because |
|---|---|
| 024 Use optional prototypes to resolve consequential uncertainty | The user chooses a prototype; unchanged. |
| 033 Check documentation with independent advisory defaults | `automa docs check` works this way. |
| 034 Inspect required CI checks without changing integration policy | `automa ci inspect` works this way. |
| 040 Keep plans in the repository and collect ideas in one inbox | The plan lives in the repository. See the conflict below. |
| 046 Export accepted specs when a team leaves OpenSpec | Confirmed by the owner on December 20, 2026. |
| 047 Follow OpenSpec: report and guide, and leave enforcement to the project | The flow check reports. |
| 049 Rename Cliewen to Automa | The names in use. |
| 050 Record product decisions as decision records | Unchanged. |
| 052 Make every part of Cliewen configurable | Unchanged. |
| 053 Make every feature look the same in every agent | Unchanged. |
| 054 User documentation describes the current release | Unchanged. |
| 055 Name active changes in plain text | Unchanged. |
| 056 Cleanup removes only what it can prove is finished | Unchanged. |
| 057 Make flows the backbone of Automa | Written for Automa. |
| 058 Keep OpenSpec a replaceable change engine, and track its versions | Written for Automa. |
| 059 Develop Automa with Automa, with the same experience as its users | Written for Automa. |
| 060 Stay ignorant of who does the work | Written for Automa. |
| 062 Record every run at the change engine's hook points and check it against the repository | Written for Automa. |

### History (3 records)

| Record | Why it is history |
|---|---|
| 021 Ship 0.1.0 first and use a direct transition | The release happened. |
| 028 Prioritize OpenSpec 2 and configurable project improvements | An order of work that is done. |
| 035 Consolidate Cliewen into this repository as a change engine | The consolidation is done; the open migration work is milestone 7 of the plan. |

These would get the status `superseded` with a note that the work is complete, because the record format has no status for history.

### Already settled (6 records)

Decisions 004, 013, 038, 039 and 043 are superseded. Decision 061, on signing the records, stays proposed until the unsigned trace is in the product.

### Conflicts with the vision or Decision 062

| Record | Sentence | Conflict | Proposed handling |
|---|---|---|---|
| 037 | "the CLI refuses to bind or answer a request that does not fit, and `decision check` fails an integration" as enforcement | Decision 047 says Automa reports and the project enforces. | Record A states it the way Decision 047 does. |
| 040 | "The judge changes it directly, and Git history records the change" | Under Decision 062 a direct change leaves a record with its reason. | A plan edit is a direct run like any other; no exception. |
| 044 | "installation creates neither" and specs and goals are not linked | Amended on December 20, 2026: adoption drafts what is missing, and a change may link to its goal. | Record F carries the amended text. |
| 042 | "Cliewen does not add, skip or reorder phases" | Holds. The direct route is not an OpenSpec phase, so the record must say that the direct route runs outside OpenSpec's lifecycle. | Record A says so. |
| 060 | Names Git hooks among the core mechanisms | Decision 047 says Automa installs no Git hook. | A one-line amendment to 060; it otherwise stands. |
| 008 and 019 | Evidence is "collected after implementation" | The vision says code is generated from evidence: what must be shown is agreed first. Decision 019 already says so; Decision 008 reads as if evidence comes last. | Record C leads with the agreement before the code. |

## Uncertainty and recommendation

Recommended: accept the grouping, write the new records in the order below, and mark each old record superseded as its replacement is accepted.

1. **A, E, C and F first.** They carry the heart: the change engine boundary, the judge, evidence, and where intent lives.
2. **G, I, J, K, L and M next.** They are small and do not depend on a flow.
3. **B, D and H last,** after their flows are drawn in milestone 6.1.

What is uncertain:

- **The triage read decision sections, not whole records.** A consequence or an amendment further down a record may hold a choice that a new record must keep. Each rewrite reads its old records in full.
- **Whether L and M are decision records at all.** They are choices about how this repository is run. They are kept because the repository conventions point to Decision 022, and because the project is also Automa's first user.
- **The history group.** Marking finished work `superseded` is a stretch of that status. The alternative is to leave the three records as accepted with a note that the work is complete.
- **Thirteen is a proposal.** The owner may merge further, for example G into F, or keep some old records standing.
