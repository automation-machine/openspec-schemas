# Repository conventions

## Maintainer workflow

Track active work in `openspec/changes/`. Use the installed Delivery schema for understood changes, Discovery for investigation, and Combined for work that needs both. Open proposals as work becomes actionable. Keep accepted behavior in `openspec/specs/` and completed changes in the OpenSpec archive. Record useful lessons from using the installed workflow in the change or the relevant durable documentation.

The people who develop Automa are Automa maintainers. "Owner" means the owner of the product a project builds, the product owner; older documents here say "the owner" for the Automa maintainer, and new text does not. Use the terms in [the glossary](docs/glossary.md), and add a term there before using a new one. This repository develops Automa with Automa, and users who install Automa must get the same experience. Keep the two apart ([Decision 059: Develop Automa with Automa, with the same experience as its users](docs/decisions/059-develop-automa-with-automa.md)): a rule about how work is done belongs in the product, its flows, schemas, installed guidance or CLI; this file holds only what concerns maintaining Automa itself. Drive changes through OpenSpec's workflows and `openspec instructions`, including `explore` for open design conversations, instead of writing change artifacts by hand.

Automa is built around its flows ([Flows: the backbone of Automa](docs/architecture/flows.md)). A change to how Automa works starts as a change to one of its flows.

Everything Automa does must work on a user's machine. Automa reaches a user's project only through what installs with it and is versioned in that project's repository, such as the schemas, the installed guidance and `openspec/config.yaml`, and through commands the user or their agent runs there. Nothing may depend on setup in each clone, such as a Git hook, on access to the user's host, or on this repository.

Design Automa as simply as possible. When a problem appears, first ask whether Automa created it, for example with a special rule, duplicated state or a difference between schemas, and whether OpenSpec has the same problem. Prefer removing that cause over adding exceptions around it, and compare options by how many special rules they leave.

Temporary rules, until the product provides them ([the change engine plan](docs/plans/change-engine.md), milestones 6.1 and 6.4):

- An agent in a clean context, for example `/pr-review`, reviews flows and changes before an Automa maintainer judges them.
- Correct what a review, a test or a trial finds, in the change where it is found. When a correction belongs in another change, add it to [the change engine plan](docs/plans/change-engine.md) as a named item before asking for acceptance, and name that item in the request. A known fault is never only listed as a risk.
- Write what is agreed in conversation into the repository, so it does not depend on one session: choices as decision records, understanding in the architecture or the guide, and work in the plan. Record research findings that will be needed again where they belong, in the architecture when they shape it.
- When explaining a workflow, a process or a choice between behaviors, lead with a small flow diagram that shows the order of the steps and where a judge decides, colored by who performs each step (OpenSpec, Automa, judge). Show the current state and the target, not intermediate drafts.
- When the conversation is in another language than English, keep technical terms and identifiers in English, for example spec, change, decision request, acceptance criteria and subflow.

Update affected documentation, decisions, and tests with the implementation. Use focused deterministic checks for small changes and targeted agent trials for major workflow changes. Each release cycle needs at least one independently reviewed success. See [the rules for validating Automa](docs/testing/agent-evaluation.md#when-to-run-trials).

Publish releases when an Automa maintainer requests it. After each npm publication, install that exact published version in a temporary directory and run its CLI against this repository. Preview `update --dry-run --json`, review the managed writes, and apply `update --json`. Verify the installation manifest matches the published version and a second preview has no pending writes. Preserve the solo profile, project configuration, and authored files. Commit the refreshed installation to `main` before marking the release complete.

The [OpenSpec introduction](docs/community/openspec-introduction.md) is approved for future use. Wait for an Automa maintainer's go-ahead before contacting OpenSpec, then refresh the release facts and submission instructions.

Write all repository content in US English, including documentation, examples, prompts, comments, and user-facing messages. Conversation with a user may use the user's preferred language.

Apply these writing rules to all text you create or edit, including plain-text files, Markdown, change proposals, specs, tasks, code comments, docstrings, commit messages, pull-request descriptions, user-facing messages, and conversational replies. Adapt the explanation to the intended reader and format without assuming knowledge of the conversation. Lead change descriptions with the problem, resulting behavior, and practical impact. Use plain language and concrete examples; explain unfamiliar terms. Include technical details when they explain behavior, constraints, risks, or tradeoffs. Link references using their ID and descriptive title, explaining relevance where needed. State each fact once and link to supporting detail. Remove filler and repetition while preserving requirements, acceptance criteria, important exceptions, and required artifact sections. Preserve machine-readable syntax and exact identifiers. PR descriptions include relevant validation and limitations. Review clarity and brevity before finishing; there is no fixed word limit.

Across these texts, prefer embedded Mermaid when a diagram makes relationships or behavior easier to understand. Use ASCII or plain-text blocks where clearer, especially for directory trees and small sketches, or where Mermaid cannot render. Keep a short explanation beside diagrams and maintain one authoritative representation. A diagram is optional when prose or a table is clearer.

Adapt these rules to the format. Code comments explain intent, constraints, or surprising behavior instead of restating the code. Commit messages summarize the concrete change; add rationale or consequences in the body when useful. Use diagrams only where the format supports them and they improve understanding. Preserve code behavior, structured data, required syntax, and exact identifiers.

Preserve existing document filenames and paths. Never rename, move, or renumber existing documents to normalize titles, categories, prefixes, or numeric padding; external systems may link to their exact paths. Apply naming conventions to new files only and edit existing content and metadata in place.

Write `CHANGELOG.md` for projects adopting Automa. Describe user-visible behavior, practical impact, compatibility, and relevant limitations in plain language. Keep internal development history and trial details in maintainer documentation; link to user guides for technical detail. See [Decision 016: Serve user projects with a clear boundary for maintainer tooling](docs/decisions/016-user-projects-and-maintainer-tooling.md).

Use the Humanizer skill whenever writing or revising user guides. Write for developers who have not read the project conversation: explain what each command changes, show defaults and configuration examples, and distinguish working features from planned ones. Keep commands and examples executable.

See [Recommended maintainer skills](docs/recommended-skills.md) for optional tools used in this repository. Suggest grill-me when consequential product or design choices remain unresolved. Use it when the user requests it and the host exposes a usable installation, including its grilling dependency. Availability alone does not request an interview. Keep ordinary planning available when unavailable or declined, and preserve confirmed conclusions in the relevant proposal, plan, or decision after the session.

Follow OpenSpec conventions wherever they exist and use its supported extension mechanisms. OpenSpec owns changes, specs, synchronization, and archive; project policy owns Git integration and approval. Describe the intended behavior in changes using concepts available in this project. Omit comparisons to unrelated or predecessor workflows; retain exclusions only when they explain a concrete compatibility, safety, or scope requirement. See [Decision 063: Build on a change engine through its hook points](docs/decisions/063-build-on-a-change-engine-through-its-hook-points.md).
