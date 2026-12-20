# Investigation

## Alternatives

Three ways to handle the old records were compared.

| Alternative | What a reader meets afterwards | Cost |
|---|---|---|
| Edit every record in place to say Automa | 62 records, the same overlaps, and history that no longer matches what was decided at the time | Conflicts with Decision 049, which keeps the old text |
| Leave everything and add records only for new choices | 62 records plus new ones; the reader still cannot tell which bind Automa | None now, and the confusion grows |
| Replace groups of old records with one Automa record each | About 30 current records; the old ones are marked superseded and stay readable as history | Ten new records to write and accept |

The third was used for the triage below.

## Sources and observations

Read on `main` at commit `d141a02`: the decision section of all 62 records and [the decision index](../../../docs/decisions/README.md). After an independent review, the records in groups A, B, C, E and F and every record in the conflict table were read in full.

- 36 records name Cliewen. The name alone is no reason to replace a record: Decision 049 keeps old records as they are.
- 27 records fall into 10 subjects, with two to four records each.
- 6 records are about how this repository tests Automa and publishes its guide. The owner said on December 20, 2026 that these read as a plan and not as decisions about the product.
- 17 records hold a choice that still binds Automa and need no change. 4 more stand with an amendment.
- 2 records describe finished one-time work.
- 5 records are already superseded, and 1 is proposed.

## Experiments

No experiment was run. The method was reading and grouping; the result is the tables below. The working titles are proposals.

```mermaid
flowchart LR
  T[Triage accepted] --> B1[Batch 1<br/>A, E, C, F<br/>and the four amendments]
  B1 --> B2[Batch 2<br/>D, G, I, J, K<br/>and the move to maintainer documentation]
  B2 --> F61[Milestone 6.1<br/>flows drawn]
  F61 --> B3[Batch 3<br/>B, and the flow parts of C, D, E, F]
  B1 -.-> J{{Owner accepts each record}}
  B2 -.-> J
  B3 -.-> J
```

Each batch ends with the owner accepting or changing each new record. An old record is marked superseded only then.

### Replace with a new Automa record (27 records, 10 new records)

The last column says whether the record depends on a flow that milestone 6.1 draws. *Revisit* means the choice can be written now and the part about steps is checked again when the flow exists. *Wait* means the whole record describes a flow.

| New record, working title | Replaces | Choices it must carry | Flow in 6.1 |
|---|---|---|---|
| A. Build on a change engine through its hook points | 023 Extend OpenSpec through its conventions; 037 Let OpenSpec own the format and the engine own decisions; 042 Let the OpenSpec lifecycle govern every flow; 045 Attach Cliewen's apply and archive steps to OpenSpec's operations guidance | What OpenSpec owns and what Automa owns; where Automa attaches, including the lifecycle hooks of Decision 062; no setting that duplicates one of OpenSpec's; code that reads OpenSpec's format sits behind one adapter; when work needs a change at all; no ticket-prefix naming. The judge steps at phase boundaries go to E, and the rule for raising minimum versions goes to I. | Revisit |
| B. Three workflows from one shared base | 001 Share project knowledge across a small schema collection; 002 Distinguish the shared base from selectable workflows; 015 Keep combined investigation and delivery behind explicit agreement | The Delivery, Discovery and Combined schemas and their shared base; a combined change may end without delivery and then invents no specs, IDs, tasks or evidence. The approval boundaries of 015 (agreement to implement does not authorize archive, push or a pull request) go to E. | Wait: the schemas are the change flows |
| C. Agree the evidence before the code, and say what it proves | 003 Use familiar test types and preserve project definitions; 008 Treat evidence as core without overstating what it proves; 017 Separate test coverage, effectiveness, and lifecycle review; 019 Use spec-driven development with evidence-first verification | What must be shown is agreed before implementation; linkage, execution, freshness and sufficiency are kept apart; missing setup never counts as passing; three independent policies for coverage, effectiveness and lifecycle; project-defined test types | Revisit: the evidence workflow |
| D. Acceptance IDs belong to capabilities | 005 Let capabilities own persistent AC sequences; 029 Keep local acceptance IDs and offer explicit Git coordination | A capability owns its sequence; numbers are never reclaimed; local by default, shared coordination by choice | Revisit: the ID lifecycle |
| E. A judge decides from a decision request | 026 Make human review useful without routine approval gates; 036 Present every decision point as an explicit decision request | What a request holds; a person, an agent or a policy answers; `ask` or `auto` per point; judge steps sit at phase boundaries (from 042); what each agreement authorizes (from 015); a decision point for flow findings (Decision 062); observations are recorded with who made them | Revisit: the request lifecycle |
| F. Durable documentation in known places | 006 Preserve existing project authorities and document addresses; 007 Keep durable knowledge in lightweight Markdown records; 025 Explain intent and journeys without duplicating specs; 044 Keep the vision and goals in known places | Existing paths, IDs and ledgers are preserved; vision, goals, decision records and product context live under `docsRoot`; the owner states the vision and goals; intent is used to notice drift and scope creep | Revisit: adoption drafts what is missing |
| G. Clear writing and diagrams in everything an agent writes | 011 Prefer Mermaid for diagrams and plain text for file trees; 012 Apply clear writing and diagram guidance across agent-authored text | One writing rule and its diagram rule | No |
| I. Supported Node and OpenSpec versions | 032 Require Node 22.12+ and include the Mermaid parser; 048 Require OpenSpec 2 or newer | The two minimums, with OpenSpec rising to 2.3 for the trace; a release states its minimums before it writes anything (from 023); the Mermaid parser ships with Automa; checking a project never installs or upgrades tools | No |
| J. Select focused context by default | 030 Make focused context selection optional and native-first; 031 Enable focused context selection by default | Native-first selection, guided by default, explicit off preserved | No |
| K. Optional skills above a fixed baseline, and learnings | 020 Add optional project learnings and Humanizer support; 051 Lean on maintained skills above a fixed baseline | Automa works without add-ons and uses them when enabled; learnings are on by default, as Decision 050 already says | No |

