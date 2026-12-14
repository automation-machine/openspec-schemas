---
type: guide
---
# From proposal to archive

Choose `cliewen-delivery` when you understand the problem and are ready to specify and implement a change. OpenSpec uses one schema per change. The default schema in `openspec/config.yaml` applies to new changes; changing it does not rewrite an existing change's schema selection.

## Choose the next delivery

The version 0.2.0 adds work-scoping guidance and installs `.cliewen-openspec/planning.md`. Evaluate a local build in a separate project or follow the supported published-0.1.0 resource-refresh route in [the update guide](updating.md). General project-content migrations remain outside that route.

Start with the smallest result that can be understood and verified together. New behavior, changed requirements, or material design choices usually need an OpenSpec change. A small correction restoring documented behavior can use relevant checks without a new proposal. Reassess if investigation expands the scope. Small implementation tasks can stay within one change; genuinely independent changes can proceed in parallel.

When a proposal grows too large, keep the next coherent delivery and preserve later work in your planning authority. Reconcile the current proposal, specs, design, and tasks. For example, deliver CSV export first and keep scheduled export as a future plan item with its purpose and dependencies. Write that later proposal after the first delivery teaches you more.

For consequential choices, identify the riskiest assumption, an alternative, a cheap useful investigation, and the result that would stop or revise the approach. Ask whether meeting every criterion could still fail the intended user. Routine work needs no extra report. Reassess goals and dependencies when resuming work or encountering contradictory evidence.

### Keep the user's outcome in view

Version 0.2.0 adds `.cliewen-openspec/product-context.md`. The reference helps agents compare a change with the agreed problem, user outcome, and delivery scope. Start with the existing product brief, README, or selected planning authority. Keep unknown intent and success measures unknown until there is a source for them.

A project can also keep its direction in two known places under `docsRoot`. Agents read them before proposing or scoping work:

```text
docs/
├── vision.md             what the product is, whom it serves, the problem, scope, constraints
└── goals/
    └── fast-feedback.md  who wants it, why, what success looks like
```

Both are optional, and installation creates neither. A goal file holds agreed direction, has a slug name without a number or status, and does not list specs; specs do not link to goals either. A proposal can name the goal it serves in plain text. When a request conflicts with the vision, the agent says so and you decide.

A goal can be this short:

```markdown
# Developers get feedback within a minute

**Who wants it:** developers on the payments team.

**Why:** slow checks make people push without running them.

**Success:** the local check suite finishes in under a minute on a laptop.
```

The vision and goals are yours. A goal is an overall goal for the product, project or repository; features, plan items and process steps serve goals. When a project has none, the agent asks you what the product should ultimately do and whom it serves, and proposes sharper wording. It does not write them from your README or plans. Text you have not confirmed starts with a note like this, and only you remove it:

```markdown
> **Suggestion.** An agent proposed this wording. The owner has not confirmed it.
```

The vision and goals change rarely. When your requests keep pointing beyond them, the agent points out the possible shift, proposes a change and asks whether you want it. It changes nothing without your answer.

In Delivery and Combined, describe the user's situation when it helps you narrow an acceptance criterion. Suppose a release manager is deciding whether to ship and only one of two required CI reports has arrived. One useful criterion is that the assessment names the missing report. If the expected behavior is already clear, go straight to the OpenSpec scenario.

A journey is useful when a user needs several capabilities to achieve an outcome. Keep behavioral rules in OpenSpec and link to them by descriptive title. For a small correction, the existing explanation is often enough; no new document or interview is required.

This illustrative invoicing example has a proposed outcome: a reviewer can pass the selected paid-invoice totals to an accountant without entering the totals again. It describes an example product, not a Cliewen feature or observed user feedback:

```mermaid
flowchart LR
  A["Select paid invoices"] --> B["Review totals"]
  B --> C["Export CSV"]
  C --> D{"Export succeeded?"}
  D -->|Yes| E["Share with accountant"]
  D -->|No| F["Keep selection and report failure"]
  F -->|Retry| C
```

