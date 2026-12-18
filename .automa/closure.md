# Close an Automa change

Use native OpenSpec status and the selected change's metadata to establish its schema, outcome, and resolved paths. Apply this reference to automa-delivery, automa-discovery, and automa-all changes. For other schemas, continue their native workflow. Read .automa/config.yaml and respect existing project conventions and authorization. This reference is advisory agent guidance, not a CLI hook or proof that review happened.

## Before archive

For relevant integration review with ciInspection configured and enabled, use .automa/ci-inspection.md. Keep observed requirements, missing or unknown coverage and bypass visibility separate from CI results and archive authorization. Explicit off skips inspection; no extra approval gate or report is required.

When a delivery code review is requested or applies under features.review, identify the requested diff, including local edits when in scope. Use an available host review command or skill if it covers that diff and fits the project's permissions. Otherwise review the requested diff directly against the agreed behavior and tests. Record the scope, method, concrete findings, and coverage limits in the existing handoff or review record. A clean review can have zero findings. Obtain authorization before posting externally.

Read review.maxRounds from configuration (default 1, including the first round). In round one, review the full requested diff for intent, scope, correctness, tests, and maintainability. Remember the reviewed state, including staged, unstaged, and in-scope untracked content. Use a read-only snapshot or retained patch when HEAD alone cannot identify it.

For each confirmed blocking, high, or medium finding, identify a realistic trigger and consequence. With authorization to edit, fix these findings together and run relevant tests. For a review-only request, report the findings and ask once before editing. Report low-severity findings together and ask whether the user wants them fixed. Low findings alone never trigger another round.

Start another round only after an authorized fix for a medium or more severe finding changed the reviewed state and budget remains. Review only the delta since the previous round against the open findings. Check the fixes, their tests, new regressions, and maintainability. Reuse the agreed intent. Read surrounding code as needed. Use direct diff review if the host can only repeat the whole review. Pause affected fixes when they require a new product or design decision or overlap unexpected edits.

Stop on a clean result, only low findings, no new qualifying fixes, or the round limit. At the limit, authorized fixes can still be made and tested. Report rounds used, unresolved findings, test outcomes, and any last-round fixes as awaiting review.

For delivery, compare the actual diff, tests, and affected documentation with the reviewed scope and accepted amendments. For each agreed outcome and constraint, check the delivered behavior and its verification result. Distinguish missing behavior from missing or unavailable evidence. Look for unrequested changes and explain necessary supporting edits. Use "Handle scope findings" in .automa/planning.md even when optional planning is disabled. Preserve the review outcome and any accepted amendments with the change, and surface unresolved items before archive. Keep a clean result in an existing task note or handoff.

Use the shared manual-step and observation guidance in .automa/planning.md independently of its optional planning settings. Automate feasible authorized checks before asking for manual work, explain any residual human need, and retain actual observation context and limits in existing records. Distinguish agent checks, human feedback, change approval, and release authorization. Reassess observations affected by later changes; manual evidence retains its existing warnings and freshness requirements. Missing feedback alone adds no routine approval gate.

With features.documentation enabled, reconcile affected explanations, architecture/design documents, examples, and links with the delivered result, using docsRoot and existing paths. With features.decisions enabled, maintain relevant Decision Records and their genuine acceptance status. Disabled facilities impose no matching optional work and preserve authored files.

**Release notes.** If features.documentation is false or releaseNotes.mode is off, skip release note work. Otherwise use releaseNotes.mode (default auto) during delivery closure. Assess what actually changed for users, including meaningful guide changes. Routine internal work and discovery or combined outcomes without delivery require no note.

For a change worth noting, use releaseNotes.path when set. Otherwise follow the project's documented release-note convention. If neither identifies a destination, check the repository root and docsRoot for likely existing changelog or version history files. File names and formats vary. Use a clear existing destination and insertion point without asking again. Respect project conventions for per-change notes and release-time aggregation. Keep reads and writes within allowed project paths and avoid symbolic links or managed resources.

