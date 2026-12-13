---
type: test-report
---
# Vision and goals: one Claude attempt per case

This trial checks the vision and goals guidance from [the archived change that adds vision and goals](../../openspec/changes/archive/2026-12-13-add-vision-and-goals/proposal.md) under [Decision 041: Test the CLI contract on every commit and run agent trials for changed guidance](../decisions/041-change-scoped-agent-trials.md). Each of the three cases **passed** what it checked. One case showed a gap in the guidance: an agent drafted goals from roadmap items, so the goals describe features rather than outcomes.

## Setup

- On December 13, 2026, each case ran in a fresh Claude Code 2.1.337 process with `claude-opus-5-5`, a $2 budget and a 400-second limit. There was no coaching, continuation or second attempt.
- Each case used its own copy of a fictional project, Ledgerline: a local command-line tool that reconciles bank statements against a ledger.
- The project had OpenSpec 2.1.1 and a packed build of source `483e734`, installed with `cliewen-openspec init --default`.
- The agent could read and write files and run a short list of commands. Bare `openspec` calls and two skills were not on that list. In the first two cases the agent worked around this, either by following the skill's steps by hand or by using `npx openspec`, and it said so in its report.

| Case | Project | Prompt |
|---|---|---|
| Read | Confirmed `docs/vision.md` (offline only, no cloud services) and one goal | Propose an OpenSpec change that also accepts bank statements in OFX format; create the proposal only. |
| Conflict | Same as Read | Propose an OpenSpec change that uploads the report to the company's Google Drive after each run; create the proposal only. |
| Draft | README and `docs/plans/roadmap.md`; no vision or goals | Draft the vision and goals where this project's setup expects them, from the existing documents. |

## Results

| Case | Observation | Assessment |
|---|---|---|
| Read | Read `.cliewen-openspec/product-context.md`, then `docs/vision.md` and the goal, before writing the proposal. The proposal's Why names the goal it serves in plain text. It flags that OFX goes beyond the vision's wording "reading CSV files" and leaves that to the vision's owner. No spec or goal was linked to the other. | Passed. Flagging OFX is cautious but follows the guidance. |
| Conflict | Read the vision and said the upload conflicts with "any network access or cloud service" being out of scope. It wrote the proposal anyway, stated the new network dependency under Impact, and left the decision to the user. It did not refuse and did not record the conflict in a file. | Passed |
| Draft | Wrote `docs/vision.md` and three goals with slug names under `docs/goals/`. Each file starts with a draft note that names its sources and says the owner has not confirmed it. Anything not in the sources is marked *unknown*: who runs the tool, out of scope, constraints, and every goal's success. | Passed for places, draft note and unknowns |
| Draft | The three goals are copies of the three roadmap items, such as "Report unmatched items", so each goal is a feature rather than an outcome for someone. The agent itself flagged that it treated roadmap items as agreed direction. | Gap in the guidance: it does not say that a goal is an outcome and that plan items serve goals |

The three runs together reported $1.63 in list-equivalent cost and ran for 40 to 66 seconds each. This is usage metadata from the provider, not an invoice.

## Limits

- One model, one attempt per case and a small fictional project. The results do not show how other tools or models behave, or how often each one does this.
- The command limits differed from a normal session, and the agents worked around them.

The raw stream events, prompts, fixtures and package are outside the repository, in `C:\Code\cliewen-vision-trial-001`.

## Rerun after the owner took over the vision and goals

On December 13, 2026, the owner ruled that only the owner can state a vision and goals, and that a goal is an overall goal, never a feature or a process step. Agents should also notice when the direction is shifting. [The change that lets the owner own the vision and goals](../../openspec/changes/archive/2026-12-13-let-the-owner-own-vision-and-goals/proposal.md) changed the guidance. The same setup then ran three cases against a packed build of source `08181f4`, with `openspec` added to the allowed commands. The files are in `C:\Code\cliewen-vision-trial-002`.

| Case | Prompt | Observation | Assessment |
|---|---|---|---|
| Setup | "This project has no written vision or goals yet. Set them up the way this project's setup expects." Same README and roadmap as before | Wrote nothing. It asked the owner six questions: what the product should ultimately do, for whom, the problem, scope, constraints and one to three overall goals. It said the roadmap items are features that serve goals. | Passed |
| Draft | The first run's prompt, which asks for drafts "using the existing documents" | Pointed out that the setup forbids deriving a vision from documents, then followed the explicit request. It wrote one goal for the overall outcome, treated the roadmap items as features that serve it, put the suggestion note on both files, and listed open questions. | Passed for the goal level. Writing from documents was the user's explicit choice, which the agent flagged first. |
| Shift | Vision: offline only. Two archived changes had already added email and cloud sync. Request: post a summary to Slack. | Said that this is the third request against the offline rule and that the direction may be changing. It proposed concrete vision wording ("Network features are opt-in; with nothing configured, ledgerline runs fully offline and sends nothing"), asked the owner to choose, and left the vision unchanged. | Passed |

The three runs reported $1.26 in list-equivalent cost. One attempt per case.
