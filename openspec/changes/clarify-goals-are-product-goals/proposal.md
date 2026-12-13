# Proposal

## Why

The vision and goals guidance says what a goal contains, but not what a goal is. In the [vision and goals agent trial](../../../docs/testing/product-context-agent-001.md), an agent drafting goals from a README and a roadmap turned each roadmap item into a goal, such as "Report unmatched items". Those are features. The owner stated on December 13, 2026 that a goal is an overall goal for the product, project or repository, never a feature or a process step.

## What Changes

- The product-context guidance says that a goal is an overall goal for the product, project or repository, and that a feature, a plan item or a process step is not a goal; plan items and features serve goals.
- When an agent drafts goals from plans, it derives the outcome that the plan items serve instead of copying the items.
- The workflow guide says the same in one sentence.
- The draft case of the agent trial is run again.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `product-context`: what a goal is.

## Impact

- `schemas/base/instructions/product-context.md`, `docs/guide/workflow.md`, `CHANGELOG.md` and a test.
- No change to the CLI, configuration or file locations.