Describe the effect on users in the project's format. Add or revise the entry for this change in its intended pending section or fragment. Check for an existing entry before writing, including when resuming. Preserve surrounding entries, published history, and unrelated edits.

If multiple destinations fit, the insertion point is unclear, or the project edits the history only at release time, prepare a short draft and follow the stated process or ask where it belongs. If a configured target is missing or unavailable, report it and ask rather than switching targets. If no release-note practice exists, suggest creating CHANGELOG.md for the user-facing change and wait for agreement before creating it. Offer releaseNotes.mode: off for a standing decline. A missing or deferred note does not block archive.

For affected product intent or journeys, follow .automa/product-context.md. Reconcile enabled documentation with actual behavior and keep desired outcomes distinct from implementation and observed user results. Surface drift or additional wishes through existing scope rules; archive does not authorize them or establish user success.

With learnings.enabled and features.documentation enabled, follow the installed learning guidance: read the index before selecting notes, verify against current authority, retain only reusable evidence-backed observations, and merge or retire stale guidance in place. Otherwise skip learning retrieval and maintenance.

For delivery, apply the existing coverage, assertion-effectiveness, lifecycle, and evidence policies independently. Off skips its matching policy; review discloses unresolved findings and enforce resolves blocking findings. Preserve valid and shared active assertions. Remove obsolete assertions only following explicit accepted retirement, retain reserved IDs, and refresh review records when their inputs change. Evidence failures stay blocking when evidence is enabled.

For discovery or a combined no-change/further-investigation outcome, retain actual findings, uncertainty, recommendation, decision status, and experiment cleanup results. Follow that workflow's native skip-specs contract. These findings do not establish unimplemented product behavior and require no synthetic product execution evidence. Existing outcome consistency and approval rules still apply.

Archive only after the judge accepted the result with accept-change, and do not ask again once accepted. Follow native OpenSpec synchronization and archive, using resolved paths and explicit user choices. Report pending synchronization honestly if the selected native route leaves specs unsynchronized. Do not infer acceptance, ticket completion, deployment, or Git integration from archive alone.

## After the native operation

Inspect the actual result, archive destination, and permanent specs. If archive or synchronization failed or completed only part of the work, inspect current paths and changed files before retrying. State what actually changed, what remains, and the next action; do not report full closure or blindly repeat the operation. A failed or partial operation does not establish successful completion for planning purposes.

After successful archive, repair links inside the archived change, which now sits one folder deeper, and preserve useful knowledge at its established locations. Leave documents outside the change unchanged for the move: they name an active change in plain text instead of linking into its folder, and an edit there after acceptance needs acceptance again. With features.planning enabled, use .automa/planning.md to reassess affected tickets or plan items against actual results, dependencies, and the project's completion criteria. Seek direction for material changes in agreed scope. Prepare the next detailed proposal only when that work is selected. With planning disabled, skip ticket access and plan maintenance.

Use existing authorized ticket tools when applicable. Distinguish read access, write capability, and authorization. If access is read-only, unavailable, fails, or lacks authorization, report the archive result and concrete pending update separately without claiming ticket closure. A ticket may require additional deployment or human verification before completion.

For delivered behavior with evidence enabled, finish the tracked closure edits and commit the reviewed inputs. Once the permanent specs reflect the change, collect fresh evidence and run Automa check. For one affected capability, use --capability NAME on both the Node adapter and check. Use the whole-project scope when evidence must cover multiple capabilities together. Archive or any later commit makes earlier reports historical. Keep reports ignored and untracked. Report the tested revision and result, including pending verification. No-delivery outcomes retain their own review contract.

Finish with a brief handoff: actual archive location, spec synchronization result, remaining work or pending updates, and relevant verification limits. Use existing records rather than a mandatory new artifact.

## Acceptance

