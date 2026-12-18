// Compares the read-only lifecycle flow with the installed OpenSpec: version and workflow ids.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFlow} from './flow-lib.mjs';

export function lifecycleProblems(definition, installed) {
  const placed = new Set([...(definition.meta?.outsideLifecycle ?? []), ...Object.values(definition.states).flatMap(s => s.meta?.workflows ?? [])]);
  const problems = [];
  if (definition.meta?.openspec !== installed.version) problems.push(`described for OpenSpec ${definition.meta?.openspec}, installed is ${installed.version}`);
  for (const w of installed.workflows) if (!placed.has(w)) problems.push(`OpenSpec workflow "${w}" has no place in the lifecycle flow`);
  for (const w of placed) if (!installed.workflows.includes(w)) problems.push(`the lifecycle flow names "${w}", which OpenSpec does not have`);
  return problems;
}

const [root, page] = process.argv.slice(2);
const pkg = path.join(root, 'node_modules/@fission-ai/openspec');
const {ALL_WORKFLOWS} = await import(pathToFileURL(path.join(pkg, 'dist/core/profiles.js')).href);
const installed = {version: JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8')).version, workflows: ALL_WORKFLOWS};
const {definition} = readFlow(page);
const cases = {
  'installed OpenSpec': installed,
  'OpenSpec adds a workflow "review"': {...installed, workflows: [...installed.workflows, 'review']},
  'OpenSpec drops "verify"': {...installed, workflows: installed.workflows.filter(w => w !== 'verify')},
  'OpenSpec 2.5.0': {...installed, version: '2.5.0'},
};
for (const [name, openspec] of Object.entries(cases)) {
  const problems = lifecycleProblems(definition, openspec);
  console.log(`${name}: ${problems.length ? problems.join('; ') : 'matches'}`);
}
