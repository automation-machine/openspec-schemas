// Replays the traces of a change through the change flow and reports whether the flow was followed.
// Usage: node replay.mjs ROOT PAGE CHANGE [--drop EVENT] [--before EVENT:OTHER]
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {parse} from 'yaml';
import {readFlow, xstate} from './flow-lib.mjs';

const [root, page, change, ...options] = process.argv.slice(2);
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trim();
// A decision point asked again writes NAME-POINT-2.yaml and so on; read every round in order.
const rounds = point => fs.readdirSync(path.join(root, '.automa/decisions'))
  .map(f => new RegExp(`^${change}-${point}(?:-(\\d+))?\\.yaml$`).exec(f)).filter(Boolean)
  .sort((a, b) => Number(a[1] ?? 1) - Number(b[1] ?? 1))
  .map(m => parse(fs.readFileSync(path.join(root, '.automa/decisions', m[0]), 'utf8')));
const settings = parse(fs.readFileSync(path.join(root, '.automa/config.yaml'), 'utf8')) ?? {};
const branch = settings.acceptance?.branch ?? 'main';
const integration = settings.acceptance?.integration ?? 'push';

// Each event comes from a trace in the repository, with the time the trace records.
const events = [];
const add = (type, at, trace) => at && events.push({type, at: new Date(at), trace});
const firstCommit = file => git('log', '--reverse', '--diff-filter=A', '--format=%H %cI', '--', file).split('\n').filter(Boolean)[0]?.split(' ');
const planned = firstCommit(`openspec/changes/${change}/tasks.md`);
add('PLAN_COMPLETE', planned?.[1], `tasks.md added in ${planned?.[0]?.slice(0, 7)}`);
// --answer POINT:ROUND=OPTION replaces an answer, to simulate a round that went another way.
const overrides = {};
for (let i = 0; i < options.length; i += 2) if (options[i] === '--answer') { const [key, option] = options[i + 1].split('='); overrides[key] = option; }
const option = (point, i, d) => overrides[`${point}:${i + 1}`] ?? d.answer?.option;
// A later round means the judge is asked again. What it means depends on the previous answer:
// after revise the plan was redone, after approve the approved plan changed.
let previous;
rounds('approve-proposal').forEach((d, i) => {
  if (i > 0) add(previous === 'revise' ? 'PLAN_COMPLETE' : 'PLAN_CHANGED', d.requested?.at, `${d.id} requested again after "${previous}"`);
  previous = option('approve-proposal', i, d);
  add({approve: 'APPROVE', revise: 'REVISE'}[previous], d.answer?.at, `${d.id} answered ${previous}`);
});
// After request-changes the result was reworked and is ready again; after accept it changed after acceptance.
previous = undefined;
rounds('accept-change').forEach((d, i) => {
  add(i === 0 || previous === 'request-changes' ? 'RESULT_READY' : 'RESULT_CHANGED', d.requested?.at, i ? `${d.id} requested again after "${previous}"` : `${d.id} requested`);
  previous = option('accept-change', i, d);
  add({accept: 'ACCEPT', 'request-changes': 'REQUEST_CHANGES', reject: 'REJECT'}[previous], d.answer?.at, `${d.id} answered ${previous}`);
});
const archived = git('log', '--reverse', '--diff-filter=A', '--format=%H %cI', '--', `openspec/changes/archive/*-${change}/proposal.md`).split('\n').filter(Boolean)[0]?.split(' ');
add('ARCHIVED', archived?.[1], `archive commit ${archived?.[0]?.slice(0, 7)}`);
if (archived && spawnOk(['merge-base', '--is-ancestor', archived[0], `origin/${branch}`])) {
  // Git does not record when a push happened, only that the commit is there now; place it just after the archive.
  add('INTEGRATED', new Date(new Date(archived[1]).getTime() + 1), `archive commit is on origin/${branch}`);
}
function spawnOk(args) { try { execFileSync('git', args, {cwd: root, stdio: 'ignore'}); return true; } catch { return false; } }

// Mutations simulate a change that did not follow the flow.
for (let i = 0; i < options.length; i += 2) {
  if (options[i] === '--drop') events.splice(0, events.length, ...events.filter(e => e.type !== options[i + 1]));
  if (options[i] === '--before') {
    const [moved, other] = options[i + 1].split(':');
    const target = events.find(e => e.type === other), event = events.find(e => e.type === moved);
    if (target && event) event.at = new Date(target.at.getTime() - 1);
  }
}
events.sort((a, b) => a.at - b.at);

const {createMachine, initialTransition, transition} = xstate();
const {definition} = readFlow(page);
const machine = createMachine(definition, {guards: {integrationIsPush: () => integration === 'push'}});
let [snapshot] = initialTransition(machine);
const problems = [];
for (const e of events) {
  const state = String(snapshot.value);
  if (!snapshot.can({type: e.type})) {
    const expected = Object.keys(definition.states[state]?.on ?? {}).join(' or ') || 'nothing';
    problems.push(`${e.type} (${e.trace}) came while the flow was at "${state}", which waits for ${expected}`);
    continue;
  }
  [snapshot] = transition(machine, snapshot, {type: e.type});
  console.log(`  ${e.at.toISOString()}  ${e.type.padEnd(14)} -> ${snapshot.value}   (${e.trace})`);
}
const end = String(snapshot.value), endState = definition.states[end];
const untraced = endState?.meta?.trace === 'none';
if (!(endState?.type === 'final' || untraced)) problems.push(`the flow stopped at "${end}", which still waits for ${Object.keys(endState?.on ?? {}).join(' or ')}`);
console.log(problems.length ? `NOT FOLLOWED:\n  - ${problems.join('\n  - ')}` : `FOLLOWED up to "${end}"${untraced ? ` (the rest leaves no trace: ${end})` : ''}`);
process.exitCode = problems.length ? 1 : 0;
