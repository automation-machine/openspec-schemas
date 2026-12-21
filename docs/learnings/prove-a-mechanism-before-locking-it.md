---
type: learning
status: verified
scope: [docs/architecture, docs/flows, src, openspec/changes]
lastVerified: 2026-12-21
source: The changes establish-the-change-flows and design-the-trace-and-flow-check, milestones 6.1 and 6.3 of the change engine plan
---
# A mechanism is proven against hard cases, reviewers and real agents before it is locked

## Situation and observation

In milestone 6.1, five of 21 recommended target choices failed a review, because they had been reasoned out and not tried. Milestone 6.3 instead built a prototype and kept changing it until it held. It took six iterations, and each kind of check found faults the others missed:

- **Scripted cases** play one to three developers, including hostile ones, and state the expected answer for each case before it runs. They catch regressions between iterations.
- **One adversarial reviewer in a clean context,** resumed after each iteration, wrote its own cases to break the prototype. It broke the second to fifth iterations in 8, 7, 2 and 2 places, and found the last false alarm in the sixth.
- **Agent runs on three hosts** (Claude Code, Codex CLI and OpenCode) were told about the task and never about the mechanism. Every round found something no script had: steps skipped or repeated, Automa's own files counted as work, a product fault in plan approval, and a disagreement between two checks.

Accepting only what is ready also helped. The flows of today were accepted in 6.1 while their targets stayed drafts until 6.3 had proven the mechanism under them.

## Evidence and correction

The design of the trace was locked on December 21, 2026, after 56 scripted cases, five reviews and tracked changes landed by all three hosts. The method:

1. Write the hard cases and their expected answers first, as a script.
2. Run them on every iteration, and add every new fault as a case.
3. Have the same clean-context reviewer attack each iteration until it recommends locking.
4. Run real agents on several hosts without mentioning the mechanism, and agree the budget with an Automa maintainer before the first run.
5. Lock only then, with the remaining limits written down.

Limit: agent runs cost money and take time. Use them for changes to a workflow or to what an agent must do, as [the rules for validating Automa](../testing/agent-evaluation.md#when-to-run-trials) say, not for every small change.

## Maintenance

Verified on December 21, 2026 against milestones 6.1 and 6.3. Check again after milestone 6.4, and move the method into the agent evaluation rules if it holds for building as well as designing.
