# Investigation proposal

## Question and motivation

Can one statechart in XState's machine format, written as YAML, define an Automa flow once, so that the Mermaid diagram and a check of whether a change followed the flow both come from that one definition?

[Decision 057: Make flows the backbone of Automa](../../../../docs/decisions/057-flows-are-the-backbone-of-automa.md) makes flows the source of Automa's documentation and code, and prefers an existing standard for the definitions. It names XState's format as the candidate and leaves the choice to this prototype. Milestone 6.0 of [the change engine plan](../../../../docs/plans/change-engine.md) asks for it.

## Scope and constraints

- Two flows: OpenSpec's lifecycle as a read-only flow, and Automa's change flow for Delivery with its two judge control points and its integration and cleanup branches.
- Prototype files stay in this change folder under `prototype/`. No product code changes and no dependency is added to `package.json`; tools are installed in a temporary directory.
- The traces come from a real change in this repository, `clean-up-after-closure`, read from Git history and its decision records.
- Automa's own concepts (owner, judge, decision point, setting, trace) go into XState's `meta` field, so the definitions remain plain XState.

## Decision criteria and investigation limits

The format is fit when all five hold:

1. Both definitions load in XState 5 without errors.
2. A Mermaid `stateDiagram-v2` generated from each definition passes `automa docs check` and shows the owner of each state and the judge control points.
3. The read-only OpenSpec flow can be compared mechanically with the installed OpenSpec, so a change in OpenSpec's phases is noticed.
4. Replaying the traces of `clean-up-after-closure` through the change flow reaches its final state, and a replay with the acceptance missing, or after the archive, is reported as not followed.
5. Each state's `meta` carries Automa's concepts without the definition losing its meaning in XState or Mermaid.

The prototype covers these two flows only. It does not build `automa flow` commands, does not use Stately's hosted tools, which need an account, and does not test other hosts or agents. If a criterion fails, the recommendation names what to try instead.

## Existing knowledge

- Decision 057 lists the alternatives considered: the CNCF Serverless Workflow specification (YAML, built to run service orchestration), BPMN 2.0 (the business-process standard, XML only) and vendor formats such as Microsoft Agent Framework's declarative workflows. XState's format descends from the W3C SCXML standard, and Stately's tools export it to Mermaid and SCXML.
- [Decision 042: Let the OpenSpec lifecycle govern every flow](../../../../docs/decisions/042-flows-follow-the-openspec-lifecycle.md) names OpenSpec's phases: explore (optional), propose, apply, verify, sync and archive. Automa adds judge steps between phases and Git integration after archive.
- `decision check` already checks one trace: that acceptance came before integration.
