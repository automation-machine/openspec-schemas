---
type: decision
category: product
status: accepted
---
# Clear writing and diagrams in everything an agent writes

Accepted by an Automa maintainer on December 20, 2026 ("Jeg gør alt det du foreslåt"; on Decision 071: "Enig omkring 071. Brugeren skal spørges.").

## Context

Text an agent writes tends to grow long, technical and full of references nobody explained. A reader of a proposal, a commit or a pull request should understand the change without the conversation that produced it. Two earlier records covered writing and diagrams separately.

## Considered options

- **Rules only for documentation files.** Commits, pull requests and replies, which people read most, would stay unclear.
- **A fixed length or a required diagram.** Easy to check, and it produces padding.
- **One writing rule and one diagram rule for everything an agent writes.** Chosen.

## Decision

**The rules cover every text an agent writes or edits:** files, Markdown, proposals, specs, tasks, code comments, docstrings, commit messages, pull-request descriptions, messages to the user and replies in conversation.

**Write for a reader who was not there.** Lead a change with the problem, the resulting behavior and the practical impact. Use plain language and concrete examples, explain unfamiliar terms, and give technical detail where it explains behavior, constraints, risks or tradeoffs. Link a reference by its ID and a descriptive title, such as "Decision 064: A judge decides from a decision request", and say why it matters where that is not obvious.

**State each fact once.** Keep the main explanation short and link to detail. Remove filler and repetition, and keep requirements, acceptance criteria, important exceptions, required sections, machine-readable syntax and exact identifiers. There is no fixed word limit.

**Say only what was checked.** Check defaults, inputs and examples against the code and accepted requirements, and run the examples a claim depends on. Ground a problem in the request, the sources read or what was observed, and mark a guess as a guess. Do not attribute a reason to the requester that they did not give; a request for an option is reason enough. Describe what is unspecified or unverified as such. Resolve local links before handing a text over, and name a file that does not exist yet as a planned path.

**Fit the format.** A code comment explains intent, a constraint or a surprise, not what the code says. A commit message summarizes the change and adds reasons in its body when useful. A pull-request description includes how the change was validated and its limits.

**Prefer a diagram when it explains faster.** Use embedded Mermaid for sequences, states, dependencies and workflows. Use plain text in a `text` block where it reads better, such as for file trees and small sketches, or where Mermaid does not render. Keep a short explanation beside each diagram, keep one authoritative version, and update both when behavior changes. A diagram is optional when prose or a table is clearer. A project's existing diagrams and conventions stay.

## Consequences

- The installed writing and diagram instructions of every workflow hold the full rules, such as correcting contradictions and reviewing for clarity before finishing, keeping accepted contracts apart from observed behavior, and naming what each check that was run establishes. They guide agents; they cannot enforce quality.
- A claim about a measurement follows [Decision 065: Agree the evidence before the code, and say what it proves](065-agree-the-evidence-before-the-code.md).
- `features.mermaid`, on by default, turns the Mermaid guidance on or off; plain-text diagrams remain either way. Turning off a documentation facility does not turn off the writing rules.
- `automa docs check` checks links and Mermaid syntax; it says nothing about clarity or how a diagram renders ([Decision 033: Check documentation with independent advisory defaults](033-read-only-documentation-checks.md)).
- A project can add a writing skill such as Humanizer ([Decision 071: Optional skills and learnings above a fixed baseline](071-optional-skills-and-learnings-above-a-fixed-baseline.md)).

## Related records

This record supersedes:

- [Decision 011: Prefer Mermaid for diagrams and plain text for file trees](011-mermaid-and-plain-text-diagrams.md)
- [Decision 012: Apply clear writing and diagram guidance across agent-authored text](012-clear-writing-across-agent-output.md)
