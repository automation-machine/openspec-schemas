# Design

## Approach

Remove the cause instead of widening the check, as [Decision 055: Name active changes in plain text](../../../../docs/decisions/055-name-active-changes-in-plain-text.md) records.

- `writing.md` applies to every artifact and handoff. It gains one rule: outside `openspec/changes/`, name an active change in plain text and link to specs or decision records. A link to an archived change is stable and stays allowed.
- `closure.md` replaces "repair affected moved-file links" with repairing links inside the archived change, and repeats the plain-text rule, because an archive session may read only the closure reference.
- `learning.md` asks for the change's name in `source` instead of a link.

`decision check` already allows every path under `openspec/changes/` and `openspec/specs/` to change after acceptance, so repairs inside the archived change need no code change.

## Risks

- An agent may still link a change from a durable document. The check then rejects the integration as before, which is visible and safe; the guidance only makes it rarer.
- A plain-text name is not clickable. Readers find the change by its name, which the archive folder keeps after the date prefix.
