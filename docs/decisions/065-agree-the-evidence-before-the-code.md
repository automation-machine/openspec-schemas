---
type: decision
category: product
status: accepted
---
# Agree the evidence before the code, and say what it proves

Accepted by an Automa maintainer on December 20, 2026 ("ja, jeg accepterer").

## Context

Agents produce plausible code faster than people can review it, and a passing test says little if it checks the wrong behavior. The vision says code is generated from evidence: what must be shown is agreed before the code is written, and the evidence decides whether the code is accepted. Four earlier records covered test types, what evidence proves, test quality and the order of work. One of them read as if evidence comes last.

## Considered options

- **Test-driven development as a rule.** Tried and removed: the order in which test and code were written cannot be shown afterwards, and it does not show that a test examines the right behavior.
- **Tests after the code, checked by count.** A number of passing tests proves nothing about what they assert.
- **Agree what must be shown first, then check evidence against it.** Chosen.

## Decision

**What must be shown is agreed before implementation.** The plan states each acceptance criterion with the positive, negative and boundary cases that matter, and which observations would support acceptance. Test code need not exist yet. The plan is refined when new information changes the requirements.

**Work proceeds in small verified steps.** Each task has a concrete verification and a completion check before the next starts. Tests may be written before, with or after the code. Documentation work uses checks that fit it, such as running examples or checking links.

**Evidence is on by default, and four things are kept apart:**

| Question | Who answers |
|---|---|
| Linkage: is each acceptance criterion linked to a test of the declared type? | A command |
| Execution: what happened when the test ran? | A command |
| Freshness: was that the revision under review? | A command |
| Sufficiency: does the test show the behavior? | A judge |

Missing, failed, skipped, pending and manual outcomes stay what they are. Missing setup never counts as passing, a pending outcome needs a reason, and a check can be run so that pending outcomes fail it. Adapters export results in one format whatever test framework a project uses.

**Evidence comes from the implementation and is bound to one revision.** It is collected after implementation, with documentation and result notes finished first, and it is checked before archive, as Decision 008 said. Since acceptance comes before archive, that means before a judge is asked to accept, which is new in this record. It is bound to the clean final commit: any later commit, including one that changes only documentation, needs fresh evidence. The installed closure guidance collects fresh evidence after the archive, because the archive is a new commit; where exactly collection sits is settled when the evidence workflow is drawn in milestone 6.1. A report for one change does not hide failures elsewhere in the run.

**Tests are checked for whether they can fail.** The actor reviews assertions and uses controlled faults, mutation checks or observed failures, and looks at why a test failed: a syntax error shows nothing about the assertion. Coverage of cases, effectiveness of assertions and the lifecycle of tests are three settings, each `off`, `review` or `enforce`, with `review` as the default. `enforce` makes incomplete or invalid review records, and an unmet minimum of cases, an error; it does not judge the tests. Distinct cases are counted against a minimum per category that the project can change, and an exception carries a reason that says what it covers.

**Tests follow accepted behavior.** Tests are reviewed against the accepted requirements, not against what the implementation happens to do. A valid test survives refactoring, changes when accepted behavior changes, and is retired only when its acceptance criterion is retired. An obligation shared with another active criterion stays, and so does historical evidence.

**A project names its own test types.** `Unit`, `Integration` and `E2E` are the defaults; a project replaces them in `testing.types` with its own names and what each establishes, and Automa does not translate a project's types into the defaults. A spec declares the type a criterion needs, and one type does not stand in for another.

**Investigation is not evidence of product behavior.** A Discovery change leaves findings, and invents no acceptance criteria or test results. A measurement that does not observe what it claims leaves that quantity unmeasured.

## Consequences

- A judge accepting a result can see which criteria have evidence for exactly that revision, and what remains a matter of judgment.
- Automa never claims that tests are sufficient. That stays the judge's call, whoever the judge is.
- The evidence report is not yet part of the trace of a run; linking the two is open ([the investigation that defined the heart of Automa](../../openspec/changes/archive/2026-12-20-define-the-heart-of-automa/investigation.md)).
- The evidence workflow is one of the flows drawn in milestone 6.1 of [the change engine plan](../plans/change-engine.md); the steps here are checked again when it exists.

## Related records

This record supersedes:

- [Decision 003: Use familiar test types and preserve project definitions](003-project-defined-test-types.md)
- [Decision 008: Treat evidence as core without overstating what it proves](008-evidence-is-core-and-has-explicit-limits.md). Its sentence that evidence "cannot be an existence prerequisite for starting implementation" still holds: what is agreed first is what must be shown, and the evidence itself comes from the implementation.
- [Decision 017: Separate test coverage, effectiveness, and lifecycle review](017-test-quality-and-lifecycle.md)
- [Decision 019: Use spec-driven development with evidence-first verification](019-evidence-first-verification.md)

[The evidence contract](../testing/evidence.md) and [the test quality reference](../testing/test-quality.md) hold the formats and commands.
