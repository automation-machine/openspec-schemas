# Changelog

Changes that matter to projects using Automa for OpenSpec.

## Unreleased

- New: `automa trace record`, `automa trace direct` and `automa trace baseline` write a trace, which is a log in `.automa/trace/`. For each step of a change it notes which files differ and what the judge has answered. Each entry is called a record. `trace direct --why TEXT` records a small change made without an OpenSpec change; with `--commit REV` you can do it after the commit is made. This is the first part of checking that a change followed its flow. Nothing reads the records yet. [trace](docs/guide/cli.md#trace)
- Requesting acceptance now also writes a record to `.automa/trace/<change>.jsonl`. Commit that file with the request. Records written later, such as those of the archive, may be committed after acceptance. Run `update` so that the installed guidance tells your AI agent to commit the file. [Accept the result](docs/guide/decisions.md#accept-the-result)
- When you update Automa in your project, update it in CI first or in the same commit. If CI still runs 0.9.0 when you request acceptance with the new version, `decision check` in CI fails even though the change is accepted, because 0.9.0 counts the new trace file as a change to the accepted content. With Automa [as a dev dependency](docs/guide/change-flow.md#what-ci-checks), CI gets the new version from your lock file. The version of your AI agent, such as Claude Code or Codex, does not matter.
- From this version on, `decision check` tells you when a change lacks acceptance and the check runs an older Automa than the one that last updated the project.
- A change whose name starts with `direct-`, `waiver-` or `revert-` cannot be recorded in the trace, because those names are used for other records. If you have such a change, rename it. Withdraw its acceptance request first if the judge has not answered it. Approvals belong to the old name, so ask for plan approval and acceptance again under the new one.
- `decision request --point accept-change` refuses a change name that is not in the current commit, such as a misspelled one.
- `decision check` could treat two different sets of files as identical when a file name contained a line break. It now tells them apart. Acceptances you already have stay valid, unless a file name in them contains a line break.
- On Windows, an Automa command could stop with `EPERM: operation not permitted` on `state.lock` when another one ran at the same time. It now waits for the other command.
- Automa's templates for decision records, learning notes and the decisions of Discovery and Combined changes no longer have the frontmatter fields `type` and `category`. The folder and the index already show both, so a new decision record starts with `status` alone. `check` accepts a Combined `decision.md` without `type`, and `init` writes the documentation README without frontmatter. Your existing documents keep working and need no migration. If `documentationChecks.metadataRules` in `.automa/config.yaml` requires `type` or `category`, remove that requirement, or new records get a finding and fail the check under `enforce`. Run `update` to get the new templates. [Frontmatter rules](docs/configuration.md#documentation-checks)
- `specs export` no longer writes `type: spec`; `exportedFrom` still marks each copy. The first export after you upgrade, including the one `uninstall` runs, rewrites every existing copy once. Later exports write only what changed. A metadata rule that requires `type` on these copies must drop that requirement too. [specs export](docs/guide/cli.md#specs-export)
- An approval of a plan no longer holds when a file is added to the plan, such as a new spec or a `design.md`. Earlier versions noticed only edits to the files that existed when you were asked. `decision show` names the added file. Agents are now told to check that the approval is still valid before they start or resume, and `trace record --step change.apply.before` refuses otherwise. Automa does not run that command for the agent yet, so until it does, the check depends on the agent following the guidance, which it can miss. If a judge asks for changes and the agent adds a task, it asks you to approve the plan again. Ticking tasks never counts, in any list format. Run `update` to get the new guidance. [States](docs/guide/decisions.md#states)
- Agents now write notes and results in `verification.md` in the change's folder instead of the plan's own files, where they would make your approval invalid. In a Combined change, the agent only sets `status: accepted` in `decision.md`; who approved and why is in the recorded answer.
- After you upgrade, the plan approval of an active change can show as `stale` where it was `answered`: when the plan gained a file, when the result is accepted but not archived and the plan was edited, or when `tasks.md` had tasks in an unusual form, such as `- []` or an already ticked `1. [x]`, when you approved it. Ask for approval again if you resume that change. No decision file is rewritten, and `decision check` is not affected.
- An accepted change no longer keeps the plan approval of a later change with the same name valid. A new request always gets a number above the existing ones, also after one is withdrawn.
- A plan approval request must now offer exactly the options `approve`, `request-changes` and `reject`, as an acceptance request offers `accept`, `request-changes` and `reject`. Automa counts only `approve` as plan approval, and an agent could ask with options of its own, get a yes and still be unable to implement. `decision request` now refuses other options and names the three, and the guidance tells agents to use them. If your agent or script writes `revise`, change it to `request-changes`. Existing decision files keep working, including their answers. Run `update` to get the new guidance. [Decision requests](docs/guide/decisions.md#what-a-request-looks-like)
- After a change is integrated, `automa cleanup BRANCH` removes the change's worktree and its local and remote branch, so agents no longer leave them behind. It removes only a branch that is merged into `main` (or whose GitHub pull request was merged with the same tip) and a worktree with no uncommitted or untracked files; otherwise it removes nothing and says what is in the way. It never removes `main` or the checkout it runs in, exits 0 when it keeps work, and `--dry-run` shows what it would do. Agents run it after the push or the merge, so the result is the same in every agent. Turn it off with `cleanup.enabled: false`. Run `update` to get the new guidance. [cleanup](docs/guide/cli.md#cleanup), [Cleanup after closure](docs/configuration.md#cleanup-after-closure)

## 0.9.0 (2026-12-17)

- The npm package is `@automation-machine/automa` and the command is `automa`. Project files live in `.automa/`, and the schemas are `automa-delivery`, `automa-discovery` and `automa-all`. The guide is at https://automation-machine.dev/guide/.
- Record proposal approval as a decision request instead of a question that disappears with the conversation. `decision request`, `decision list`, `decision show` and `decision answer` write and read YAML files in `.automa/decisions/`. Each answer is bound to the change's planning files and becomes `stale` when they change. Delivery and Combined guidance asks agents to write the request and record your answer in your own words. Approval stays advisory: a missing answer does not block implementation. [Decision requests](docs/guide/decisions.md)
- An approved change now needs an accepted result before it reaches the integration branch. When the result is verified, the agent writes one `accept-change` request, bound to the committed result and the tip of `main`, and stops. After `request-changes` it revises and asks again. After `accept` it archives the change and pushes or opens a pull request without asking again; it never archives before `accept`. Drafts, unapproved proposals and work without a change directory need no acceptance. [The change flow](docs/guide/change-flow.md)
- Agents name an active change in plain text, such as `add-csv-export`, in decision records, learning notes and other documents outside `openspec/changes/`, instead of linking into its folder. Archiving moves that folder, and repairing such a link afterwards changed accepted content, so `decision check` failed the integration. After archive, agents repair links only inside the archived change. Run `update` to get the new guidance. [Close the change](docs/guide/workflow.md#close-the-change-and-preserve-useful-knowledge)
- Plan approval comes once, at the end of planning after `tasks.md`, in both Delivery and Combined. Combined used to ask after `decision.md`. Combined now allocates acceptance IDs when specs are written, as Delivery does, and setting `status: accepted` in `decision.md` no longer makes the approval stale.
- `decision check` tells whether an integration may land and exits 1 with a reason for each change that lacks acceptance. Run it in CI on pull requests and pushes; the flow page has a GitHub Actions example. With a host rule that requires the check, such as a GitHub ruleset, a push without acceptance is rejected. Without one, the push lands and the run fails. [decision check](docs/guide/cli.md#decision-check)
- Set `acceptance.branch` (default `main`) and `acceptance.integration` (`push` or `pull-request`, default `push`) in `.automa/config.yaml`. `decisionPoints.accept-change.policy` accepts only `ask`. [Acceptance and integration](docs/configuration.md#acceptance-and-integration)
- New installations write `decisionPoints` and `acceptance` to `.automa/config.yaml`. Existing configuration keeps working without them. Earlier versions refuse a configuration that contains `decisionPoints` or `acceptance`, so every machine and CI job that runs Automa in the project needs this version or a newer one. [Decision points](docs/configuration.md#decision-points)
- Agents now look for your product's direction in two optional places under `docsRoot`: `vision.md` and one file per goal in `goals/`. They read them before proposing or scoping work and point out a request that conflicts with them; you decide. Installation creates neither file, and projects without them work as before. The vision and goals are yours: an agent asks what your product should ultimately do and proposes wording, and does not write them from your README or plans. A goal is an overall goal for the product, never a feature or a process step. When your requests keep pointing beyond the vision, the agent proposes a change and asks. Text you have not confirmed starts with a note until you confirm it. [Keep the user's outcome in view](docs/guide/workflow.md#keep-the-users-outcome-in-view)
- The decision queue shows an unanswered request whose files changed as `outdated` instead of `pending`, and `decision withdraw ID --reason TEXT` removes such a request. Scripts that read the JSON `state` must handle `outdated`. A plan approval stays `answered` once its change's result is accepted, and the text output lists evidence and risks one per line. [Decision requests](docs/guide/decisions.md#states)
- `decision request --point accept-change` refuses to run on the tip of the integration branch, where it bound the same commit as base and candidate and the push check later failed. Commit the change on a branch and ask there.
- Changes accepted together can be archived in separate pushes; `decision check` used to fail the second archive. [decision check](docs/guide/cli.md#decision-check)
- The guides and tests now use OpenSpec 2.4.1, which needs Node 22.20 or newer. Automa's schemas are unchanged and still target OpenSpec 2. After upgrading OpenSpec, run `openspec update` in the project and again outside any project to refresh the skills OpenSpec installs for the whole machine. [Update OpenSpec](docs/guide/updating.md)
- OpenSpec's own archive skill now reaches Automa's acceptance step. `init` and `update` add one entry that starts with "Automa:" to `operations.archive.guidance` in `openspec/config.yaml`; before this, asking an agent to "archive the change" skipped acceptance. Your other entries, keys and comments stay, `uninstall` removes only Automa's entry, and a config that cannot be edited safely is left unchanged with an error. This is the one change to `openspec/config.yaml` that `update` makes. [Archive from OpenSpec's own skill](docs/guide/workflow.md#archive-from-openspecs-own-skill)
- Delivery and Combined now check plan approval at the start of apply, so "implement the change" in OpenSpec's apply skill stops until the plan is approved. The proposal step says that approval comes after `tasks.md`.
- `decision check` also lets test review records under `.automa/reviews/` change after acceptance, so the closure review no longer needs a revert and a second push. [decision check](docs/guide/cli.md#decision-check)
- Agents now write a decision record when a decision matters for the product: architecture, design, security, data, dependencies, interfaces or contracts, or a choice that is hard to reverse. Your own words become `accepted`, the agent's own choice `proposed`, and a decision found in existing code `inferred`; the agent names each record in its handoff and asks you to accept the proposed and inferred ones. Cheap, reversible choices get no record. [Decision records for product decisions](docs/guide/decisions.md#decision-records-for-product-decisions)
- Learning notes are now on by default, so quirks agents find in tools and frameworks are kept. An update from an earlier release turns them on once, sets `learnings.enabled: true`, and says so in the new `notices` field; set it back to `false` to keep them off, and later updates leave that choice. [Project learnings](docs/configuration.md#project-learnings)
- Automa now requires OpenSpec 2.0.0 or newer instead of 1.15.0. `init` and `update` on OpenSpec 1.x stop before changing files and tell you to upgrade OpenSpec first. Published versions keep their own minimums. [Version compatibility](docs/configuration.md#version-compatibility)
- New `specs export` copies your accepted specs from `openspec/specs/` to `docs/specs/` (under your `docsRoot`), so they stay readable if you stop using OpenSpec. `uninstall` now runs it first, and `check` warns with `specs-not-exported` until a first export exists; the warning never fails the check. A file in `docs/specs/` that an export did not write stops the export and the uninstall. [Leave OpenSpec and keep your specs](docs/guide/leaving-openspec.md)

## 0.8.2 (2026-11-30)

- Delivery and Combined now suggest describing the user's situation when it helps narrow an acceptance criterion.

## 0.8.1 (2026-11-29)

- Invalidate old evidence when composition receives too few reports. Keep the check scope visible when a report is invalid, and list only spec-backed capabilities.

## 0.8.0 (2026-11-28)

- See which capabilities and scenarios a check assessed. Terminal and JSON output show the selection, evidence status, and capabilities outside it. [Read the assessment scope](docs/testing/evidence.md#see-what-the-checker-assessed)

- Combine revision-matched evidence from different test runners and retain each runner exit code. [Combine reports](docs/testing/evidence.md#combine-reports-from-different-runners)

## 0.7.0 (2026-11-27)

- See how a project-owned Surefire adapter can collect JUnit evidence for Spring Boot slice tests. [JUnit evidence](docs/testing/evidence.md#collect-junit-evidence-from-maven-surefire)

- Require several test types for one acceptance criterion by declaring each on a separate `Test-type:` line. The checker reports which types still need a passing result. [Execution evidence](docs/testing/evidence.md)

## 0.6.0 (2026-11-26)

- Agents can use a gap analysis to plan a transition and link the affected designs and decisions. Routine changes need no extra document.
- Set `review.maxRounds` to allow follow-up reviews of fixes to consequential findings. The default is one review. [Review rounds](docs/guide/workflow.md#limit-follow-up-code-reviews)
- Code reviews use a host review command or skill when it covers the requested changes. Agents can review local edits directly when the host only supports pull requests.

## 0.5.0 (2026-11-24)

- Check external links in selected Markdown with `cliewen-openspec docs check --external-links`. The report shows where each link appears and distinguishes missing pages, redirects, restricted access, and inconclusive responses. External results are advisory. [Check external links](docs/guide/cli.md#check-external-links)

- Run test evidence checks on the commit your CI selects for merge. The guide shows how to catch a checkout mismatch and verify fresh results on the merge candidate. [Check evidence before merge](docs/testing/evidence.md#check-evidence-before-merge)

- Compare your installed CLI with the version published on npm, then preview which project files an update would change. [Check for updates](docs/guide/updating.md#see-whether-an-update-is-available)

- See which files Delivery, Discovery, and Combined use, with an example of each workflow. [Compare the schemas](docs/guide/index.md#choose-a-schema-for-the-uncertainty)

- During agent-led closure, record user-facing changes in the project's existing changelog or release notes. The agent follows the local format and asks before creating a changelog. Set a destination explicitly or turn the review off. [Release notes when closing a change](docs/guide/workflow.md#release-notes-when-closing-a-change)

- Install and update can read the OpenSpec version in sandboxes that drop captured command output. If your sandbox protects Git metadata, preview there and apply the update from the host. [Apply an update from a restricted workspace](docs/guide/updating.md#apply-an-update-from-a-restricted-workspace)

## 0.4.0 (2026-11-23)

- Delivery agents assess whether the request and verification are clear enough to start. When a decision is missing, the agent can leave the question on an existing ticket so another agent can resume after the answer. Projects can adjust the threshold or turn the assessment off. [Readiness settings](docs/configuration.md#implementation-readiness)

- Delivery guidance now asks agents to review the full plan before coding and the actual changes before archive. It helps catch unrequested work, missed requirements, and missing verification. [Review delivery scope](docs/guide/workflow.md#review-delivery-scope)

- Choose a solo or team setup profile during initialization and revisit it as your project grows. Preview the switch and select which recommendations to apply. [Set up a profile or switch to team](docs/guide/cli.md#choose-or-change-a-setup-profile)

- Check test evidence for one permanent OpenSpec capability with `cliewen-openspec check --capability NAME`. The check names active criteria that lack results, so a green test run can still reveal a missing test. [Collect capability evidence](docs/testing/evidence.md#collect-evidence-for-one-capability)

## 0.3.0 (2026-11-21)

- Separate OpenSpec archive sessions now receive the same [Humanizer guidance](docs/configuration.md#humanizer-and-writing) as the workflows. Enabled modes report the result once, and `off` keeps the handoff free of skill status.

- Update an existing 0.1.0 or 0.2.0 installation to this version while keeping project configuration, authored files and reserved acceptance IDs. [Preview an update](docs/guide/updating.md#install-preview-and-apply).

- Inspect whether your selected GitHub CI checks are required before integration with `cliewen-openspec ci inspect`. Reports distinguish observed, missing and unknown requirements and show bypass visibility separately. Inspection is advisory, needs an explicitly selected repository and checks, and changes no host settings. See [setup and limits](docs/configuration.md#ci-requirement-inspection-in-development-source).

- Check local Markdown links, optional YAML frontmatter and Mermaid syntax with `cliewen-openspec docs check`. All categories warn by default and can independently block or be disabled; project roots, exclusions and metadata rules are configurable. Checks change no files and report incomplete work explicitly. The Mermaid parser is included. See [configuration and limits](docs/configuration.md#documentation-checks-in-development-source).

- The new package requires Node 22.12+ instead of 20.19+. Init/update reject older runtimes before recovery or installation writes. OpenSpec 1.15.0+ remains supported; already published packages retain their original requirements.

- Optional context-selection guidance helps agents find current specs, decisions and constraints through OpenSpec and existing project records. It defaults to guided, preserves explicit off choices and lesson gates, and offers selected roots, exclusions and an advisory additional-record budget. Existing filenames, folders and frontmatter help select candidates through project conventions. It does not scan files or enforce access boundaries. See [configuration and limits](docs/configuration.md#optional-context-selection-in-development-source).

- Projects can opt in to Git-backed acceptance-ID reservations for concurrent agents, branches, or contributors. Local allocation stays the default and now serializes writers in one worktree. Shared coordination preserves existing IDs and prefix history, fails without local fallback during outages, and supports resuming interrupted reservations. Git discovery failures stop allocation, and competing first-time setup can be retried safely. All participating clients need the new commands. See [setup and recovery](docs/guide/cli.md#ac-coordinate-sync-resume-and-abandon).

- Development now targets repository-local OpenSpec 2.0.0. Init and update reject external-store layouts before changing files or recovering transactions, with an explanation of the supported setup. See [upgrading OpenSpec](docs/guide/updating.md#move-to-openspec-2).

## 0.2.0 (2026-11-13)

- Agents now assess automation before requesting manual work and explain any remaining human contribution. Shared guidance helps them prepare concise decision material and retain concrete human observations without treating feedback as release authorization. Existing configuration and evidence formats are unchanged. See [human review and verification](docs/guide/workflow.md#make-decisions-easy-to-assess).

- Optional product context helps agents keep changes connected to the agreed user outcome and identify drift or scope creep. Useful cross-capability journeys link to OpenSpec rules, while routine tasks need no new goal or journey document. Existing documentation and planning settings apply. See [product intent and journeys](docs/guide/workflow.md#keep-the-users-outcome-in-view).

- Installation and resource-update previews now show detected Node/OpenSpec versions, installed/target Cliewen versions, and files to create, replace, or delete. Init and update check Node 20.19+ and OpenSpec 1.15.0+ before changing files. Published 0.1.0 resources have an explicit supported update route that preserves project configuration, documents, changes, and acceptance identities. See [updating an installation](docs/guide/updating.md) for source-version limits and conflict handling.

- Agents can suggest a bounded prototype when material uncertainty needs something concrete to try. Users choose the experiment; clear tasks and declined suggestions continue normally. The installed prototype reference guides native investigative handoff, isolation, honest findings and feedback, and code disposition before delivery planning. See [optional prototypes](docs/guide/workflow.md#try-a-prototype-when-it-can-answer-a-question).

- The pre-change planning reference now explains learning-policy resolution before broad context reads, including when planning is disabled. An optional project-entry rule requests a separate initial reference read and index-first lesson selection. This guides agents; it does not enforce read order through the CLI.

- A shared closure reference helps agents maintain affected documentation, decisions, tests, and enabled learnings around archive, then revisit affected future work. Projects can opt in through OpenSpec's archive operation guidance so a separate archive session can find it. Native archive remains in OpenSpec; direct CLI calls do not execute the review. See [closure setup](docs/guide/workflow.md#close-the-change-and-preserve-useful-knowledge).

- Agents receive guidance for scoping coherent OpenSpec changes, splitting oversized proposals, and revisiting assumptions as work progresses. Optional planning uses your existing ticket system or a lightweight local plan. Ticket access uses the agent's available tools and your authorization.
- An installed planning reference and an optional project instruction make that guidance available before change creation. Planning can be disabled independently; authored documents are preserved. Agents can suggest a user-requested grill-me interview when available. These are review instructions, not automated guarantees of agent behavior. See [work scoping and planning](docs/guide/workflow.md#choose-the-next-delivery).

## 0.1.0 (2026-11-09)

- Optional indexed project learnings help agents retrieve relevant lessons and maintain or retire stale guidance. Notes remain project-owned and survive disabling the facility, updates, and uninstall. Learnings are off by default. Agents that gather context before reading schema instructions may need the [project instruction example](docs/configuration.md#instructions-before-context-collection).
- Optional Humanizer guidance defaults to automatic host discovery, with explicit on/off modes, one status per session, and a clear-writing fallback. Missing skills never block writing or install automatically. See [configuration and host limits](docs/configuration.md#humanizer-and-writing).
- Shared writing guidance asks agents to validate local document links before handoff and describe future files as planned paths until they exist. This requests an agent check; the CLI does not validate every Markdown link.
- Technical explanations should distinguish supported inputs from observed runtime behavior and describe what each verification command actually checked. These are review instructions, not an automatic guarantee of factual correctness.

- Evidence-first verification plans acceptance cases before implementation, verifies small tasks, reviews effective assertions, and maintains tests as requirements change. It records execution evidence without requiring an order of test and production edits. See [the verification approach](docs/configuration.md#evidence-first-verification).
- Delivery guidance asks agents to test relevant combinations of input content and options, including preservation on default and disabled paths. These combinations require review; passing case counts do not establish their coverage. See [planning interacting cases](docs/testing/test-quality.md#plan-interacting-cases).

- Independently configurable checks for positive/negative case coverage, assertion-effectiveness reviews, and test maintenance when requirements change or are retired. The default warns about missing assessments; projects can disable individual policies or make them blocking.
- Case IDs and coverage categories in Node test reports, plus scoped exceptions and review records tied to inspected file contents. Passing record checks still require review of assertion meaning and approval claims. See [test quality and lifecycle](docs/testing/test-quality.md) for development-source usage and limitations.
- The first non-prerelease release starts with the current configuration. Upgrading earlier alpha installations is outside its supported scope; authored-file preservation remains part of the installer contract.

## 0.1.0-alpha.1 (2026-11-01)

The first public alpha was published as `cliewen-openspec@0.1.0-alpha.1`, with the `alpha` tag. Its features and limitations below describe that historical snapshot. Follow the [installation guide](docs/guide/getting-started.md) for 0.1.0.

### OpenSpec workflows

Choose from three schemas, which define the documents and instructions for a change:

- `cliewen-delivery` takes an understood change through a proposal, behavior specifications, design, implementation tasks, and verification.
- `cliewen-discovery` helps investigate a question and recommend what to do next. The recommendation can be to make no change.
- `cliewen-all` combines investigation and delivery. It calls for human agreement before implementation and also supports ending an investigation without changing the product.

All three include guidance for maintaining documentation, recording durable decisions, writing clearly, and using diagrams where helpful. OpenSpec manages the change files and incorporates completed changes into the project's specifications when they are archived.

### Installation and project settings

- `init` installs the schemas and supporting resources. Preview changes before writing files, and keep your existing default schema unless you explicitly select a replacement.
- `update` refreshes resources installed by Cliewen. It preserves project settings and authored documents, and stops if local edits conflict with the update. Updates support recognized alpha installations; general version migrations are not available yet.
- `uninstall` removes unchanged resources installed by Cliewen while preserving project documents and data. Resolve active changes using those schemas first, and select a replacement if removing the default schema. Removing the npm package is a separate step.
- Installation commands support previews and recovery after interrupted writes. Path checks keep managed files inside the project, and file comparisons tolerate Windows line-ending conversion.
- Project settings let you choose the documentation directory, test workflow, and evidence report location. You can turn individual facilities on or off without deleting authored documents.

See the [configuration reference](docs/configuration.md) and [CLI guide](docs/guide/cli.md) for defaults and commands.

### Acceptance criteria and tests

- Give behavior scenarios stable acceptance criterion IDs so specifications, tests, and results can refer to the same requirement. Choose a prefix for each capability, such as `EXP-001` for an export feature. Allocate IDs and rename prefixes without reusing reserved numbers or losing historical references.
- Use the default Unit, Integration, and E2E test types, or define your own. Checks require the type declared by a scenario to match its test results.
- Test each implementation task as you go, or configure testing at the end of a change. The default allows tests before or after code.
- Optionally select test-driven development (TDD). The `tdd start` and `tdd run` commands record test commands, outcomes, and snapshots of declared files. Completion checks reject missing, stale, or inconsistent records. Tasks using another verification method need a reason.

### Test results before archive

The Node test adapter runs tagged tests and records which scenarios they cover, whether they passed, and the Git revision tested. You can collect results for one change while retaining the exit status of the entire test run, so failures elsewhere in that run remain visible.

Before archive, `check` reports missing or duplicate references, mismatched test types, failed or skipped tests, pending work, and manual verification. It also checks that results belong to the current committed revision and that the working tree is clean. A later commit requires fresh results, including when only documentation changed.

See the [evidence guide](docs/testing/evidence.md) for collection commands and help resolving findings.

### Guide and examples

The [user guide](docs/guide/index.md) covers installation, schema selection, existing projects, configuration, and troubleshooting. A worked CSV example takes a change through implementation, test results, and archive. The documentation site includes search, light and dark appearance, and diagrams.

### Current limitations

- Passing checks establish test execution, references, and revision freshness. You still need to review whether the assertions prove the intended behavior. Configurable case coverage and test lifecycle checks are not implemented.
- TDD records check the declared command and file history. They cannot prove why a test failed, prevent every code write, or authenticate the recorded history. Ordinary task-by-task testing remains agent guidance.
- Discovery findings and combined-workflow approval fields require review. A recorded status cannot prove that a person approved the change.
- Documentation and diagram guidance does not validate your project's document metadata or diagram syntax.
- Acceptance ID allocation supports sequential work. Parallel branches may allocate the same number and need conflict resolution.
- Release validation across the supported coding agents is still incomplete. Treat the package as an alpha; review its output before relying on it.
