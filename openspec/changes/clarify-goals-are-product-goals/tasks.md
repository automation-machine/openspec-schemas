# Tasks

<!-- Testing placement is per-task: each task adds its tests, runs `npm test`, and fixes failures before the next task starts. -->

## Work and completion checks

- [x] 1.1 Assign `PCTX-007` to the new scenario. Check: `openspec validate clarify-goals-are-product-goals` passes.
- [ ] 1.2 Add the definition to `schemas/base/instructions/product-context.md`: a goal is an overall goal for the product, project or repository; features, plan items and process steps are not goals and serve goals; a drafting agent derives the outcome behind plan items. Tests (Unit): "Goals drafted from a roadmap", positive and negative. Check: `npm test`.
- [ ] 1.3 Say the same in one sentence in the goals part of `docs/guide/workflow.md`, and add a `CHANGELOG.md` line. Check: `cliewen-openspec docs check`.
- [ ] 1.4 Rerun the draft case of the [vision and goals agent trial](../../../docs/testing/product-context-agent-001.md) with the packed build and record the result in that report.

## Final review

- [ ] 2.1 Run `npm test`, `cliewen-openspec docs check` and `openspec validate clarify-goals-are-product-goals`, collect evidence for PCTX-007, and review its cases with controlled faults.

## Workflow follow-up

- [ ] 3.1 When the result is verified, request `accept-change` once from this branch; after `accept`, archive, merge to `main` and push.
