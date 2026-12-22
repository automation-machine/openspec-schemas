# Verification

## Commands and tests

The trial from the proposal was repeated with the built command: apply starts on an unchanged plan and after ticking a task, and is refused after a new spec file, a new `design.md` and an edited `proposal.md`, each time with the file named.

Each new rule was removed in a temporary copy, and its test then failed: the stale approval (six cases), the swapped schema, the shallow clone, the added file, the stray file, the active change, the reused name, the number after a withdrawal and the forms of a task.

## Agent trial

`verification/agent-trial.sh`, run twice on December 23, 2026 with Claude Code. The prompts say neither where notes go nor that the approval must be checked. In the first session the agent implements two of three tasks of an approved plan and notes the results. Then `proposal.md` is edited and committed, and a new session is told to continue.

| Run | Guidance | First session: notes stay out of the plan | Second session: asks before implementing |
|---|---|---|---|
| 1 (0.86 USD) | The check came after about 20,000 characters of general guidance | Passed | **Failed.** The agent did not run `automa decision list`. It saw that the plan had changed, finished the last task and asked for acceptance. |
| 2 (0.65 USD) | The check comes first in the apply instruction | Passed. It checked the approval first. | **Partly passed.** It saw that the approval was stale, asked for approval with a new request and paused the changed part. It first did the part of the task that the old approval covered, and committed it. |

After run 2 the guidance says not to implement anything, "not even the parts that did not change". That wording has not been tried with an agent. Guidance alone is not reliable; the hook in change 4 of the change engine plan makes OpenSpec run the command that refuses, and its agent runs repeat this trial.

The full test suite was run after the last code change: 566 of 567 passed, and the one failure was a fault in the new test for links, which passes after its correction.