In that product, link “Review totals” to its invoice-totals spec and “Export CSV” to its CSV-export spec, using the actual project paths and descriptive titles. The retry path needs a corresponding behavioral contract; drawing it does not make it implemented. Component tests may pass while the handoff still loses the selected invoices. Record that gap and assess it through the normal OpenSpec change workflow.

Use the same context to detect drift and scope creep. Adding automatic invoice scheduling might support the product's wider purpose while exceeding an agreed CSV-export delivery. Keep that wish for separate prioritization in the selected plan or tickets when planning is enabled. With planning disabled, note the additional scope in the current handoff. Obtain direction before material expansion; ordinary authorized implementation choices and necessary in-scope corrections can proceed with relevant verification. Do not rewrite the goal to justify work that has drifted.

`features.documentation` controls optional intent/journey record creation and maintenance; `features.planning` independently controls ticket access and plan updates. With documentation disabled, preserve existing records and add no documentation work. Supplied product context can still inform scoping. When a durable explanation helps, reuse existing documents and paths; optional new examples are `vision.md`, `goals/fast-feedback.md` or `journeys/reconcile-invoices.md` under `docsRoot`. Installation creates none of them.

During review and closure, reconcile affected explanations with actual behavior. Distinguish the desired outcome, delivered capabilities, and observed results. State when no user observation was collected. A diagram, passing tests, or archive alone does not prove that users achieved the outcome.

### Select relevant project knowledge

Guided context selection is the default. After upgrading the package, refresh the installed guidance with `cliewen-openspec update`. An explicit `contextSelection: {mode: off}` in `.cliewen-openspec/config.yaml` disables the extra pass and stays preserved during updates. It changes guidance for subsequent instruction retrieval, not existing proposals or documents.

For an invoice export, the agent can use OpenSpec's spec inventory and focused overview, read the relevant scenarios, then select the current encoding decision and an applicable data-preservation constraint from existing indexes. Filenames, folders, README overviews, headings and frontmatter such as `title`, `status` and `scope` help select candidates under the project's conventions. A superseded encoding decision is historical context. A broken link to a required constraint is a gap to resolve; it does not justify inventing that constraint or reading every document.

