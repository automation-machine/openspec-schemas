# A project can check that every change followed its flow

<!-- Drafted by the agent on December 20, 2026 at the owner's request. The owner confirms or corrects it. -->

**Who wants it:** Developers and judges who accept work they did not watch being done, and a software factory that runs changes without a person present.

**Why:** Tests check the code. They do not show how the work was done: whether the plan was approved before the code was written, whether the result was accepted before it landed, or why a small change skipped the plan. When agents do the work, a project needs to check the work as well as the code.

**Success:** For any range of commits, a project can run one check and learn which runs of which flows produced them. Every change belongs to a run, on the direct route as well as the tracked one, and each run says why the change was made. The check names each step that was skipped, each step taken out of order and each change that no run recorded, and it gives the same answer whether a person or an agent did the work.

A judge receives what the check found as a decision request. The check reports what the records and the repository show; whether the work is correct stays a judge's call.