When the result is implemented and verified, commit it and ask the judge to accept it once by recording an accept-change decision request. Write a request body with title, question, options accept, request-changes and reject (each with id and effect), evidence, risks, recommendation and requestedBy; then run automa decision request --point accept-change --subject <change> --from <file>. The request binds the committed result and the tip of the integration branch, so commit first and merge that branch if the command asks you to.
After the request, only the change's own files may change until it is integrated: OpenSpec's archive, the synced specs, decision files and test review records. Make other edits, such as a plan entry or a guide, before you request acceptance, or as direct work after integration.
Show the request and stop until the judge answers. Record the answer with automa decision answer, with the person's own words in --statement when you relay them, and commit the decision file.
After request-changes, make the changes, verify them and ask for acceptance again. After reject, stop the change. After accept, archive the change with native OpenSpec and integrate it by acceptance.integration in .automa/config.yaml (push to the integration branch, or open a pull request) without asking again. Do not archive before accept.
Before you push tracked work or open its pull request, run automa decision check. When it fails, request acceptance for the reported change and stop. Never push tracked work to the integration branch while the check fails.

## Product decisions

Record decisions that matter for the product so later people and agents know what was chosen and why. A decision matters when it shapes architecture, design, security, data, dependencies, interfaces or contracts, or when it is hard to reverse and changing it later would have a large effect. Choices that can be undone cheaply with little effect, such as names, file layout within a module or task order, and process steps are not recorded.
Notice decisions from three sources: the user states one, in this request, earlier in the conversation or in answer to your question; you make one while working, such as choosing a library, framework or pattern, or deliberately doing something one way for a reason; or you find one implied by the existing system that nobody wrote down, such as a convention every part of the code follows. At each step, review the conversation since the last record for decisions made there.
With features.decisions enabled, check the existing records under docsRoot/decisions first and update a matching one instead of adding a duplicate. Write each new decision with .automa/templates/decision.md: status accepted only when the user stated, chose or confirmed it, quoting their words; status proposed for a choice you made; status inferred for a decision you derived from the existing system, naming the evidence. Write a product decision as a decision record, not only into the change's design or tasks; this includes a choice the user makes when you ask about a gap in the plan, which you record before you continue. While you design, the design links to the record. After the plan is approved, do not edit the plan for it: the record names its change instead.
A quirk is a hole or surprising behavior in a framework, tool or workflow, together with its workaround. With learnings enabled, record it as a learning note and fill in where it was found. With learnings disabled, write no note: tell the user what you found and suggest setting learnings.enabled: true. If the product relies on the workaround, it is also a decision.
In your handoff, list each decision record you wrote or updated with its status and path, ask the user to accept the proposed and inferred ones, and name each quirk you found.

## Writing policy

Read writing.humanizer (default auto; values auto, on, off). With off, skip this policy and continue with baseline writing and independent host requirements. Omit all Humanizer mentions from the handoff, including a note that it was disabled or skipped. Do not look for, invoke, or suggest installing the skill under this policy.

With auto or on, inspect the host's exposed skill inventory. Use a usable Humanizer skill, including a namespaced one. Read and apply its instructions before claiming use. Keep skill discovery and loading in tool calls with no user-facing progress announcement. Do not scan global directories.

Include one brief status per session in the first writing handoff. Use the outcome you observed:

- Humanizer used. Say this only after reading and applying the skill.
- Humanizer detected but inaccessible. Use this when the host identifies the skill and you cannot invoke it.
- Humanizer absent. Use this when the exposed inventory confirms absence. In the same status, link to https://github.com/blader/humanizer#installation and current host instructions unless the user previously declined.
- Humanizer availability unknown. Use this when no inventory is available. A failed load of a guessed name does not establish whether the skill exists.

Check the handoff before sending it. If this is the first writing handoff under auto or on, include the observed status even when availability is unknown. Keep it out of project artifacts and omit it in later replies once reported. On explicitly requests use but remains nonblocking when unavailable. Continue with baseline guidance in every fallback.
Never install/update skills, enable plugins, or modify global configuration automatically. Re-evaluate in a new session; no persistent machine-wide detection cache is required.
Apply the skill to all authored prose, including proposals, specs, tasks, guides, comments, docstrings, commit and PR descriptions, messages, and replies. Preserve code behavior, requirements, commands, identifiers, examples, links, and structured syntax. Check factual claims after rewriting; stylistic editing does not establish correctness. See the installed docs/configuration.md for defaults and limits.