### Move to maintainer documentation (6 records)

The owner decided on December 20, 2026 that these are not decisions about the product. Their content moves to the maintainer documentation under `docs/testing/` and to the plan, and each record is marked superseded with a link to where its content went.

| Subject | Records | Content that moves |
|---|---|---|
| How this repository validates Automa | 009 Evaluate fixed agent profiles and start with OpenCode pay-as-you-go; 018 Exercise guides with fresh coding-agent sessions; 022 Use targeted agent trials for major changes and each release; 041 Test the CLI contract on every commit and run agent trials for changed guidance | Deterministic tests on every commit; a targeted trial for a major change; one independently reviewed success per release. `AGENTS.md` links to Decision 022 and is updated with the move. |
| How this repository publishes the guide | 010 Publish user documentation on GitHub Pages during development; 027 Host the introduction and guide at the organization address | Documentation is part of finishing a feature and of accepting a release; one source per explanation. The addresses are in Decision 049. |

### Stands as it is (17 records)

| Record | Still binds Automa because |
|---|---|
| 014 Own generated resources and recover failed installation changes | `init`, `update` and `recover` work this way. It is revisited when the installation flow is drawn. |
| 016 Serve user projects with a clear boundary for maintainer tooling | Automa must work without this repository; the changelog is written for adopting projects; an internal tool becomes a user feature only by a decision. |
| 033 Check documentation with independent advisory defaults | `automa docs check` works this way. |
| 034 Inspect required CI checks without changing integration policy | `automa ci inspect` works this way. |
| 035 Consolidate Cliewen into this repository as a change engine | No long-lived version branch, and the Go tool is archived after migration. It binds until milestone 7 is done. |
| 046 Export accepted specs when a team leaves OpenSpec | The owner confirmed on December 20, 2026 that specs are copied only on migration. |
| 047 Follow OpenSpec: report and guide, and leave enforcement to the project | The flow check of Decision 062 reports and does not block. |
| 049 Rename Cliewen to Automa | It holds the names in use and the rule that old records keep their text. |
| 052 Make every part of Cliewen configurable | The vision's projects differ; every step of a flow is a setting. |
| 053 Make every feature look the same in every agent | Automa does not depend on one agent harness. |
| 054 User documentation describes the current release | The guide rewrite in milestone 6.5 follows it. |
| 055 Name active changes in plain text | Closure still moves a change folder on archive. |
| 056 Cleanup removes only what it can prove is finished | `automa cleanup` works this way. |
| 057 Make flows the backbone of Automa | The vision's first point. |
| 058 Keep OpenSpec a replaceable change engine, and track its versions | The vision's replaceable change engine. |
| 059 Develop Automa with Automa, with the same experience as its users | The rule for where a working rule belongs. |
| 062 Record every run at the change engine's hook points and check it against the repository | The heart. |

### Stands with an amendment (4 records)

| Record | Amendment, written in batch 1 |
|---|---|
| 040 Keep plans in the repository and collect ideas in one inbox | It says the judge changes a plan directly, that "Git history records the change", and that "the same principle as Decision 043 applies: the judge's choice needs no record of its own". Decision 043 is superseded. A plan edit becomes a direct run with a record like any other, with no exception. |
| 024 Use optional prototypes to resolve consequential uncertainty | "The user decides whether to undertake a prototype experiment" and "Obtain user agreement". Deciding is the judge's part, so both say the judge. |
| 050 Record product decisions as decision records | A record is accepted when "the user" states, chooses or confirms it. Accepting a decision is the judge's part, so it says the judge. |
| 060 Stay ignorant of who does the work | It names "commands that anyone can run, Git hooks and CI, which run whoever commits or pushes" as core mechanisms, and says recording happens "through Git hooks and CI". Decision 047 says Automa installs no Git hook and ships no CI, and Decision 062 records through Automa commands at the change engine's hooks. Both sentences are corrected. |

