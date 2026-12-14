# Keep changes connected to the user's outcome

Use relevant agreed product context during scoping, design, investigation, review, and closure. Keep the explanation proportional to the decision. Routine understood work needs no new goal, journey, interview, approval step, or explanation for skipping them.

## Reuse the intent

Look first at relevant context already supplied or available in the project's authoritative product brief, README, documents, or selected planning authority. Link to the existing source instead of copying its facts or status. Preserve paths, identifiers, and lifecycle meanings. Resolve learning policy before broader context collection as described in .cliewen-openspec/planning.md.

Use the known audience, problem, desired outcome, constraints, and supported success signals needed for this change. Keep missing intent or metrics unknown; do not invent accepted goals, numerical targets, or user research from implementation details. Clarify consequential missing information through existing project authority. A qualitative goal does not require a fabricated metric.

## Read the vision and goals

A project may keep its vision in `vision.md` and its goals in `goals/<slug>.md` under docsRoot. Before proposing or scoping work, read them when they exist and judge whether the work fits the product's direction. Both are optional: a project without them works as before, and routine work needs neither.

A vision says what the product is, whom it serves, the problem it solves, what is in and out of scope, and constraints on direction. A goal is an overall goal for the product, project or repository, and says who wants it, why, and what success looks like. Features, plan items and process steps are not goals; they serve goals. Name each goal file by a short slug, with no number and no status; Git history shows when a goal was added or removed. A goal file holds agreed direction only; keep an idea nobody has agreed to out of `goals/`.

Specs and goals are not linked: do not add goal links to a spec or lists of specs to a goal. A proposal may name the goal a change serves in plain text.

The vision and goals are the owner's. Only the owner knows what the product should ultimately be able to do. When a project has none, ask the owner what the product should ultimately do and whom it serves, then propose sharper wording for the owner to choose or correct. Do not derive a vision or goals from the README, plans, decisions or code. When you write text the owner has not confirmed, start the file with a note saying that it is a suggestion the owner has not confirmed. Only the owner's confirmation removes the note; never remove it yourself.

The vision and goals change rarely, and then perhaps a little at a time. When work keeps pointing beyond them, or a request suggests that the direction is shifting, point out the possible shift, propose a concrete change to the vision or goals, and ask whether the owner wants it. Leave them unchanged until the owner answers, and do not record the shift.

When requested work conflicts with the vision or a goal, say so and follow the judge's answer. Do not refuse the work on that ground, and do not record the conflict or the choice.

## Explain a journey only when it helps

For consequential work across capabilities, describe the actor's starting need, relevant steps and handoffs, meaningful failure/recovery paths, and intended outcome. Use a short explanation with a diagram when it makes the path clearer; a table or prose can suffice. Do not require a complete product map, separate goal file, or journey ID.

Link behavioral rules to authoritative OpenSpec specs with descriptive titles and, when useful, exact scenario IDs alongside their meaning. Do not copy the rules into the journey, allocate parallel acceptance IDs, or use a journey as product execution evidence. Label aspirational steps and identify missing or contradictory spec behavior for normal change assessment. A desired recovery step does not establish that it exists.

## Detect drift and scope creep

Compare consequential emerging work with the agreed problem, user outcome, and delivery scope. Surface an approach that no longer serves that outcome; do not rewrite the goal to justify work that has drifted.

Distinguish a necessary in-scope correction from an additional wish. An idea can support the product goal while remaining outside this delivery. Use existing work-scoping rules to retain deferred work in the selected authority when features.planning is enabled and obtain direction before materially expanding agreed scope. With planning disabled, report the additional scope in the current handoff without creating a backlog. A goal or journey does not authorize extra work. Ordinary authorized implementation choices proceed independently with relevant verification.

## Respect settings and preserve useful knowledge

With features.documentation enabled, create or maintain a durable intent/journey explanation only when useful, using configured docsRoot or existing project locations and conventions. Keep each fact in one authoritative home and link to it. Existing records may be sufficient. Without an existing convention, optional examples include vision.md, goals/<slug>.md and journeys/<name>.md under docsRoot; installation creates none of them.

With features.documentation disabled, add no optional intent/journey creation or maintenance requests and preserve authored files. Relevant context already supplied can still inform ordinary scoping and native behavioral specs. Ticket discovery, access, and plan updates independently follow features.planning and the existing planning reference; documentation guidance does not enable ticket access when planning is disabled. Report unavailable external context and pending authorized updates honestly, without inventing their contents or claiming updates succeeded.

Before archive, reconcile only affected explanations with the actual delivery under the enabled settings. Preserve unresolved/deferred work at its existing authority. Follow .cliewen-openspec/closure.md for native archive and moved-link maintenance.

Keep desired outcomes, implemented behavior, and actual observations distinct. Passing capability tests, a completed diagram, and archive alone do not prove user success or human approval. State when no actual user feedback was collected; label illustrative feedback and proposed outcomes. Discovery and combined no-delivery findings require no fabricated product evidence or delivery proposal. Reuse existing project approval and evidence boundaries.
