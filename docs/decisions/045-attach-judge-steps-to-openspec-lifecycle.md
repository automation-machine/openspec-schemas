---
type: decision
category: architecture
status: proposed
---
# Attach the judge steps to OpenSpec's lifecycle actions

## Context

Plan approval and acceptance of the result are written into Cliewen's custom schemas. OpenSpec's own apply and archive skills do not read that text when a user asks them directly to implement or archive a change. [The lifecycle investigation](../../openspec/changes/hook-into-openspec-lifecycle/investigation.md) showed that an agent started from those skills skipped both steps. With OpenSpec lifecycle actions configured, the same agent asked for approval before implementing and for acceptance before archiving. OpenSpec 2.3 added lifecycle actions; a custom schema cannot declare them, only `openspec/config.yaml` or a preset can.

## Decision

Cliewen adds its judge steps and closure as lifecycle actions in `openspec/config.yaml` and keeps its custom schemas:

| Hook | Cliewen action |
|---|---|
| `change.apply.before` | Continue only with an approved plan; otherwise request approval and stop. |
| `change.archive.before` | Archive only an accepted result; otherwise request acceptance and stop. |
| `change.archive.completed` | Apply the closure guidance, including integration. |

`init` and `update` own only actions and triggers whose IDs start with `cliewen-`, keep everything else in the block, and `uninstall` removes them.

The baseline stays OpenSpec 2. The actions are an added layer: OpenSpec 2.0 to 2.2 ignore the `lifecycle` block without an error, and the judge steps then work through the schema text as before. From OpenSpec 2.3 the actions also hold in OpenSpec's own skills. Cliewen tells the user when the `openspec` it finds is older than 2.3, without refusing.

Cliewen is not shipped as an OpenSpec preset. A preset must carry its schemas in its own collection, so the schemas would leave `openspec/schemas/` and installation would change, without a gain for the judge steps.

## Consequences

- The judge steps hold whichever OpenSpec skill or router the user starts from.
- An `openspec` older than 2.3 on the agent's PATH skips lifecycle actions without a warning from OpenSpec, so Cliewen's guides and its version notice name 2.3 as the version that enables them.
- A project's own lifecycle actions run alongside Cliewen's; a broken block stops OpenSpec's apply and archive until it is fixed.
