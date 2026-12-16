# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Add `schemas/base/instructions/decision-capture.md` to the shared routing and to the installed `closure.md`. Tests (Unit): "Every step carries the decision guidance", "The user answers the agent's question" and "A quirk with learning notes off", positive and negative. Check: `npm test`.
- [x] 1.2 Make the design step link to decision records, and add `inferred` with its rule to the decision record template. Tests (Unit): "The template explains inferred records", positive and negative. Check: `npm test`.
- [x] 1.3 Turn learnings on by default, add the one-time switch in `update`, and add the `source` field to the learning template. Tests (Integration and Unit): "A new project has learnings on", "Relevant lesson in a custom documentation root", "Conflicting or retired guidance", "Updating an older installation" and "A note found by chance", positive and negative. Check: `npm test`.
- [x] 1.4 Turn learnings on in this repository's configuration, update `docs/configuration.md`, the decisions and workflow guides and `CHANGELOG.md`, and remove milestone 9's delivered work from the plan. Check: `cliewen-openspec docs check`.

## Final review

- [x] 2.1 Run `npm test`, `cliewen-openspec docs check` and `openspec validate record-product-decisions`, collect evidence and review each case with controlled faults.
- [x] 2.2 Run an agent trial from OpenSpec's own skills with a packed build, with `--setting-sources project,local`: one case per source, the quirk case with learning notes on and off, a trivial case, and a decision made in chat before the user asks for a proposal. Record the report under `docs/testing/`: [the decision capture trial](../../../../docs/testing/decision-capture-agent-001.md).

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
