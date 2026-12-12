# Tasks

<!-- Read decision.md first. Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. Scenario names refer to specs/product-context/spec.md. -->

## Work and completion checks

- [x] 1.1 Register the `product-context` prefix `PCTX` and assign IDs to the spec scenarios. Check: `cliewen-openspec ac next` succeeded and `openspec validate add-vision-and-goals` passes.
- [x] 1.2 Draft this repository's `docs/vision.md` and first goals under `docs/goals/` from the README, the change engine plan and Decision 035, each with the draft note and its sources, for the owner to correct and confirm with the plan approval. Use the Humanizer skill. Check: `cliewen-openspec docs check`.
- [x] 1.3 Extend `schemas/base/instructions/product-context.md`: the two places, reading them before proposing or scoping work, the vision's and a goal's sections, slug names without number or status, agreed direction only, no links between specs and goals, the draft note, and leaving a conflict with the vision to the judge. Tests (Unit): "A project keeps a vision and goals", "Writing a goal", "Specs and goals stay unlinked", "An agent drafts from existing sources" and "A request goes against the vision". Tests (Integration): "A project has no vision or goals". Check: `npm test`.
- [ ] 1.4 Write Decision 044 at `docs/decisions/044-vision-and-goals-in-known-places.md`, amending Decision 025 to name the places; add an amendment note to Decision 025 and update the decisions index. Use the Humanizer skill. Check: `cliewen-openspec docs check`.
- [ ] 1.5 Update the product-context sections of `docs/guide/workflow.md` and `docs/configuration.md` with the places, an example vision and goal, and the draft note, replacing the optional `goal.md` mention. Use the Humanizer skill. Check: `npm test` and `cliewen-openspec docs check`.
- [ ] 1.6 Add a `CHANGELOG.md` entry for adopters: where agents look for a vision and goals, that both are optional and installation creates neither, and how drafts are marked. Check: `cliewen-openspec docs check`.
- [ ] 1.7 Remove the draft notes from `docs/vision.md` and the goals as the owner confirmed them in the plan approval, with the owner's corrections applied. Check: `cliewen-openspec docs check`.

## Final review

- [ ] 2.1 Review the delivery against the proposal, decision and specs, run `npm test`, `cliewen-openspec docs check` and `openspec validate add-vision-and-goals`, collect evidence for the scenarios, and review each test case with a controlled fault.

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` for this change once; after `accept`, archive and push.
- [ ] 3.2 Mark milestone 4a done in `docs/plans/change-engine.md` as direct work after integration.