By default, additional records come from `docsRoot`, with a budget of eight. Configure roots, excluded files/subtrees and the budget in [context-selection settings](../configuration.md#optional-context-selection-in-development-source). Existing lesson settings and the separate index-first gate still apply. Optional plan and document maintenance can stay off while existing records inform the work.

These are advisory instructions for host tools, not a search service or file-access control. A useful handoff briefly identifies selected sources, conflicts and material unexamined scope. Clear routine work needs no extra report. Actual agent selection has not been established by the deterministic installation tests.

### Tickets or a local plan

`features.planning` defaults to `true`. Use one existing authority for upcoming work. A ticket-backed proposal can refer to “ABC-123: Export invoices” with its original ID and a descriptive link to the actual ticket. Use an OpenSpec name such as `add-invoice-export`; the link preserves the ticket identity.

For local planning, an existing plan can be as small as:

| Delivery | Desired result | Dependency | Status |
|---|---|---|---|
| CSV export | Download the selected invoices | None | Next |
| Scheduled export | Receive exports on a schedule | Learn from CSV export | Later |

Keep the goal beside the table when useful. Separate goal documents and a backlog for isolated tasks are optional. If your ticket system owns status, link to it from repository documents instead of maintaining another status list.

Your agent can discover exposed MCP servers, connectors, or CLI tools for the selected ticket system. You connect the service and grant access. Read access, write capability, and permission for a particular update are separate. If access is missing or fails, the agent reports the limitation and gives you the pending manual update. It must not report that update as completed.

To disable planning requests, edit the existing project configuration:

```yaml
features:
  planning: false
```

This skips planning-authority discovery, ticket access, and plan maintenance while preserving authored files. Change scoping, verification, and existing approval rules still apply.

### Make guidance available before creating a change

Schemas supply instructions after the agent retrieves them. To request assessment before change creation, add the [context-entry rule](../configuration.md#instructions-before-context-collection) to your existing agent instruction file, such as `AGENTS.md`. The installed reference resolves the learning policy before broader context collection, even when planning is disabled.

Installation writes the reference, but does not edit your agent file or OpenSpec-generated skills. Without this opt-in, schema guidance cannot guarantee assessment before a change is created. This is agent guidance, not an automatic hook or a CLI check of decision quality.

For consequential unresolved choices, you can request the optional [grill-me interview](https://www.aihero.dev/skills-grill-me). It needs the host-exposed `grill-me` skill and its `grilling` dependency. The agent may suggest it; availability alone does not start it. If unavailable or declined, ordinary scoping continues. Confirm the conclusions before acting and preserve them in the relevant proposal, plan, or decision afterward. The package does not install these skills.

## Try a prototype when it can answer a question

Version 0.2.0 adds optional prototype guidance in `.cliewen-openspec/prototyping.md`. No new configuration flag or schema is needed.

The agent first inspects available evidence and clarifies what it can. If material uncertainty remains that needs something concrete to try, it can suggest a bounded experiment. The suggestion states the question, expected learning, estimated effort, workspace, outputs, useful resource limits, and the decision it will inform. You choose whether to proceed. You can also request a prototype directly. Already agreed scope needs no repeated permission; a clear task proceeds without a prototype or interview.

For example, you might authorize two small lookup implementations using synthetic data in an existing ignored scratch directory, with a five-minute limit, to decide whether building an index is worth its cost. That authorizes the described experiment; it does not approve a production rewrite. If you decline, the agent continues ordinary clarification and leaves relevant uncertainty visible.

### Start from an investigative change

OpenSpec's explore mode does not write code. When discussion reaches an agreed experiment, follow its native handoff and capture-confirmation rules. The recommended route is a short discovery change:

```sh
npx --no-install openspec new change compare-lookup-options --schema cliewen-discovery
npx --no-install openspec instructions proposal --change compare-lookup-options --json
```

These commands create the change and retrieve writing instructions. The agent then writes the concise investigation proposal: question, scope, agreed workspace and limits, and decision criteria. It is a proposal for the experiment, rather than a detailed specification for the eventual product. After that artifact exists, retrieve the next instructions:

```sh
npx --no-install openspec instructions investigation --change compare-lookup-options --json
```

The agent performs only the agreed experiment during investigation and records its actual findings in `investigation.md`. The CLI supplies instructions; it does not build prototypes for you. If you explicitly choose [the combined workflow](all.md), its investigation can hold the experiment instead, with the existing decision boundary before product implementation.

Keep experimental code and checks in the agreed workspace. Preserve production code, acceptance tests, permanent specs, and acceptance-ID allocation while investigating. State actual isolation: an ignored directory is not an enforced sandbox. Label synthetic data, stubs, and unsupported behavior. A stopped, failed, or invalid experiment remains such; clarify any material expansion before proceeding.

### Keep what the experiment teaches

Separate what was observed, actual user feedback and its source, interpretation, and what remains unknown. Record methods and inputs so the conclusion can be assessed. If no user tried the prototype, say so. Scripted example feedback is not a live user observation.

Use the existing investigation artifact and, when planning is enabled, the selected ticket or plan item. Maintain useful reusable lessons only when learnings and documentation guidance are enabled, following index-first retrieval. With those facilities disabled, preserve authored files and keep findings in the native investigation artifact and handoff.

Use the result to proceed, investigate further, choose another approach, or stop. Record whether code will be discarded, kept as reference, or reviewed for further development. A useful prototype is not automatically production-ready. Write the eventual delivery proposal from current findings when that work is selected; retain remaining limits and existing approval rules.

Optional grill-me can help clarify choices before or after an experiment. The user requests the interview; it neither starts a prototype nor approves later delivery. Both the interview and prototype can be used independently.

## What writes each file?

| Step | Tool or person | Result |
|---|---|---|
| Initialize | OpenSpec, then Cliewen CLI | Project structure, installed schema, templates, and config |
| Plan | You and your coding agent | Proposal, delta specs, design, and tasks |
| Allocate IDs | Cliewen CLI | Persistent registry entries used in scenarios and test titles |
| Implement | Coding agent or developer | Code, tests, and relevant documentation |
| Review and commit | Developer and Git | Reviewed inputs at a clean revision |
| Collect evidence | Reference test adapter | Execution report for that revision |
| Check | Cliewen CLI | Installation and evidence findings |
| Archive | OpenSpec | Permanent specs and an archived change |

```mermaid
flowchart TD
    A[Proposal] --> B[Specs]
    A --> C[Design]
    B --> D[Tasks]
    C --> D
    D --> E[Implement and test each task]
    E --> F[Review and commit inputs]
    F --> G[Collect evidence and check]
    G --> H[Review and archive with OpenSpec]
    H --> I[Commit and refresh evidence]
```

Specs and design both depend on the proposal. Tasks depend on both. Implementation starts after the tasks artifact exists; it does not require a test report before code has been written.

## Write a concrete request

Version `0.1.0` also offers [project learnings](../configuration.md#project-learnings) and [optional Humanizer use](../configuration.md#humanizer-and-writing). Enable learnings to retrieve relevant lessons before planning and review useful new observations at closure. Current specs and accepted decisions take precedence over old notes. Humanizer defaults to host-mediated automatic discovery, with one short status per session and clear-writing fallback when unavailable. These facilities are independent and are not included in the earlier published alpha.

Describe the desired behavior and where you want the agent to stop. The installed schema provides the method guidance. For example:

> Create a change proposal for CSV export with a header, explicit column order, escaped commas and quotation marks, and header-only output for an empty list. Use the existing change `add-csv-export`. Stop after proposal, specs, design, and tasks so I can review them before implementation.

Once you are satisfied, authorize implementation. With the defaults, every implementation task gets its relevant tests and must pass before the next task begins. Plan acceptance cases before implementation and follow [evidence-first verification](../configuration.md#evidence-first-verification).

## Review delivery scope

During delivery, the Delivery and Combined schemas guide the agent through two scope reviews. The first compares the complete plan with the original request and any accepted amendments. The second compares the actual diff, tests, and affected documentation with that same scope before archive.

| Finding | Before implementation | Before archive |
| --- | --- | --- |
| Missing requirement | The plan omits headers for an empty CSV export. | The export returns an empty file, or there is no evidence that it returns headers. |
| Extra behavior | A task adds scheduled exports to a request for manual exports. | The diff adds a scheduler that the approved plan did not mention. |

The agent can fix a clear omission within scope. The scope owner can accept an addition, remove it, or defer it. The agent records the choice in the change, so the archive review uses the agreed scope. A pending decision leaves the affected item open, and independent work can continue. Direct `openspec archive` needs a separate request to perform the agent review. [Archive session guidance](#archive-from-openspecs-own-skill)

## Assess implementation readiness

After reviewing the plan, the agent briefly rates how clear the requested result is and how feasible it is to deliver and verify. With the default threshold of 3 out of 4, a difficult change can proceed if the behavior and verification are clear. When a score falls below the threshold, the agent checks what it already knows and pauses the affected work if it still needs an answer.

For example, a ticket says to export an empty result but leaves the output format open. The agent can ask whether the CSV should contain column headers. With authorized access, it records the question, the OpenSpec change, and the paths to Cliewen's planning and configuration files on the ticket. It uses the project's waiting status.

When an answer arrives, the next agent reads it on the ticket and updates the empty-export requirement and its test. The existing nonempty export stays as specified. If a ticket update is unavailable, the agent leaves the question and the pending update in the handoff.

[Readiness settings](../configuration.md#implementation-readiness)

## Keep durable explanations useful

Code comments should explain intent, constraints, or surprising behavior rather than repeat the code. Commit messages should summarize the concrete change, with rationale or consequences in the body when useful. Adapt examples and diagrams to the format; a short comment or commit message rarely needs a diagram. Preserve code behavior, structured data, required syntax, and exact identifiers when editing.

The schema's writing guidance applies to all text the agent creates or edits, including proposals, specs, tasks, plain-text files, Markdown, code comments, docstrings, commit messages, pull-request descriptions, user-facing messages, and conversational replies. Adapt the explanation to the intended reader and format without assuming knowledge of the conversation. Start change descriptions with the problem, resulting behavior, and practical impact. Use plain language and concrete examples. Keep the overview brief and link to supporting detail while preserving requirements, important exceptions, and required artifact sections.

Give references descriptive names, such as "ADR-025: Keep exports synchronous", and explain why they matter when needed. Avoid bare IDs, repeated explanations, and generic background. PR descriptions also include relevant validation and limitations. Apply the diagram guidance below across these texts. These are agent instructions, not automated writing checks; unrelated agent sessions and external PR tools need their own project instructions.

Write natural prose using the fewest words that preserve meaning and required detail. This guidance applies whether or not a writing skill is available. Automatic Humanizer detection and installation suggestions are planned; the alpha does not implement them.

Use `docs/` for explanations that still matter after archive. A small formatter may need only a README API example. A choice that constrains future work may need a Decision Record created from `.cliewen-openspec/templates/decision.md`. Agent-authored choices start proposed; human agreement permits acceptance.

Use embedded Mermaid when it explains a structure or flow more clearly than prose alone, such as a request sequence, state transitions, or dependencies. Include a short explanation of the diagram's main point and maintain it with the surrounding text. Mermaid guidance is enabled by default through `features.mermaid`.

Prefer an informative illustration or diagram when it replaces a longer explanation. Give it a short caption or accessible description, and avoid repeating every detail in prose.

For file and directory trees, a plain-text code block is often easier to read:

```text
docs/
|-- architecture/
|-- decisions/
`-- testing/
```

ASCII and plain-text sketches are also useful for small flows such as `Request -> Validate -> Export`, or where Mermaid rendering is unavailable. Choose the clearest representation for the reader and maintain one version of each diagram. A diagram is optional when prose or a table explains the subject clearly.

The alpha guides the agent to maintain diagrams, but does not parse your project's Mermaid or validate document frontmatter. Disabling Mermaid guidance does not prevent plain-text examples.

Plans are optional. If Jira or another ticket system owns scheduling and status, link to it. Keep independent design and decision content in the repository without duplicating ticket status.

## Review evidence before archive

### Make decisions easy to assess

Version 0.2.0 adds a decision-material review and guidance for human observations. Before asking you to decide, the agent checks whether the explanation makes sense without the project conversation or implementation code. It links detailed specs and removes repetition while preserving required sections and important exceptions. Diagrams follow your existing settings and are useful when they shorten the explanation.

For example, an illustrative proposal summary could say:

> Add CSV export for the currently selected invoices so an accountant can reconcile them in a spreadsheet. Preserve the selection if export fails and let the user retry. Scheduled exports are outside this change. The unresolved decision is whether the CSV includes internal invoice notes.

Keep that explanation in the appropriate native proposal sections and link to the behavioral specs. A short summary does not replace acceptance criteria.

### Automate before asking for manual work

The agent first assesses whether its available authorized tools can perform a proposed manual step reliably. It automates suitable checks and preparation, then explains any remaining need for your judgment, access, or authority. An unavailable tool or failed automation is a limitation to report and reassess when capabilities change. Required approval still follows your project policy.

For example, an agent can check that an export downloads and contains the expected rows. Whether an accountant understands its headings may need actual user feedback. If that question matters, the agent prepares the file and asks for that specific assessment. Routine authorized work with sufficient verification proceeds without an extra human checkpoint.

### Keep human observations concrete

An illustrative observation might read:

> Alex checked the selected-invoice export on build abc123 using Firefox and Excel. They selected three invoices, downloaded the CSV, and opened it in Excel. All three rows and totals matched; the tax heading was unclear. Large selections and other spreadsheet applications were not checked.

This example is fictional. For real feedback, retain the supplied attribution, behavior, tested version, conditions, results, and limits; label missing details as unknown. Agent browser checks remain agent observations. If no human feedback was collected, report that when relevant.

Reuse an investigation, review, task note, ticket, or handoff. Optional durable records follow `features.documentation` and existing paths. Setting it to `false` adds no optional observation document; the handoff still reports actual results. External records independently follow `features.planning` and existing permissions. No new setting is needed.

Positive feedback records an observation. Change approval and release authorization require their own applicable authority. When behavior changes later, keep the original tested context, mark the affected observation as historical, and assess whether another check is needed.

An existing version-1 manual result can use `reason` to describe or reference an observation. It remains a warning, with the same scenario, test-type, scope, and Git-freshness checks; see [execution evidence](../testing/evidence.md). An older durable observation does not establish current execution evidence, and manual claims cannot replace failed automated checks. These instructions guide the agent; the CLI does not authenticate feedback or establish readability.

Version 0.1.0 and version 0.2.0 check [test quality and lifecycle](../testing/test-quality.md). Coverage, effectiveness, and lifecycle default to advisory review; use configuration to disable or enforce each independently. These settings are unavailable in the earlier published alpha. Preserve useful assertions through refactoring and accepted behavior changes, and remove obsolete ones only after explicit criterion retirement.

A passing `check` confirms that the configured report matches the scenario references and current clean Git revision, with no blocking findings. Review the assertions as well: a test that only checks that an output exists may not prove the scenario.

Cliewen's instruction to check evidence is guidance. The alpha does not intercept OpenSpec's archive command. After archive, commit the new state and regenerate evidence before checking permanent specs. The [first-change guide](getting-started.md#7-archive-and-refresh-evidence) shows the commands.

## Inspect required CI checks

Use `cliewen-openspec ci inspect` during integration review. Select your repository and expected checks in [CI-inspection settings](../configuration.md#ci-requirement-inspection-in-development-source), then run the command when those requirements matter to the work.

A solo project might select its test check; a team might also select lint or another required check. Both retain their own branch and approval policies. Inspection defaults to advisory and reports observed, missing or unknown requirements. Visible bypass exceptions and hidden information remain separate from the requirement itself. Keep the actual target, time and limitations in a useful handoff; no separate report is required.

Green CI establishes a run result. Inspection asks whether the host requires the selected checks before integration. It does not diagnose failing jobs or change protection. Existing authorized access can automate inspection; if access is insufficient, explain the specific missing observation. Explicit off skips inspection, and the result adds no routine human approval, merge or archive authorization.

## Close the change and preserve useful knowledge

Version 0.2.0 installs `.cliewen-openspec/closure.md` and links it from all three workflows' implementation instructions. The reference brings together the project's enabled documentation, decision, learning, planning, test-review, and evidence responsibilities. It requests agent review; it does not enforce document accuracy or intercept archive.

Before archive, compare the actual delivery with its agreed scope, maintain affected explanations and decisions, and preserve useful findings. Existing feature settings apply independently. For example, disabled planning skips ticket access, and disabled learnings preserve existing notes without requesting new ones. Routine work need not create a closure report, decision, or lesson.

A delivery follows its existing test and evidence contract. Discovery and combined no-delivery outcomes retain actual findings, uncertainty, and cleanup results. They do not need product test results for behavior that was never implemented.

### Limit follow-up code reviews

The default is one review of the requested changes, including their intent. To allow up to three rounds, add this setting to `.cliewen-openspec/config.yaml`:

```yaml
review:
  maxRounds: 3
```

If you authorize fixes, the agent addresses confirmed medium, high, and blocking findings and tests the fixes. Each remaining round reviews just the changes made since the previous review. The agent groups minor findings for your decision. A clean diff or minor findings alone end the review immediately. If a fix lands after the final review, the handoff identifies which tests ran and which edits still await review.

### Release notes when closing a change

The agent checks what changed for users before archiving a delivery. A new CLI option or a corrected usage example may deserve a short entry. An internal refactor that leaves user behavior unchanged usually needs no note.

The agent follows your project's release-note convention. For example, it can add an entry under `Unreleased` in `CHANGELOG.md` or use a clear pending section in `VERSIONS.md`. If a note already covers the change, it updates that entry. Teams that keep one note per change can point to their existing notes directory.

When the destination is unclear or notes are collected at release time, the agent can give you a draft to place. If the project has no release-note practice, the agent may suggest creating `CHANGELOG.md` for a user-facing change and waits for your agreement before creating it. You can archive with a note still pending.

This runs as part of agent-led closure. A direct `openspec archive` command does not run the review. To specify a destination or turn the review off, see [release note settings](../configuration.md#release-notes-at-change-closure).

### Archive from OpenSpec's own skill

OpenSpec's archive skill reads the schema's text for nothing. It reads only the project's `operations.archive.guidance` in `openspec/config.yaml`. Without a pointer there, an agent asked to "archive the change" skips Cliewen's acceptance step. [An agent trial](../testing/decision-guidance-agent-001.md) and [the lifecycle investigation](../../openspec/changes/archive/2026-12-14-hook-into-openspec-lifecycle/investigation.md) saw this.

`init` and `update` therefore add one entry to that list. It starts with "Cliewen:" and applies to changes on `cliewen-delivery`, `cliewen-discovery` and `cliewen-all`. It tells the agent to archive only a result the judge accepted, to request acceptance and stop otherwise, and to read `.cliewen-openspec/closure.md` for the acceptance steps and for the work after the archive, including integration.

```yaml
operations:
  archive:
    guidance:
      - Your own guidance stays here
      - "Cliewen: For a change that uses cliewen-delivery, ..."
```

Cliewen owns only entries that start with "Cliewen:". `update` replaces that entry when its wording changes, and `uninstall` removes it, together with `guidance`, `archive` and `operations` when they become empty. Your other entries, other keys and comments stay. If `operations` or `guidance` has a different shape than a mapping and a list, `init` and `update` stop and write nothing, so you can fix the file first.

For an active change, inspect what OpenSpec returns:

```sh
npx --no-install openspec instructions archive --change add-csv-export --json
```

The `operationGuidance` array should include the Cliewen entry and your own. The name must identify an existing active change; replace `add-csv-export` with your change. Native paths, archive steps, explicit choices, and project policy remain controlling. Standalone-store layouts are outside the tested scope.

This reaches agents that use an OpenSpec archive skill. Running `openspec archive` directly does not execute the reference, so request the review yourself before and after that command. For plan approval, the apply step needs no config entry: OpenSpec's apply skill already receives the schema's apply instruction, which checks the approval before implementation.

### Report what actually finished

After successful archive, inspect its actual destination and spec synchronization result. Repair affected links after the move. With planning enabled, revisit affected future tickets or plan items against what was learned. Use the project's completion criteria: a ticket may still need deployment or a human check. If ticket access is missing, read-only, fails, or lacks authorization, give the concrete pending update alongside the archive result.

If archive or synchronization fails, inspect the reported result and current files before retrying. Explain what changed and what remains. Preserve pending synchronization if the chosen native route leaves specs unsynchronized. Archive, ticket completion, and Git integration are separate facts.

Finish intended tracked documentation and planning edits before the final commit. For delivered behavior with evidence enabled, recollect permanent-spec evidence and rerun the check afterward, as shown in [archive and refresh evidence](getting-started.md#7-archive-and-refresh-evidence). Earlier revision-bound evidence becomes historical when archive or a later commit changes the inputs.

A short handoff should state the archive location, actual spec synchronization, remaining work, and verification limits. No separate report is mandatory.
