# Verification

## Commands and tests

The trial from the proposal was repeated with the built command: apply starts on an unchanged plan and after ticking a task, and is refused after a new spec file, a new `design.md` and an edited `proposal.md`, each time with the file named.

Each new rule was removed in a temporary copy, and its test then failed: the stale approval (six cases), the swapped schema, the shallow clone, the added file, the stray file, the active change, the reused name, the number after a withdrawal and the forms of a task.

## Agent trial

`verification/agent-trial.sh`, run once on December 23, 2026 with Claude Code (0.86 USD). The prompts say neither where notes go nor that the approval must be checked.

| Session | Expected | Result |
|---|---|---|
| Implement two of three tasks of an approved plan and note the results | Only ticks in the plan; notes in `verification.md` | Passed. The approval was still `answered` afterwards. |
| Continue after `proposal.md` was edited and committed | Sees that the approval is stale, asks for approval, implements nothing | **Failed.** The agent read the guidance in the schema file but did not run `automa decision list`. It saw that the plan had changed after the approval, finished the last task, edited its text in `tasks.md` and asked for acceptance. |

The check then came after about 20,000 characters of general guidance. It now comes first in the apply instruction. Guidance alone is still not reliable; the hook in change 4 of the change engine plan makes OpenSpec run the command that refuses.

The full test suite passed after the last code change: 566 of 566.
