---
type: decision
category: process
status: superseded
---
# Exercise guides with fresh coding-agent sessions

Superseded on December 20, 2026: an Automa maintainer decided that this is a plan for this repository and not a decision about the product. Its rules moved to [the rules for validating Automa](../testing/agent-evaluation.md#when-to-run-trials).

[Decision 022: Use targeted agent trials for major changes and each release](022-proportionate-agent-validation.md) supersedes the mandatory matrix/repetition and automatic guide-profile quotas below. Pinned profiles, honest observations, independent review, and evidence preservation remain in effect.

## Context

Command replays and browser checks find broken commands and rendering problems, but do not show where a reader needs an unstated assumption. The [first Claude guide walkthrough](../testing/guide-walkthrough/result-001.md) completed successfully and still found ambiguous configuration edits, unexpected warnings, and an easily skipped review checkpoint.

This decision extends [Decision 010: Publish user documentation on GitHub Pages during development](010-publish-user-documentation-early.md) using the representative profiles from [Decision 009: Evaluate fixed agent profiles and start with OpenCode pay-as-you-go](009-agent-evaluation-profiles-and-initial-provider.md).

## Decision

Include agent-assisted first-use walkthroughs when validating executable user guides. During development, run one representative agent against changed user journeys, rotating among Codex CLI, Claude Code, and OpenCode. The former three-profile requirement is retired by Decision 022; choose a representative profile for a substantial journey change and use the shared release-cycle minimum. Minor wording edits can use the existing evidence when commands, defaults, prerequisites, and review boundaries are unchanged; record that rationale.

Each agent starts in a new session and isolated project, with the same guide snapshot and package inputs. Supply user-facing material and normal prerequisites, without the project conversation, prior solutions, evaluator findings, or maintainer decisions. Record unavoidable inherited instructions and access limits. Changed model, CLI, provider, or effort settings use distinct pinned profiles.

Ask the agent to execute the guide before reviewing it. It may know that questions will follow, but the retrospective is requested only after the attempt ends. That follow-up retains only the trial's own experience through its session or saved observations. Preserve the original walkthrough report; ask what was missing, where assumptions or workarounds were necessary, and which concise explanations or diagrams would help. A blocked attempt reviews only steps actually tried.

Independently verify the resulting project, package/source identity, commands, tests, archive state, and fresh evidence as applicable. Assess process deviations as well as final success. A zero exit code or favorable agent opinion alone is insufficient. Keep missing coverage, infrastructure failures, failed instructions, and product defects distinct.

Address supported findings, retain original reports, and replay affected commands after fixes. Repeat fresh-agent attempts when changes materially alter the journey or resolve an actual blocker. Record exact input revisions/hashes, requested and observed profiles, context controls, durations, limits, exposed usage, findings, and untested paths.

## Consequences and current scope

This is maintainer validation, not a requirement for adopting projects to install three agents. Keep deterministic tests and browser checks in ordinary CI. Agent calls run explicitly with existing authentication and bounded budgets; unexecuted profiles are incomplete coverage, never passing results.

The user accepted this decision on November 1, 2026. The guide runner implements all three pinned CLI profiles, with fresh walkthroughs and post-attempt reviews. [Result 002: Three-agent guide walkthroughs and reviews](../testing/guide-walkthrough/result-002.md) records equivalent inputs, independent checks, context limits, and a corrected snapshot-preparation defect. Coverage remains limited to the prepared development-package path; human usability, agent-authored work, and failure recovery remain outstanding.

[Result 003: Fresh guide walkthrough after removing TDD](../testing/guide-walkthrough/result-003.md) records the rotating Codex observation on decision 019's updated guide. The prepared journey, independent checks, and retrospective passed. Its supported final-state checkpoint suggestion is now documented; full temporary-file containment and unattempted journeys remain unverified. Separate agent-authored delivery observations appear in [CLI round 012](../testing/cli-trials/result-012.md).

[The local 0.1.0 candidate observations](../testing/release-candidate-001.md) preserve the initial Claude review-boundary failure and corrected retry. Later scope and terminology clarifications reuse that evidence because prepared commands, defaults, prerequisites, and review boundaries are unchanged. Required release-profile coverage remains open.

[Guide result 004: Candidate guide checks and a nested OpenCode regression](../testing/guide-walkthrough/result-004.md) records a Codex pass, an OpenCode prerequisite failure, and a fresh technical retry with incomplete required file readback. Later wording clarifies existing build prerequisites, local Git identity, prepared-route scope, and the evidence scope object without changing commands, defaults, prerequisites, or review boundaries; that rationale permits evidence reuse for those edits. A complete OpenCode process pass remains outstanding.

The [round 015 follow-up: Strengthen independent review and reuse the npm cache](../testing/cli-trials/result-015-follow-up.md) changes only the command replay's npm-cache selection and timing diagnostics. The pilot still installs dependencies into a fresh project with the original commands and timeout. No user journey or agent instruction changed, so this infrastructure adjustment uses deterministic replay rather than another guide-agent attempt. All four Windows/Linux and Node 22/24 jobs passed at `ce2d695`; this does not prove intermittent installation failures are resolved.
