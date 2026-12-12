# Investigation

The owner answered D1 to D6 of the [proposal](proposal.md) with option A on December 12, 2026. This investigation checks those choices against OpenSpec and the existing documentation check. One of them, D3, does not work as proposed.

## Alternatives

| Question | Options compared | Finding |
|---|---|---|
| Where the vision lives (D1) | `docsRoot/vision.md`; the README or another existing source | One known file works with the existing documentation check, which reads `docsRoot` by default. The Go tool used the same address, `docs/vision.md`. |
| How goals are stored (D2) | one file per goal with a slug name; one `goals.md`; numbered goals with status | One file per goal gives each goal a stable path to link to. The Go tool's goals had three sections: who wants it, why, and what success looks like. |
| How a spec and its goals are connected (D3) | a link in the spec's `## Purpose` (A); metadata OpenSpec does not define (B); a link from each goal to the specs that serve it (C, new); the goal's name in plain text in the Purpose (D, new) | A fails in OpenSpec 2.1.1, see Experiment 1. C works with the existing check and touches no spec. |
| What Cliewen checks (D4) | nothing new; a form check | Nothing new is needed if D3 uses C, because the documentation check already verifies links under `docsRoot`. |
| Keeping the existing system | guidance only, as in Decision 025 | Leaves no place to look, which is the problem the proposal states. |

## Sources and observations

- [Decision 025](../../../docs/decisions/025-product-intent-and-user-journeys.md) and the permanent [product-context spec](../../specs/product-context/spec.md): separate goal documents stay optional, and routine work needs no goal record. Vision and goal files in a known place are compatible with this as long as they stay optional for adopters.
- The Go tool at commit `de3c3c8`: `docs/vision.md` (`VIS-001`, status `draft`, provenance `inferred`) has sections for what the product is, whom it serves, the problem, what it is for, in and out of scope, and constraints on direction. Its 30 goals under `docs/goals/` each say who wants it, why, and what success looks like. Capabilities name their goal in a required `goal:` frontmatter field.
- `src/documentation.ts`: with `documentationChecks.roots` empty, `docs check` reads only `docsRoot`. In this repository it read 231 files under `docs/` and none under `openspec/specs/`.
- The archived [acceptance delta spec](../archive/2026-12-12-add-candidate-bound-acceptance/specs/change-acceptance/spec.md) wrote decision references in its Purpose as plain paths, not links. The new permanent spec got that Purpose verbatim.
- Sources for this repository's own draft vision and goals (D5): the [README](../../../README.md), the Goal and Riskiest assumption sections of [the change engine plan](../../../docs/plans/change-engine.md), [Decision 035](../../../docs/decisions/035-consolidate-into-one-change-engine-repository.md) and the [Cliewen mapping](../../../docs/cliewen-mapping.md).

## Experiments

**Experiment 1: a goal link in a spec's Purpose.** Method: a disposable Git repository with OpenSpec 2.1.1 from this repository's `node_modules`, a permanent spec `demo` and a goal file `docs/goals/fast.md`. Change `c1` had a delta for `demo` with a new `## Purpose` containing a link and one MODIFIED requirement. Change `c2` added a new spec `fresh` whose Purpose linked to the goal relative to the delta file. Both validated and were archived with `openspec archive --yes`.

Observed:

- `demo` kept its original Purpose. The archive applied the MODIFIED requirement and silently ignored the delta's Purpose, so a change cannot add a goal link to an existing spec.
- `fresh` got the delta's Purpose verbatim. Its link, written relative to `openspec/changes/c2/specs/fresh/`, now pointed two directories too far up from `openspec/specs/fresh/`, outside the repository.

**Experiment 2: what the documentation check sees.** Same repository. With `documentationChecks.roots: [docs, openspec/specs]` and `links: enforce`, `docs check` reported the broken link in `fresh` as `docs-link-unchecked` ("outside safe readable scope"), not as a broken link. With the default roots and a goal file linking to both specs (`../../openspec/specs/demo/spec.md`), the links category passed.

Limits: one OpenSpec version (2.1.1); the check's "checked" count in Experiment 2 was 1 for a file with two links, so the count may be per file rather than per link, which was not investigated further. No agent trial was run.

## Uncertainty and recommendation

D1, D2, D4, D5 and D6 hold as chosen. D3 must change, because OpenSpec ignores Purpose in a delta for an existing spec and copies a new spec's Purpose with links that then point to the wrong place.

**Recommendation for D3: option C.** Each goal file lists the specs that serve it, with links such as `[change acceptance](../../openspec/specs/change-acceptance/spec.md)`. Spec paths do not move, the links live under `docsRoot` where the documentation check already reads them, and no spec or OpenSpec format changes. An agent that starts from a spec finds its goals by searching `docs/goals/` for the spec's name. A change that adds a capability updates the goal file as part of its documentation, before acceptance.

Option D, the goal's name in plain text in a new spec's Purpose, would also survive the archive, but it cannot be added to existing specs either and nothing checks it. It could complement C later if agents turn out to need the pointer inside the spec.

Remaining uncertainty: whether agents actually search `docs/goals/` from a spec without being told; the guidance must tell them. Whether a future OpenSpec version applies Purpose deltas is unknown; C does not depend on it.
