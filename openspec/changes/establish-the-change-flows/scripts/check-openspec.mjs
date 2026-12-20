// Compares the read-only OpenSpec pages with the installed OpenSpec: version, workflows and lifecycle hooks.
// Usage: FLOW_TOOLS=DIR node check-openspec.mjs docs/flows OPENSPEC_PACKAGE_DIR
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {readAll} from './flow-lib.mjs';

const [dir, pkg] = process.argv.slice(2);
const yaml = createRequire(path.join(process.env.FLOW_TOOLS, 'package.json'))('yaml');
const flows = readAll(dir);
const hookPage = fs.readFileSync(path.join(dir, 'openspec-hook-points.md'), 'utf8');
const listed = yaml.parse(/```yaml hooks\r?\n([\s\S]*?)```/.exec(hookPage)[1]);

export function problems(installed) {
  const out = [];
  const lifecycle = flows.get('openspec-change-lifecycle');
  const placed = new Set([...(lifecycle.meta.outsideLifecycle ?? []), ...Object.values(lifecycle.states).flatMap(s => s.meta?.workflows ?? [])]);
  for (const id of ['openspec-change-lifecycle', 'openspec-create', 'openspec-apply', 'openspec-archive'])
    if (flows.get(id).meta.openspec !== installed.version) out.push(`${id} is described for OpenSpec ${flows.get(id).meta.openspec}, installed is ${installed.version}`);
  if (listed.openspec !== installed.version) out.push(`the hook points are described for OpenSpec ${listed.openspec}, installed is ${installed.version}`);
  for (const w of installed.workflows) if (!placed.has(w)) out.push(`OpenSpec workflow "${w}" has no place in the lifecycle`);
  for (const w of placed) if (!installed.workflows.includes(w)) out.push(`the lifecycle names "${w}", which OpenSpec does not have`);
  const ids = new Set(listed.hookPoints.map(h => h.id));
  const lifecycleHooks = listed.hookPoints.filter(h => h.id.startsWith('change.')).map(h => h.id);
  for (const h of installed.hooks) if (!ids.has(h)) out.push(`OpenSpec lifecycle hook "${h}" is not in the list of hook points`);
  for (const h of lifecycleHooks) if (!installed.hooks.includes(h)) out.push(`the list names the lifecycle hook "${h}", which OpenSpec does not have`);
  // Every hook a flow attaches to must be a listed hook point.
  for (const [id, flow] of flows) for (const [name, state] of Object.entries(flow.states))
    for (const h of [].concat(state.meta?.hooks ?? [], state.meta?.hook ?? [])) if (!ids.has(h)) out.push(`${id}.${name} attaches to "${h}", which is not a listed hook point`);
  return out;
}

const {ALL_WORKFLOWS} = await import(pathToFileURL(path.join(pkg, 'dist/core/profiles.js')).href);
const {LIFECYCLE_HOOKS} = await import(pathToFileURL(path.join(pkg, 'dist/core/lifecycle.js')).href);
const installed = {version: JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8')).version, workflows: [...ALL_WORKFLOWS], hooks: [...LIFECYCLE_HOOKS]};
const cases = {
  'installed OpenSpec': installed,
  'OpenSpec adds a workflow "review"': {...installed, workflows: [...installed.workflows, 'review']},
  'OpenSpec drops "verify"': {...installed, workflows: installed.workflows.filter(w => w !== 'verify')},
  'OpenSpec drops the hook change.archive.completed': {...installed, hooks: installed.hooks.filter(h => h !== 'change.archive.completed')},
  'OpenSpec adds a hook change.verify.completed': {...installed, hooks: [...installed.hooks, 'change.verify.completed']},
  'OpenSpec 2.5.0': {...installed, version: '2.5.0'},
};
for (const [name, openspec] of Object.entries(cases)) { const found = problems(openspec); console.log(`${name}: ${found.length ? found.join('; ') : 'matches'}`); }
