import {readFileSync} from 'node:fs';

// Resolve packaged sources independently of the consumer's working directory.
export function template(relative: string): string {
  return readFileSync(new URL('../schemas/' + relative, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
}

export function instruction(relative: string): string {
  return template(relative).trim().split(/\n/).map(line => line.trim()).join(' ');
}

const testingApproach = instruction('base/instructions/testing-approach.md');
export function deliveryTestingInstruction(step: 'tasks' | 'apply'): string {
  return instruction(`delivery/instructions/${step}.md`).replace('${testingApproach}', testingApproach);
}

export const routing = ['routing', 'writing', 'humanizer', 'learnings', 'diagrams', 'documentation-checks', 'work-scoping', 'context-entry', 'decision-capture'].map(name => instruction(`base/instructions/${name}.md`)).join(' ') + ' Read .cliewen-openspec/planning.md for optional planning guidance; features.planning controls its planning-specific requests. For relevant integration/review work with ciInspection configured and enabled, read .cliewen-openspec/ci-inspection.md for advisory host inspection; this adds no integration authorization.';
