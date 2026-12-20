---
type: learning
status: verified
scope: [docs/flows, flows]
lastVerified: 2026-12-20
source: The change establish-the-change-flows, milestone 6.1 of the change engine plan
---
# A flow gets simpler when a repeated pattern becomes one rule

## Situation and observation

The first versions of the closure flow and the tracked route were too complicated, and the first attempts to simplify them made them worse. Three mistakes repeated:

- **Arrows for a pattern.** Every flow drew its own way back for "the result changed, ask the judge again", and its own review step before a control point. A pattern that recurs in several flows is a rule, stated once.
- **Subflows for their own sake.** Closure was cut into three subflows of two or three steps. A reader had to open four diagrams to follow seven steps. A subflow earns its place only when it is a real process of its own, such as OpenSpec's apply with an Automa step at each of its two hooks.
- **Today drawn from memory.** The tracked route sent Discovery past apply, because that is how recent changes in this repository were done. The schema says otherwise. Drawing today's flow from the installed schemas, guidance and code found the mistake, and also two places where the installed guidance contradicts the acceptance check.

- **A target proposed without checking the product.** Three simplifications that sounded right did not hold: a rule that every return runs apply again, although OpenSpec skips the start hook when every task is done; closing edits before the last record, although they change what the judge accepted; and a check "since last time" with nowhere versioned to remember last time. A review that asked what happens on a user's machine and on a second entry found all three, and the corrections to them did not all hold either. A flow's shape can be settled by drawing and reviewing; the mechanism under it needs a prototype tried against hard cases.

A review in a clean context with one question, "can this step or arrow be removed?", found the first three. A general review for correctness did not.

## Evidence and correction

Today's closure went from seven steps, three ways back and two ends to five steps, one way back and one end. The tracked route's target went from eight steps and six ways back to six steps and two. Fifteen statecharts on eight pages became eight on four. The same sixteen of nineteen changes in this repository's history still replay as followed, so nothing that happens was lost.

The correction is the list under [How to write a flow](../flows/README.md#how-to-write-a-flow). It is the authority; this note records why it exists.

Limit: the rules come from two flows of the change core. The flows of installation, acceptance IDs and the decision request may teach more.

## Maintenance

Verified on December 20, 2026 against the two flows above. Check again when the remaining groups of milestone 6.1 are written; promote any new rule into the README and retire this note if the README then says it all.