### Finished work (2 records)

| Record | Why it is finished |
|---|---|
| 021 Ship 0.1.0 first and use a direct transition | The release happened. |
| 028 Prioritize OpenSpec 2 and configurable project improvements | An order of work that is done; its lasting rules are in Decision 052 and group A. |

They keep the status `accepted` and get a note that the work is complete. `superseded` would be wrong, because nothing replaces them.

### Already settled (6 records)

Decisions 004, 013, 038, 039 and 043 are superseded. Decision 061, on signing the records, stays proposed until the unsigned trace is in the product.

### Who is who

The owner settled the terms on December 20, 2026. They are three roles, and one person can hold all of them.

| Role | Meaning |
|---|---|
| Owner | Someone who owns the product that a project builds, and states its vision and goals. A product can have several owners. |
| User | A developer, typically a person, who uses Automa alone or as a member of a team that all use Automa. |
| Judge | Whoever decides at a control point: a person, a judge agent or a policy. The judge is always the one who decides. |

The roles apply on two levels that must not be mixed up. In this repository the product is Automa: its lead developer is the owner, uses Automa to build Automa, and is the judge of a change such as this triage. In a project that uses Automa, that project's product has its own owners, users and judges, and Automa's owner has no role there.

The new records and the amendments use "judge" wherever something is decided, "user" for the developer who installs, configures and works with Automa, and "owner" for whoever states a product's vision and goals. The installed guidance already uses "the owner" this way. Maintainer text, such as the plan and `AGENTS.md`, says "the owner" for Automa's owner, and a record must make clear which level it speaks about. [The terms of the flow model](../../../docs/architecture/flows.md#terms) carry all three.

### Conflicts with the vision or Decision 062

| Record | Sentence | Conflict | Proposed handling |
|---|---|---|---|
| 007 | "Human agreement is required for acceptance." | The vision says a judge is a person or an agent, and the project decides who may judge. | Record F says the judge of the control point accepts. |
| 026 | "Human involvement follows project policy and concrete need" | The same human-only wording. | Record E speaks of the judge. |
| 008 | Evidence is "collected after implementation" | The vision says code is generated from evidence: what must be shown is agreed first. Decision 019 already says so. | Record C leads with the agreement before the code. |
| 036 | "A fresh installation sets every point to `ask`, except choosing the direct route, which is `auto`" | Choosing the direct route is no decision point since Decision 043, and Decision 062 gives it a record with a reason instead. | Record E drops the route as a decision point and adds the point for flow findings. |
| 037 | "Enforcement happens outside OpenSpec" | Its amendment of December 12, 2026 already says the check stops an integration only where the host requires it. The heading still reads as if Automa enforces. | Record A states it the way Decision 047 does. |
| 042 | "Kept from Decision 038: flows stay fixed in code" | Decision 057 derives the code from the flow definition, and configuration chooses branches. | Record A leaves it out; Decision 057 covers it. |
| 042 | "Cliewen does not add, skip or reorder phases" | No conflict, and one gap: the direct route is not an OpenSpec phase. | Record A says the direct route runs outside OpenSpec's lifecycle. |
| 044 | Vision and goals "stay optional, and installation creates neither", and specs and goals are not linked | Amended on December 20, 2026: adoption drafts what is missing, and a change may link to its goal. | Record F carries the amended text. |
| 040 and 060 | See the table of amendments above. | | |
| 020 | "opt-in project learnings" | Decision 050 turned learnings on by default. | Record K says on by default. |

## Uncertainty and recommendation

Recommended: accept the grouping, write the new records in three batches, and mark each old record superseded as its replacement is accepted.

1. **Batch 1: A, E, C and F, and the amendments to 024, 040, 050 and 060.** They carry the heart: the change engine boundary, the judge, evidence, and where intent lives.
2. **Batch 2: D, G, I, J and K, and the move of six records to maintainer documentation.** They are small.
3. **Batch 3, after milestone 6.1: B,** and a second look at the flow parts of C, D, E and F.

The plan puts this rewrite before the flows so that the flows rest on Automa's own decisions. That works because a decision record states a choice and a flow shows the steps: the choices can be written now, and only record B is mostly steps.

What is uncertain:

- **Each rewrite must read its old records in full.** The review found choices that a working title alone would have lost; the third column now lists them, and it may still be incomplete for the groups that were not read in full (D, G, I, J, K).
- **Specs and goals.** Decision 044 keeps specs and goals unlinked, and the vision says the trace links goals to specs. The amendment allows a change to link to its goal; whether that is enough is open.
- **Links to replaced records.** `AGENTS.md`, the vision and standing records link to Decisions 022, 023, 036 and 042. Each rewrite updates the links to its replaced records.
- **Ten is a proposal.** The owner may merge further, for example G into F, or keep some old records standing.
