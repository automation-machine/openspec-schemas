---
type: decision
category: product
status: superseded
---
# Apply clear writing and diagram guidance across agent-authored text

Superseded on December 20, 2026 by [Decision 068: Clear writing and diagrams in everything an agent writes](068-clear-writing-and-diagrams-in-everything-an-agent-writes.md).

## Context

Agent-authored text often becomes long, overly technical, or dependent on unexplained references. Readers need to understand a change without reading the conversation that produced it. This applies to proposals and pull-request descriptions as well as documentation files.

## Decision

Apply the same writing and diagram guidance to all text an agent creates or edits: plain-text files, Markdown, proposals, specs, tasks, code comments, docstrings, commit messages, pull-request descriptions, user-facing messages, and conversational replies. The rules apply throughout the workflow, beyond the documentation directory or a particular artifact.

Lead change descriptions with the problem, resulting behavior, and practical impact. Use plain language and concrete examples. Explain unfamiliar terms and include technical details where they help explain behavior, constraints, risks, or tradeoffs. Give references descriptive link labels, such as "ADR-025: Keep exports synchronous", and explain their relevance when needed.

Keep the main explanation brief, state each fact once, and link to supporting detail. Remove filler and repetition while preserving requirements, acceptance criteria, important exceptions, and required artifact sections. Preserve machine-readable syntax and exact identifiers. Include relevant validation and limitations in pull-request descriptions. Review clarity and brevity before finishing; do not impose fixed word limits.

Check documented defaults, allowed inputs, and examples against the implementation and accepted requirements of the project being changed. Exercise the examples and boundary values covered by a claim. Correct contradictions before finishing; describe unspecified or unverified behavior as such instead of promising an outcome. Measurement claims follow [008: Treat evidence as core without overstating what it proves](008-evidence-is-core-and-has-explicit-limits.md).

Apply [011: Prefer Mermaid for diagrams and plain text for file trees](011-mermaid-and-plain-text-diagrams.md) across the same scope, including pull-request descriptions. Use diagrams when they improve understanding and plain text where it suits the content or rendering environment better.

## Consequences

Adapt the rules to the reader and format. Code comments explain intent, constraints, or surprising behavior instead of restating the code. Commit messages summarize the concrete change, with rationale or consequences in the body when useful. Use diagrams only where the format supports them and they improve understanding. Preserve code behavior, structured data, required syntax, and exact identifiers.

Repository agent instructions and every delivery artifact instruction share this guidance, including the implementation stage. The workflow guide explains it to users. Humanizer remains required for this repository's user guides; consumers do not need that skill to receive the schema's writing guidance.

Schema instructions guide agents while they use the workflow. They do not enforce writing quality or automatically govern unrelated agent sessions or external PR tools. Disabling a documentation facility does not disable the general writing rules; Mermaid-specific guidance still respects its feature flag.

[Round 011: Characterization retry and combined TDD boundary](../testing/cli-trials/result-011.md) retained unsupported spreadsheet motivation despite passing formatter tests. Shared writing instructions now require grounding problem claims in the request, inspected sources, or observations, and labeling unverified hypotheses. This clarifies the existing factual-review rule; a compatibility disclaimer does not substantiate an invented project problem.

The [learnings and writing review](../testing/knowledge-writing-trial/result-002.md) also found broken relative links in a proposal. Shared instructions require resolving local links from the containing document, checking existing targets and fragments with available tools, and describing future files as planned paths. A request for an option is sufficient motivation; agents must not attribute inferred consumer problems to the requester. These clarify the existing validation and factual-review rules without adding a universal CLI link validator.

[Round 013: Repeated delivery and discovery trials on 0.1.0](../testing/cli-trials/result-013.md) found factual errors despite passing product checks. Shared guidance now separates accepted contracts from observed runtime behavior, requests counterexample probes for inferred input restrictions, identifies representation boundaries, and names what each executed check establishes. These clarify factual review rather than change accepted product behavior or guarantee agent compliance. [Round 014: Host interruption diagnosis and factual-writing follow-up](../testing/cli-trials/result-014.md) records follow-up evidence and limits.

The [0.2.0 checkpoint follow-up](../testing/release-020-agent-checkpoint-001-follow-up.md) clarifies universal output claims against supported caller content containing the same pattern and preserves the requirement to ground motivation. These are instruction refinements under the existing factual-writing contract; their effect on fresh agent behavior is unobserved.
