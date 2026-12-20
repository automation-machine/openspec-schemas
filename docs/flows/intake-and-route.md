---
type: flow
---
# Intake and route

How a piece of work becomes a run. The actor reads the project's intent, may explore the idea first, and then the judge chooses the route: *direct* for small work, *tracked* for work that goes through a change with a plan. The question that separates them is whether the work changes accepted behavior or needs a plan that someone should approve.

## Today

The route is the judge's choice, and nothing records it. A direct change leaves no Automa record at all.

```yaml flow
id: intake
initial: readIntent
meta: {by: automa}
states:
  readIntent:
    meta: {label: "Read vision, goals and relevant learnings", hook: schema, setting: contextSelection.mode, trace: none, next: READ}
    on:
      READ: chooseRoute
      EXPLORE: explore
  explore:
    meta: {label: Explore the idea, by: openspec, optional: true, trace: none, next: EXPLORED}
    on:
      EXPLORED: chooseRoute
      DROPPED: dropped
  chooseRoute:
    meta: {label: Choose the route, kind: judge, trace: none}
    on:
      DIRECT: direct
      TRACKED: tracked
      DROP: dropped
  direct:
    type: final
  tracked:
    type: final
  dropped:
    type: final
```

<!-- flow-diagram:intake:start -->
```mermaid
stateDiagram-v2
  readIntent : Read vision, goals and relevant learnings
  explore : Explore the idea<br/>optional
  chooseRoute : Choose the route
  [*] --> readIntent
  readIntent --> chooseRoute : READ
  readIntent --> explore : EXPLORE
  explore --> chooseRoute : EXPLORED
  explore --> dropped : DROPPED
  chooseRoute --> direct : DIRECT
  chooseRoute --> tracked : TRACKED
  chooseRoute --> dropped : DROP
  direct --> [*]
  tracked --> [*]
  dropped --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class explore openspec
  class readIntent automa
  class chooseRoute judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:intake:end -->

## Target

> **Draft.** The target is not accepted. It rests on open questions of the investigation that established these flows, and it is reviewed and simplified one flow at a time.

Two steps are added. Intake starts by [cleaning up](closure.md#cleaning-up) work that was integrated since last time, such as a pull request that has been merged. And when an exploration becomes work, what was agreed in the conversation is written into the repository before the route is chosen: choices as decision records, understanding into the architecture or the guide, and work into the plan or the inbox. Today this is a temporary rule in this repository's `AGENTS.md`. The route choice itself stays unrecorded here; the direct flow records it with its reason, and a tracked change is its own record.

```yaml flow
id: intake-target
initial: cleanUp
meta: {by: automa}
states:
  cleanUp:
    meta: {label: Clean up finished work, subflow: cleanup, setting: cleanup.enabled}
    on:
      CLEANED: readIntent
      NOTHING_TO_DO: readIntent
  readIntent:
    meta: {label: "Read vision, goals and relevant learnings", hook: schema, setting: contextSelection.mode, trace: none, next: READ}
    on:
      READ: chooseRoute
      EXPLORE: explore
  explore:
    meta: {label: Explore the idea, by: openspec, optional: true, trace: none, next: EXPLORED}
    on:
      EXPLORED: capture
      DROPPED: dropped
  capture:
    meta: {label: Write down what was agreed, setting: to be named, trace: none, next: CAPTURED}
    on:
      CAPTURED: chooseRoute
  chooseRoute:
    meta: {label: Choose the route, kind: judge, trace: none}
    on:
      DIRECT: direct
      TRACKED: tracked
      DROP: dropped
  direct:
    type: final
  tracked:
    type: final
  dropped:
    type: final
```

<!-- flow-diagram:intake-target:start -->
```mermaid
stateDiagram-v2
  cleanUp : Clean up finished work<br/>subflow: cleanup
  readIntent : Read vision, goals and relevant learnings
  explore : Explore the idea<br/>optional
  capture : Write down what was agreed
  chooseRoute : Choose the route
  [*] --> cleanUp
  cleanUp --> readIntent : CLEANED
  cleanUp --> readIntent : NOTHING_TO_DO
  readIntent --> chooseRoute : READ
  readIntent --> explore : EXPLORE
  explore --> capture : EXPLORED
  explore --> dropped : DROPPED
  capture --> chooseRoute : CAPTURED
  chooseRoute --> direct : DIRECT
  chooseRoute --> tracked : TRACKED
  chooseRoute --> dropped : DROP
  direct --> [*]
  tracked --> [*]
  dropped --> [*]
  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f
  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16
  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00
  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827
  class explore openspec
  class cleanUp,readIntent,capture automa
  class chooseRoute judge
```

Blue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.
<!-- flow-diagram:intake-target:end -->
