// Replays what a change left in this repository through today's tracked route and says whether it followed the flow.
// Usage: FLOW_TOOLS=DIR node replay-history.mjs ROOT docs/flows CHANGE [CHANGE ...]
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readAll, flatten} from './flow-lib.mjs';
import {replay} from './replay-lib.mjs';

const [root, dir, ...changes] = process.argv.slice(2);
const yaml = createRequire(path.join(process.env.FLOW_TOOLS, 'package.json'))('yaml');
const git = (...args) => { try { return execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim(); } catch { return ''; } };
const flow = flatten(readAll(dir), 'tracked-change');
const firstCommit = glob => git('log', '--reverse', '--diff-filter=A', '--format=%H %cI', '--', glob).split('\n').filter(Boolean)[0]?.split(' ');

for (const change of changes) {
  const folder = fs.readdirSync(path.join(root, 'openspec/changes/archive')).find(n => n.replace(/^\d{4}-\d{2}-\d{2}-/, '') === change);
  const base = folder ? `openspec/changes/archive/${folder}` : `openspec/changes/${change}`;
  const schema = yaml.parse(fs.readFileSync(path.join(root, base, '.openspec.yaml'), 'utf8')).schema;
  const hasTasks = !schema.endsWith('-discovery');
  const events = [];
  const add = (type, at, source) => at && events.push({type, at: new Date(at), source});
  const last = hasTasks ? 'tasks.md' : 'decision.md';
  const planned = firstCommit(`openspec/changes/${change}/${last}`) ?? firstCommit(`openspec/changes/archive/*-${change}/${last}`);
  add('PLAN_COMPLETE', planned?.[1], `${last} first committed`);
  const rounds = point => fs.readdirSync(path.join(root, '.automa/decisions')).map(f => new RegExp(`^${change}-${point}(?:-(\\d+))?\\.yaml$`).exec(f)).filter(Boolean)
    .sort((a, b) => Number(a[1] ?? 1) - Number(b[1] ?? 1)).map(m => yaml.parse(fs.readFileSync(path.join(root, '.automa/decisions', m[0]), 'utf8')));
  let previous;
  rounds('approve-proposal').forEach((d, i) => {
    if (i > 0) add(previous === 'revise' ? 'PLAN_COMPLETE' : 'PLAN_CHANGED', d.requested?.at, `${d.id} requested again after ${previous}`);
    previous = d.answer?.option; add({approve: 'APPROVE', revise: 'REVISE'}[previous], d.answer?.at, `${d.id} answered ${previous}`);
  });
  previous = undefined;
  rounds('accept-change').forEach((d, i) => {
    if (hasTasks || i > 0) add(i === 0 || previous === 'request-changes' ? 'RESULT_READY' : 'RESULT_CHANGED', d.requested?.at, `${d.id} requested`);
    previous = d.answer?.option; add({accept: 'ACCEPT', 'request-changes': 'REQUEST_CHANGES', reject: 'REJECT'}[previous], d.answer?.at, `${d.id} answered ${previous}`);
  });
  const archived = firstCommit(`openspec/changes/archive/*-${change}/proposal.md`);
  add('ARCHIVED', archived?.[1], `archive commit ${archived?.[0]?.slice(0, 7)}`);
  // Git does not record when a push happened, only that the commit is there now; it is replayed last.
  if (archived && git('merge-base', '--is-ancestor', archived[0], 'origin/main') !== null && git('branch', '-r', '--contains', archived[0]).includes('origin/main'))
    events.sort((a, b) => a.at - b.at), events.push({type: 'INTEGRATED', source: 'archive commit is on origin/main'});
  else events.sort((a, b) => a.at - b.at);
  const result = replay(flow, events, {schemaHasTasks: hasTasks});
  console.log(`${change} (${schema.replace(/^(automa|cliewen)-/, '')}): ${events.map(e => e.type).join(' > ')}`);
  console.log(`  ${result.followed ? `followed; ended in ${result.state}` : `NOT followed: ${result.problem}`}`);
}
