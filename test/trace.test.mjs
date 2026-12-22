import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {withStateLock} from '../dist/state-lock.js';
import {pathKind} from '../dist/trace-paths.js';
import {folderDigest, recordDirect} from '../dist/trace.js';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const sha = text => 'sha256:' + createHash('sha256').update(text).digest('hex');
const schema = tracks => `name: demo\nartifacts: []\napply:\n  requires:\n    - tasks\n  tracks: ${tracks}\n  instruction: "Do it"\n`;
const decision = (id, point, option) => `version: 1\nid: ${id}\npoint: ${point}\n${option ? `answer:\n  option: ${option}\n  by: A\n` : ''}`;

// A small project on `main`, with a Delivery schema that has tasks and a Discovery schema that has none.
// With `remote`, a bare repository is its `origin` and holds `main`.
function project(t, {remote = false, branch = 'main'} = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-trace-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), text); };
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const exists = file => fs.existsSync(path.join(root, file));
  const run = (executable, args, {expected = 0} = {}) => {
    const result = spawnSync(executable, args, {cwd: root, encoding: 'utf8', timeout: 30000});
    assert.equal(result.status, expected, result.error?.message ?? result.stderr + result.stdout);
    return result;
  };
  const git = (...args) => run('git', args).stdout.trim();
  const automa = (args, options) => run(process.execPath, [cli, ...args], options);
  const commit = message => { git('add', '-A'); git('commit', '-qm', message); return git('rev-parse', 'HEAD'); };
  const records = name => exists(`.automa/trace/${name}.jsonl`) ? read(`.automa/trace/${name}.jsonl`).split('\n').filter(Boolean) : [];
  const last = name => JSON.parse(records(name).at(-1));
  const blob = file => git('hash-object', file);
  git('init', '-q', '-b', branch);
  git('config', 'user.name', 'Fixture'); git('config', 'user.email', 'fixture@example.invalid'); git('config', 'core.autocrlf', 'false');
  write('.automa/config.yaml', `docsRoot: docs\n${branch === 'main' ? '' : `acceptance:\n  branch: ${branch}\n`}`);
  write('openspec/schemas/automa-delivery/schema.yaml', schema('tasks.md'));
  write('openspec/schemas/automa-discovery/schema.yaml', schema('null'));
  write('src/price.mjs', 'export const net = gross => gross * 0.8;\n');
  write('src/old.mjs', 'export const old = 1;\n');
  write('src/moved.mjs', 'export const moved = 1;\n');
  write('docs/README.md', '# Docs\n');
  const base = commit('base');
  if (remote) {
    const bare = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-trace-origin-'));
    t.after(() => fs.rmSync(bare, {recursive: true, force: true}));
    spawnSync('git', ['init', '-q', '--bare', bare]);
    git('remote', 'add', 'origin', bare); git('push', '-q', '-u', 'origin', branch);
  }
  // A change folder with a schema, one done and two open tasks unless told otherwise.
  const change = (name, {kind = 'automa-delivery', tasks = '- [x] 1.1 A\n- [x] 1.2 B\n- [ ] 1.3 C\n'} = {}) => {
    write(`openspec/changes/${name}/.openspec.yaml`, `schema: ${kind}\n`);
    write(`openspec/changes/${name}/proposal.md`, '# Proposal\n\nSee [the docs](../../../docs/README.md).\n');
    if (tasks) write(`openspec/changes/${name}/tasks.md`, tasks);
  };
  const record = (name, step, options) => automa(['trace', 'record', '--change', name, '--step', step], options);
  // The run files of direct changes, oldest first.
  const directRuns = () => exists('.automa/trace') ? fs.readdirSync(path.join(root, '.automa/trace')).filter(name => name.startsWith('direct-')).map(name => name.slice(0, -6)).sort() : [];
  const direct = (why, args = [], options) => automa(['trace', 'direct', '--why', why, ...args], options);
  return {directRuns, direct, root, base, write, read, exists, git, automa, commit, records, last, blob, change, record};
}

test('paths are classified in one place [TRACE-005] [Test-type: Unit] [Case: kinds] [Coverage: positive]', () => {
  const kinds = {
    'src/price.mjs': 'work', 'docs/README.md': 'work', '.automa/config.yaml': 'work', 'AGENTS.md': 'work',
    '.automa/trace/add-vat.jsonl': 'trace', '.automa/trace/baseline': 'trace',
    '.automa/trace/notes.md': 'work', '.automa/trace/old/add-vat.jsonl': 'work', '.automa/trace/old/baseline': 'work',
    '.automa/decisions/add-vat-approve-proposal.yaml': 'bookkeeping', '.automa/decisions/run.sh': 'work',
    '.automa/reviews/change-add-vat.yaml': 'bookkeeping', '.automa/reviews/notes.md': 'bookkeeping', '.automa/reviews/report.json': 'bookkeeping', '.automa/reviews/tool.mjs': 'work',
    'openspec/changes/add-vat/proposal.md': 'change', 'openspec/changes/add-vat/specs/pricing/spec.md': 'change',
    'openspec/changes/archive/2026-12-21-add-vat/tasks.md': 'change',
    'openspec/changes/notes.md': 'work', 'openspec/changes/archive/add-vat/tasks.md': 'work', 'openspec/changes/archive/.gitkeep': 'work',
    'openspec/specs/pricing/spec.md': 'work',
    '.automa/decisions/sub/x.yaml': 'work', 'openspec/changes/Archive/evil.js': 'work', 'openspec/changes/.hidden/evil.sh': 'work', 'openspec/changes/archive/2026-12-21-add-vat': 'work',
  };
  for (const [file, kind] of Object.entries(kinds)) assert.equal(pathKind(file), kind, file);
});

test('a step is recorded with the run, route, step, time and actor [TRACE-001] [Test-type: Integration] [Case: first-record] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const out = p.record('add-vat', 'change.create.completed').stdout;
  assert.match(out, /Recorded change\.create\.completed for add-vat/);
  const lines = p.records('add-vat');
  assert.equal(lines.length, 1);
  const written = JSON.parse(lines[0]);
  assert.equal(written.version, 1); assert.equal(written.run, 'add-vat'); assert.equal(written.route, 'tracked');
  assert.equal(written.step, 'change.create.completed'); assert.equal(written.by, 'Fixture');
  assert.match(written.at, /^\d{4}-\d\d-\d\dT[\d:.]+Z$/);
  p.automa(['trace', 'record', '--change', 'add-vat', '--step', 'change.apply.completed', '--by', 'codex']);
  assert.equal(p.last('add-vat').by, 'codex');
});

test('a record has exactly the named fields [TRACE-015] [Test-type: Integration] [Case: fields] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.record('add-vat', 'change.create.completed');
  const written = p.last('add-vat');
  assert.deepEqual(Object.keys(written), ['version', 'run', 'route', 'step', 'observed', 'at', 'by', 'prev']);
  assert.deepEqual(Object.keys(written.observed), ['head', 'base', 'paths', 'from', 'change', 'tasks', 'decisions']);
  assert.deepEqual(Object.keys(written.observed.change), ['state', 'path', 'schema', 'tracksTasks', 'docsRoot']);
  assert.deepEqual(Object.keys(written.observed.tasks), ['done', 'open']);
  assert.deepEqual(Object.keys(written.observed.decisions), ['plan', 'acceptance']);
});

test('an unknown step or a bad change name is refused [TRACE-002] [Test-type: Integration] [Case: usage] [Coverage: negative]', t => {
  const p = project(t);
  const steps = /change\.create\.completed, change\.apply\.before, change\.apply\.completed, change\.archive\.before, change\.archive\.completed, acceptance\.requested/;
  assert.match(p.automa(['trace', 'record', '--change', 'add-vat', '--step', 'change.apply.started'], {expected: 2}).stderr, steps);
  assert.match(p.automa(['trace', 'record', '--change', 'add-vat'], {expected: 2}).stderr, steps);
  assert.match(p.automa(['trace', 'record', '--step', 'change.apply.completed'], {expected: 2}).stderr, steps);
  assert.match(p.automa(['trace', 'record', '--change', 'Add_Vat', '--step', 'change.apply.completed'], {expected: 2}).stderr, steps);
  assert.match(p.automa(['trace', 'record', '--change', 'archive', '--step', 'change.apply.completed'], {expected: 2}).stderr, steps);
  p.automa(['trace', 'nothing'], {expected: 2});
  assert.equal(p.exists('.automa/trace'), false);
});

test('committed, unstaged, untracked, deleted and renamed work is noted [TRACE-003] [Test-type: Integration] [Case: work-paths] [Coverage: positive]', t => {
  const p = project(t);
  const before = {price: p.blob('src/price.mjs'), old: p.blob('src/old.mjs'), moved: p.blob('src/moved.mjs'), docs: p.blob('docs/README.md')};
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('src/price.mjs', 'export const net = gross => gross * 0.75;\n');
  p.commit('committed work');
  p.write('docs/README.md', '# Docs\n\nMore.\n');                 // unstaged
  p.write('src/vat.mjs', 'export const vat = 0.25;\n');           // untracked
  fs.rmSync(path.join(p.root, 'src/old.mjs'));                    // deleted
  p.git('mv', 'src/moved.mjs', 'src/renamed.mjs');                // staged rename
  p.record('add-vat', 'change.apply.completed');
  const {paths, from, head, base} = p.last('add-vat').observed;
  assert.equal(head, p.git('rev-parse', 'HEAD')); assert.equal(base, p.base);
  assert.deepEqual(paths, {
    'docs/README.md': p.blob('docs/README.md'), 'src/moved.mjs': null, 'src/old.mjs': null,
    'src/price.mjs': p.blob('src/price.mjs'), 'src/renamed.mjs': before.moved, 'src/vat.mjs': p.blob('src/vat.mjs'),
  });
  assert.deepEqual(from, {'docs/README.md': before.docs, 'src/moved.mjs': before.moved, 'src/old.mjs': before.old, 'src/price.mjs': before.price, 'src/renamed.mjs': null, 'src/vat.mjs': null});
});

test('only work is listed in a record [TRACE-005] [Test-type: Integration] [Case: listed] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('src/price.mjs', 'changed\n');
  p.write('.automa/decisions/add-vat-approve-proposal.yaml', decision('add-vat-approve-proposal', 'approve-proposal', 'approve'));
  p.write('.automa/reviews/change-add-vat.yaml', 'review: 1\n');
  p.write('.automa/trace/other.jsonl', '{}\n');
  p.write('.automa/decisions/run.sh', 'echo hi\n');
  p.write('.automa/trace/old/other.jsonl', '{}\n');
  p.write('openspec/changes/notes.md', 'beside the change folders\n');
  p.write('openspec/changes/archive/undated/tasks.md', 'no date\n');
  p.record('add-vat', 'change.apply.completed');
  assert.deepEqual(Object.keys(p.last('add-vat').observed.paths), ['.automa/decisions/run.sh', '.automa/trace/old/other.jsonl', 'openspec/changes/archive/undated/tasks.md', 'openspec/changes/notes.md', 'src/price.mjs']);
});

test('an unpushed commit on the integration branch is work [TRACE-013] [Test-type: Integration] [Case: unpushed-main] [Coverage: positive]', t => {
  const p = project(t, {remote: true});
  p.write('src/price.mjs', 'direct on main\n');
  p.commit('direct work, not pushed');
  p.change('add-vat');
  p.record('add-vat', 'change.create.completed');
  const {paths, base} = p.last('add-vat').observed;
  assert.equal(base, p.base, 'the run started from what origin/main holds');
  assert.deepEqual(Object.keys(paths), ['src/price.mjs']);
});

test('a repository without a remote uses its local integration branch [TRACE-014] [Test-type: Integration] [Case: no-remote] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('src/price.mjs', 'on a branch\n'); p.commit('work');
  p.git('checkout', '-q', 'main'); p.write('docs/README.md', '# Docs moved on\n'); p.commit('main moves on'); p.git('checkout', '-q', 'add-vat');
  p.record('add-vat', 'change.apply.completed');
  const {paths, base} = p.last('add-vat').observed;
  assert.equal(base, p.base, 'the merge base, not the tip of main');
  assert.deepEqual(Object.keys(paths), ['src/price.mjs']);
});

test('the integration branch name comes from committed settings [TRACE-014] [Test-type: Integration] [Case: configured-branch] [Coverage: positive]', t => {
  const p = project(t, {branch: 'trunk'});
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('src/price.mjs', 'on a branch\n'); p.commit('work');
  // An uncommitted edit that names the work branch itself would make the work disappear.
  p.write('.automa/config.yaml', 'docsRoot: docs\nacceptance:\n  branch: add-vat\n');
  p.record('add-vat', 'change.apply.completed');
  const {paths, base} = p.last('add-vat').observed;
  assert.equal(base, p.base);
  assert.deepEqual(Object.keys(paths), ['.automa/config.yaml', 'src/price.mjs']);
});

test('recording without an integration branch writes nothing [TRACE-004] [Test-type: Integration] [Case: no-branch] [Coverage: negative]', t => {
  const p = project(t, {branch: 'work'});
  p.write('.automa/config.yaml', 'docsRoot: docs\n'); p.commit('settings name main, which does not exist');
  p.change('add-vat');
  assert.match(p.record('add-vat', 'change.create.completed', {expected: 2}).stderr, /integration branch main .*neither origin\/main nor main/);
  assert.equal(p.exists('.automa/trace'), false);
});

test('the state of the change, its tasks and the decisions are noted [TRACE-006] [Test-type: Integration] [Case: change-state] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('.automa/decisions/add-vat-approve-proposal.yaml', decision('add-vat-approve-proposal', 'approve-proposal', 'request-changes'));
  p.write('.automa/decisions/add-vat-approve-proposal-2.yaml', decision('add-vat-approve-proposal-2', 'approve-proposal', 'approve'));
  p.record('add-vat', 'change.apply.completed');
  const {change, tasks, decisions} = p.last('add-vat').observed;
  assert.deepEqual(change, {state: 'active', path: 'openspec/changes/add-vat', schema: 'automa-delivery', tracksTasks: true, docsRoot: 'docs'});
  assert.deepEqual(tasks, {done: 2, open: 1});
  assert.deepEqual(decisions, {plan: 'approve', acceptance: null}, 'the request with the highest number counts');
  p.write('.automa/decisions/add-vat-accept-change.yaml', decision('add-vat-accept-change', 'accept-change'));
  p.record('add-vat', 'change.apply.completed');
  assert.equal(p.last('add-vat').observed.decisions.acceptance, 'pending');
});

test('an archived and an absent change are noted as such [TRACE-006] [Test-type: Integration] [Case: archived-absent] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  fs.mkdirSync(path.join(p.root, 'openspec/changes/archive'), {recursive: true});
  fs.renameSync(path.join(p.root, 'openspec/changes/add-vat'), path.join(p.root, 'openspec/changes/archive/2026-12-21-add-vat'));
  p.record('add-vat', 'change.archive.completed');
  assert.deepEqual(p.last('add-vat').observed.change, {state: 'archived', path: 'openspec/changes/archive/2026-12-21-add-vat', schema: 'automa-delivery', tracksTasks: true, docsRoot: 'docs'});
  p.record('gone', 'change.create.completed');
  assert.deepEqual(p.last('gone').observed.change, {state: 'absent', path: null, schema: null, tracksTasks: true, docsRoot: 'docs'});
  assert.deepEqual(p.last('gone').observed.tasks, {done: 0, open: 0});
});

test('an uncommitted edit cannot change the rules [TRACE-007] [Test-type: Integration] [Case: rules-from-base] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('.automa/config.yaml', 'docsRoot: src\n');
  p.write('openspec/schemas/automa-delivery/schema.yaml', schema('null'));
  p.record('add-vat', 'change.apply.completed');
  assert.equal(p.last('add-vat').observed.change.docsRoot, 'docs');
  // Committed on the work branch they still do not count: only the integration branch sets the rules.
  p.commit('bend the rules on the branch');
  p.record('add-vat', 'change.apply.completed');
  const {change} = p.last('add-vat').observed;
  assert.equal(change.docsRoot, 'docs'); assert.equal(change.tracksTasks, true);
});

test('a schema outside the project is taken to have tasks [TRACE-007] [Test-type: Integration] [Case: unknown-schema] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat', {kind: 'spec-driven'});
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.change.tracksTasks, true);
  p.change('explore', {kind: 'automa-discovery', tasks: ''});
  p.record('explore', 'change.create.completed');
  assert.equal(p.last('explore').observed.change.tracksTasks, false);
});

test('each record holds the digest of the line before it [TRACE-008] [Test-type: Integration] [Case: chain] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.record('add-vat', 'change.create.completed'); p.record('add-vat', 'change.apply.completed'); p.record('add-vat', 'change.archive.before');
  const lines = p.records('add-vat');
  assert.equal(JSON.parse(lines[0]).prev, null);
  assert.equal(JSON.parse(lines[1]).prev, sha(lines[0]));
  assert.equal(JSON.parse(lines[2]).prev, sha(lines[1]));
  assert.ok(p.read('.automa/trace/add-vat.jsonl').endsWith('\n'));
});

for (const [name, files, reason] of [
  ['missing', {}, /no approval was requested/],
  ['pending', {'add-vat-approve-proposal.yaml': decision('add-vat-approve-proposal', 'approve-proposal')}, /the judge has not answered/],
  ['request-changes', {'add-vat-approve-proposal.yaml': decision('add-vat-approve-proposal', 'approve-proposal', 'request-changes')}, /the judge answered "request-changes"/],
]) test(`the start of apply is refused when the plan approval is ${name} [TRACE-009] [Test-type: Integration] [Case: refused-${name}] [Coverage: negative]`, t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  for (const [file, text] of Object.entries(files)) p.write(`.automa/decisions/${file}`, text);
  p.record('add-vat', 'change.create.completed');
  const before = p.read('.automa/trace/add-vat.jsonl');
  const refused = p.record('add-vat', 'change.apply.before', {expected: 3});
  assert.match(refused.stdout, /^REFUSED: the plan of add-vat is not approved/);
  assert.match(refused.stdout, reason);
  assert.match(refused.stdout, /approve, request-changes and reject/);
  assert.equal(p.read('.automa/trace/add-vat.jsonl'), before);
});

// A real request and its answer, bound to the plan's files as they are now.
function approve(p, name) {
  p.write('request.json', JSON.stringify({title: 'Approve', question: 'May it start?', options: ['approve', 'request-changes', 'reject'].map(id => ({id, effect: 'Does it.'})), evidence: ['Read.'], risks: ['None known.'], recommendation: {option: 'approve', reason: 'It is ready.'}, requestedBy: 'A'}));
  const {id} = JSON.parse(p.automa(['decision', 'request', '--point', 'approve-proposal', '--subject', name, '--from', 'request.json', '--json']).stdout).decision;
  p.automa(['decision', 'answer', id, '--option', 'approve', '--by', 'A', '--via', 'agent', '--reason', 'Ready.']);
  fs.rmSync(path.join(p.root, 'request.json'));
  return `.automa/decisions/${id}.yaml`;
}

test('the start of apply is recorded on an approved plan [TRACE-009] [Test-type: Integration] [Case: approved] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat'); approve(p, 'add-vat');
  p.record('add-vat', 'change.apply.before');
  assert.equal(p.last('add-vat').step, 'change.apply.before');
});

const plan = 'openspec/changes/add-vat';
for (const [name, edit, reason] of [
  ['edited', p => p.write(`${plan}/proposal.md`, '# Another proposal\n'), `${plan}/proposal.md`],
  ['spec-added', p => p.write(`${plan}/specs/tax/spec.md`, '# Tax\n'), `${plan}/specs/tax/spec.md`],
  ['design-added', p => p.write(`${plan}/design.md`, '# Design\n'), `${plan}/design.md`],
  ['removed', p => fs.rmSync(path.join(p.root, plan, 'tasks.md')), `${plan}/tasks.md`],
  ['task-added', p => p.write(`${plan}/tasks.md`, p.read(`${plan}/tasks.md`) + '- [ ] 1.4 D\n'), `${plan}/tasks.md`],
  ['request-edited', (p, file) => p.write(file, p.read(file).replace('May it start?', 'May it stop?')), 'the request was edited after it was answered'],
]) test(`the start of apply is refused when the approved plan changed: ${name} [TRACE-028] [Test-type: Integration] [Case: ${name}] [Coverage: negative]`, t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const file = approve(p, 'add-vat');
  p.record('add-vat', 'change.create.completed');
  const before = p.read('.automa/trace/add-vat.jsonl');
  edit(p, file);
  const refused = p.record('add-vat', 'change.apply.before', {expected: 3}).stdout;
  assert.match(refused, /^REFUSED: /);
  assert.ok(refused.includes(reason), refused);
  assert.match(refused, /Ask the judge to approve the plan again/);
  assert.equal(p.read('.automa/trace/add-vat.jsonl'), before);
  // A new approval of the plan as it is now lets apply start.
  approve(p, 'add-vat');
  p.record('add-vat', 'change.apply.before');
});

test('ticking a task and writing results beside the plan do not refuse apply [TRACE-028] [Test-type: Integration] [Case: ticked] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat'); approve(p, 'add-vat');
  p.write(`${plan}/tasks.md`, p.read(`${plan}/tasks.md`).replace('[ ]', '[x]')); p.write(`${plan}/verification.md`, '# Results\n');
  // Neither another change's unreadable decision nor broken settings get in the way.
  p.write('.automa/config.yaml', 'docsRoot: docs\nunknownSetting: true\n');
  p.write('.automa/decisions/other-approve-proposal.yaml', '<<<<<<< HEAD\n');
  p.record('add-vat', 'change.apply.before');
  assert.equal(p.last('add-vat').observed.tasks.done, 3);
});

test('a Combined plan stays approved when only its status is set [TRACE-028] [Test-type: Integration] [Case: combined-status] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write(`${plan}/decision.md`, '---\nstatus: proposed\noutcome: delivery\n---\n# Decision\n');
  approve(p, 'add-vat');
  p.write(`${plan}/decision.md`, '---\nstatus: accepted\noutcome: delivery\n---\n# Decision\n');
  p.record('add-vat', 'change.apply.before');
});

test('an approval that cannot be read as a decision is an error [TRACE-031] [Test-type: Integration] [Case: unreadable] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('.automa/decisions/add-vat-approve-proposal.yaml', decision('add-vat-approve-proposal', 'approve-proposal', 'approve'));
  assert.match(p.record('add-vat', 'change.apply.before', {expected: 2}).stderr, /add-vat-approve-proposal\.yaml/);
  assert.deepEqual(p.records('add-vat'), []);
});

test('a schema without tasks does not lift the refusal of a run that had them [TRACE-029] [Test-type: Integration] [Case: swapped] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.record('add-vat', 'change.create.completed');
  const swap = kind => p.write(`${plan}/.openspec.yaml`, `schema: ${kind}\n`);
  swap('automa-discovery');
  const before = p.read('.automa/trace/add-vat.jsonl');
  assert.match(p.record('add-vat', 'change.apply.before', {expected: 3}).stdout, /^REFUSED: .*no approval was requested/);
  approve(p, 'add-vat'); p.write(`${plan}/proposal.md`, '# Another proposal\n');
  assert.match(p.record('add-vat', 'change.apply.before', {expected: 3}).stdout, /^REFUSED: .*proposal\.md/);
  assert.equal(p.read('.automa/trace/add-vat.jsonl'), before);
});

test('a schema without tasks is not refused at the start of apply [TRACE-010] [Test-type: Integration] [Case: no-tasks] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'explore'); p.change('explore', {kind: 'automa-discovery', tasks: ''});
  p.record('explore', 'change.apply.before');
  assert.equal(p.last('explore').step, 'change.apply.before');
});

test('the folder digest survives the archive and its link repair [TRACE-011] [Test-type: Integration] [Case: archive] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const candidate = p.commit('the change');
  p.record('add-vat', 'acceptance.requested');
  const {observed} = p.last('add-vat');
  assert.equal(observed.candidate, candidate);
  assert.match(observed.change.digest, /^sha256:[0-9a-f]{64}$/);
  assert.deepEqual(Object.keys(observed.change), ['state', 'path', 'schema', 'tracksTasks', 'docsRoot', 'digest']);
  fs.mkdirSync(path.join(p.root, 'openspec/changes/archive'), {recursive: true});
  p.git('mv', 'openspec/changes/add-vat', 'openspec/changes/archive/2026-12-21-add-vat');
  p.write('openspec/changes/archive/2026-12-21-add-vat/proposal.md', '# Proposal\n\nSee [the docs](../../../../docs/README.md).\n');
  const archived = p.commit('archive and repair the link');
  assert.equal(folderDigest(p.root, archived, 'openspec/changes/archive/2026-12-21-add-vat'), observed.change.digest);
});

test('the folder digest changes with any other edit [TRACE-011] [Test-type: Integration] [Case: edited] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const first = folderDigest(p.root, p.commit('the change'), 'openspec/changes/add-vat');
  p.write('openspec/changes/add-vat/proposal.md', '# Proposal\n\nSee [the docs](../../../docs/README.md). And more.\n');
  assert.notEqual(folderDigest(p.root, p.commit('text edit'), 'openspec/changes/add-vat'), first);
  p.write('openspec/changes/add-vat/proposal.md', '# Proposal\n\nSee [the docs](../../../docs/README.md).\n');
  assert.equal(folderDigest(p.root, p.commit('back'), 'openspec/changes/add-vat'), first);
  p.write('openspec/changes/add-vat/extra.md', 'new file\n');
  assert.notEqual(folderDigest(p.root, p.commit('new file'), 'openspec/changes/add-vat'), first);
});

test('acceptance requested for a change that is not committed notes no digest [TRACE-011] [Test-type: Integration] [Case: uncommitted] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.record('add-vat', 'acceptance.requested');
  assert.equal(p.last('add-vat').observed.change.digest, null);
});

test('the baseline is written and can be moved [TRACE-012] [Test-type: Integration] [Case: baseline] [Coverage: positive]', t => {
  const p = project(t);
  assert.match(p.automa(['trace', 'baseline']).stdout, /Baseline: [0-9a-f]{7,}\. Work before it needs no record\./);
  assert.equal(p.read('.automa/trace/baseline'), p.base + '\n');
  p.write('src/price.mjs', 'later\n');
  const later = p.commit('later');
  assert.match(p.automa(['trace', 'baseline']).stdout, /The baseline moved from [0-9a-f]{7,} to [0-9a-f]{7,}/);
  assert.equal(p.read('.automa/trace/baseline'), later + '\n');
});

test('names with spaces and other characters, a rename with an edit and line-ending conversion are noted as Git commits them [TRACE-003] [Test-type: Integration] [Case: names-and-filters] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.git('config', 'core.autocrlf', 'true');
  p.write('src/with space.mjs', 'a\r\nb\r\n');
  p.write('src/blåbær-ø.mjs', 'export const x = 1;\n');
  p.write('src/-dash.mjs', 'export const y = 1;\n');
  p.git('mv', 'src/moved.mjs', 'src/renamed.mjs'); p.write('src/renamed.mjs', 'export const moved = 2;\n');
  p.record('add-vat', 'change.apply.completed');
  const noted = p.last('add-vat').observed.paths;
  p.commit('the same work, committed');
  const committed = Object.fromEntries(p.git('ls-tree', '-r', '-z', 'HEAD').split('\0').filter(Boolean).map(entry => [entry.split('\t')[1], entry.split('\t')[0].split(' ')[2]]));
  assert.deepEqual(Object.keys(noted), ['src/-dash.mjs', 'src/blåbær-ø.mjs', 'src/moved.mjs', 'src/renamed.mjs', 'src/with space.mjs']);
  for (const [file, hash] of Object.entries(noted)) assert.equal(hash, committed[file] ?? null, file);
});

// Git compares a file's time with the index's to know that it must read the file.
test('an edit of the same size, made as the index was written, is noted [TRACE-003] [Test-type: Integration] [Case: same-time] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.git('config', 'core.trustctime', 'false');
  const time = new Date('2026-01-01T00:00:00Z'), setTime = file => fs.utimesSync(path.join(p.root, file), time, time);
  setTime('src/moved.mjs'); p.git('update-index', '--refresh');
  p.write('src/moved.mjs', p.read('src/moved.mjs').replace(/\d/, '9')); setTime('src/moved.mjs'); setTime('.git/index');
  p.record('add-vat', 'change.apply.completed');
  assert.equal(p.last('add-vat').observed.paths['src/moved.mjs'], p.git('hash-object', 'src/moved.mjs'));
});

test('a symbolic link is noted as Git commits it [TRACE-003] [Test-type: Integration] [Case: symlink] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.git('config', 'core.symlinks', 'true');
  try { fs.symlinkSync('price.mjs', path.join(p.root, 'src/link.mjs')); fs.symlinkSync('nowhere.mjs', path.join(p.root, 'src/dangling.mjs')); } catch { return t.skip('this machine cannot create symbolic links'); }
  p.record('add-vat', 'change.apply.completed');
  const noted = p.last('add-vat').observed.paths;
  p.commit('links');
  assert.equal(noted['src/link.mjs'], p.git('rev-parse', 'HEAD:src/link.mjs'));
  assert.equal(noted['src/dangling.mjs'], p.git('rev-parse', 'HEAD:src/dangling.mjs'));
});

test('recording from a subfolder notes paths from the top of the repository [TRACE-003] [Test-type: Integration] [Case: subfolder] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('src/price.mjs', 'changed\n'); p.write('docs/README.md', '# Changed\n');
  p.automa(['trace', 'record', '--change', 'add-vat', '--step', 'change.apply.completed', '--root', path.join(p.root, 'src')]);
  assert.equal(p.exists('src/.automa'), false);
  const {paths, change} = p.last('add-vat').observed;
  assert.deepEqual(Object.keys(paths), ['docs/README.md', 'src/price.mjs']);
  assert.equal(change.state, 'active');
});

test('a shallow clone without the starting commit is refused [TRACE-030] [Test-type: Integration] [Case: shallow] [Coverage: negative]', t => {
  const p = project(t, {remote: true});
  p.git('checkout', '-qb', 'add-vat'); p.write('src/price.mjs', 'work\n'); p.commit('work'); p.git('push', '-q', 'origin', 'add-vat');
  p.git('checkout', '-q', 'main'); p.write('docs/README.md', '# Later\n'); p.commit('main moves on'); p.git('push', '-q', 'origin', 'main');
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-trace-shallow-'));
  t.after(() => fs.rmSync(clone, {recursive: true, force: true}));
  const origin = 'file://' + p.git('remote', 'get-url', 'origin').replace(/\\/g, '/').replace(/^([A-Za-z]:)/, '/$1');
  assert.equal(spawnSync('git', ['clone', '-q', '--depth', '1', '--no-single-branch', '--branch', 'add-vat', origin, clone]).status, 0);
  const result = spawnSync(process.execPath, [cli, 'trace', 'record', '--change', 'add-vat', '--step', 'change.apply.completed', '--root', clone], {encoding: 'utf8'});
  assert.equal(result.status, 2, result.stdout + result.stderr);
  assert.match(result.stderr, /This clone is shallow[\s\S]*git fetch --unshallow/);
  assert.equal(fs.existsSync(path.join(clone, '.automa/trace')), false);
});

test('only this change\'s decisions count, and the highest request number wins [TRACE-006] [Test-type: Integration] [Case: decision-order] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const write = (name, option) => p.write(`.automa/decisions/${name}.yaml`, decision(name, 'approve-proposal', option));
  write('add-vat-2-approve-proposal', 'approve');                      // another change
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.decisions.plan, null);
  write('add-vat-approve-proposal', 'request-changes'); write('add-vat-approve-proposal-2', 'approve'); write('add-vat-approve-proposal-3');
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.decisions.plan, 'pending', 'a pending request 3 outranks an approved request 2');
  for (let n = 4; n <= 9; n++) write(`add-vat-approve-proposal-${n}`, 'request-changes');
  write('add-vat-approve-proposal-10', 'approve');
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.decisions.plan, 'approve', 'request 10 outranks request 9');
  p.write('.automa/decisions/add-vat-approve-proposal-11.yaml', 'id: x\r\npoint: approve-proposal\r\nanswer:\r\n  by: A\r\n  option: "reject"\r\n');
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.decisions.plan, 'reject', 'quotes and CRLF are read');
});

test('tasks are counted as OpenSpec counts them [TRACE-006] [Test-type: Integration] [Case: task-forms] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat');
  p.change('add-vat', {tasks: '- [ ] a\n* [ ] b\n+ [ ] c\n1. [ ] d\n  - [ ] e\n-  [ ] f\n- [x] g\n* [X] h\n2) [x] i\n- [link](x) not a task\ntext [ ] not a task\n'});
  p.record('add-vat', 'change.create.completed');
  assert.deepEqual(p.last('add-vat').observed.tasks, {done: 3, open: 6});
});

test('the newest archive folder counts when a name was archived twice [TRACE-006] [Test-type: Integration] [Case: archived-twice] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat');
  for (const date of ['2026-06-01', '2026-01-01']) p.write(`openspec/changes/archive/${date}-add-vat/.openspec.yaml`, 'schema: automa-delivery\n');
  p.record('add-vat', 'change.archive.completed');
  assert.equal(p.last('add-vat').observed.change.path, 'openspec/changes/archive/2026-06-01-add-vat');
});

for (const [name, text, expected] of [
  ['a comment after apply', 'name: demo\napply: # how to apply\n  requires: [tasks]\n  tracks: tasks.md\n', true],
  ['flow style', 'name: demo\napply: {requires: [tasks], tracks: tasks.md}\n', true],
  ['a comment line in the block', 'name: demo\napply:\n# note\n  requires: [tasks]\n  tracks: tasks.md\n', true],
  ['tracks elsewhere only', 'name: demo\nother:\n  tracks: tasks.md\napply:\n  requires: [decision]\n', false],
  ['a tilde', 'name: demo\napply:\n  tracks: ~\n', false],
  ['no value', 'name: demo\napply:\n  tracks:\n', false],
  ['text that is not YAML', 'apply: [unclosed\n', true],
]) test(`whether a schema has tasks is read from its apply block: ${name} [TRACE-007] [Test-type: Integration] [Case: schema-${name.replace(/\W+/g, '-')}] [Coverage: ${expected ? 'positive' : 'negative'}]`, t => {
  const p = project(t);
  p.write('openspec/schemas/custom/schema.yaml', text); p.commit('a custom schema');
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat', {kind: 'custom'});
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.change.tracksTasks, expected);
});

test('a run file without a final line ending, or with CRLF, still chains [TRACE-008] [Test-type: Integration] [Case: line-endings] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.record('add-vat', 'change.create.completed');
  const first = p.records('add-vat')[0];
  p.write('.automa/trace/add-vat.jsonl', first);                       // the final line ending is lost
  p.record('add-vat', 'change.apply.completed');
  assert.equal(p.records('add-vat').length, 2);
  assert.equal(p.last('add-vat').prev, sha(first));
  p.write('.automa/trace/add-vat.jsonl', p.records('add-vat').join('\r\n') + '\r\n');
  p.record('add-vat', 'change.archive.before');
  const lines = p.records('add-vat').map(line => line.trim());
  assert.equal(JSON.parse(lines[2]).prev, sha(lines[1]));
});

test('records written at the same time form one chain [TRACE-008] [Test-type: Integration] [Case: concurrent] [Coverage: positive]', async t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const {spawn} = await import('node:child_process');
  const codes = await Promise.all(Array.from({length: 6}, () => new Promise(resolve => spawn(process.execPath, [cli, 'trace', 'record', '--change', 'add-vat', '--step', 'change.apply.completed'], {cwd: p.root, stdio: 'ignore'}).on('exit', resolve))));
  assert.deepEqual(codes, [0, 0, 0, 0, 0, 0]);
  const lines = p.records('add-vat');
  assert.equal(lines.length, 6);
  lines.forEach((line, index) => assert.equal(JSON.parse(line).prev, index ? sha(lines[index - 1]) : null));
});

test('the folder digest compares binary files exactly and follows a file renamed inside the folder [TRACE-011] [Test-type: Integration] [Case: binary-and-rename] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const folder = 'openspec/changes/add-vat';
  fs.writeFileSync(path.join(p.root, folder, 'img.bin'), Buffer.from([0x80, 0x00, 0x01]));
  const first = folderDigest(p.root, p.commit('with a binary file'), folder);
  fs.writeFileSync(path.join(p.root, folder, 'img.bin'), Buffer.from([0x81, 0x00, 0x01]));
  assert.notEqual(folderDigest(p.root, p.commit('one byte differs'), folder), first);
  fs.writeFileSync(path.join(p.root, folder, 'img.bin'), Buffer.from([0x80, 0x00, 0x01]));
  assert.equal(folderDigest(p.root, p.commit('back'), folder), first);
  p.git('mv', `${folder}/img.bin`, `${folder}/image.bin`);
  assert.notEqual(folderDigest(p.root, p.commit('renamed inside'), folder), first);
});

test('a reference-style link repaired after the archive keeps the folder digest [TRACE-011] [Test-type: Integration] [Case: reference-link] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('openspec/changes/add-vat/design.md', 'See [the docs][docs].\n\n[docs]: ../../../docs/README.md\n');
  const first = folderDigest(p.root, p.commit('the change'), 'openspec/changes/add-vat');
  fs.mkdirSync(path.join(p.root, 'openspec/changes/archive'), {recursive: true});
  p.git('mv', 'openspec/changes/add-vat', 'openspec/changes/archive/2026-12-21-add-vat');
  p.write('openspec/changes/archive/2026-12-21-add-vat/design.md', 'See [the docs][docs].\n\n[docs]: ../../../../docs/README.md\n');
  assert.equal(folderDigest(p.root, p.commit('archive'), 'openspec/changes/archive/2026-12-21-add-vat'), first);
});

test('acceptance requested notes the folder as the commit holds it, also when the archive move is not committed [TRACE-011] [Test-type: Integration] [Case: head-folder] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const digest = folderDigest(p.root, p.commit('the change'), 'openspec/changes/add-vat');
  fs.mkdirSync(path.join(p.root, 'openspec/changes/archive'), {recursive: true});
  fs.renameSync(path.join(p.root, 'openspec/changes/add-vat'), path.join(p.root, 'openspec/changes/archive/2026-12-21-add-vat'));
  p.record('add-vat', 'acceptance.requested');
  assert.equal(p.last('add-vat').observed.change.digest, digest);
});

test('the documentation root is the one the integration branch has [TRACE-007] [Test-type: Integration] [Case: docs-root-from-base] [Coverage: positive]', t => {
  const p = project(t);
  p.write('.automa/config.yaml', 'docsRoot: "project-docs"\n'); p.commit('another documentation root, quoted');
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('.automa/config.yaml', 'docsRoot: src\n'); p.commit('bend the rules on the branch');
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.change.docsRoot, 'project-docs');
});

test('the documentation root is docs when no setting names it [TRACE-007] [Test-type: Integration] [Case: docs-root-default] [Coverage: positive]', t => {
  const p = project(t);
  p.write('.automa/config.yaml', '{}\n'); p.commit('no documentation root');
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.change.docsRoot, 'docs');
});

test('a quoted schema name is read as YAML [TRACE-010] [Test-type: Integration] [Case: quoted-schema] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'explore'); p.change('explore', {kind: '"automa-discovery" # quoted', tasks: ''});
  p.record('explore', 'change.apply.before');
  assert.equal(p.last('explore').observed.change.schema, 'automa-discovery');
  assert.equal(p.last('explore').observed.change.tracksTasks, false);
});

test('settings still in the old folder on the integration branch are used [TRACE-014] [Test-type: Integration] [Case: legacy-settings] [Coverage: positive]', t => {
  const p = project(t, {branch: 'trunk'});
  p.git('branch', 'main');                                             // an unrelated branch named main
  p.git('mv', '.automa', '.cliewen-openspec'); p.write('.cliewen-openspec/config.yaml', 'docsRoot: handbook\nacceptance:\n  branch: trunk\n');
  const base = p.commit('settings from before the move');
  p.git('checkout', '-qb', 'add-vat'); p.git('mv', '.cliewen-openspec', '.automa'); p.commit('move the settings');
  p.change('add-vat');
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.base, base);
  assert.equal(p.last('add-vat').observed.change.docsRoot, 'handbook');
});

test('the folder digest tells invalid UTF-8 in a Markdown file apart [TRACE-011] [Test-type: Integration] [Case: latin1-markdown] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const file = path.join(p.root, 'openspec/changes/add-vat/notes.md');
  fs.writeFileSync(file, Buffer.from([0x62, 0xe5, 0x64]));
  const first = folderDigest(p.root, p.commit('a Latin-1 file'), 'openspec/changes/add-vat');
  fs.writeFileSync(file, Buffer.from([0x62, 0xf8, 0x64]));
  assert.notEqual(folderDigest(p.root, p.commit('one byte differs'), 'openspec/changes/add-vat'), first);
});

test('a file name with a line break cannot stand for two files in the folder digest [TRACE-011] [Test-type: Integration] [Case: ambiguous-name] [Coverage: negative]', t => {
  const p = project(t);
  const folder = 'openspec/changes/add-vat';
  // Built with Git's own objects, because Windows cannot hold such a file name.
  const blob = text => spawnSync('git', ['hash-object', '-w', '--stdin'], {cwd: p.root, input: text, encoding: 'utf8'}).stdout.trim();
  const commitOf = entries => {
    const env = {...process.env, GIT_INDEX_FILE: path.join(p.root, '.git', 'digest-index')};
    fs.rmSync(env.GIT_INDEX_FILE, {force: true});
    const added = spawnSync('git', ['-c', 'core.protectNTFS=false', 'update-index', '-z', '--index-info'], {cwd: p.root, env, input: entries.map(([name, id]) => `100644 ${id}\t${folder}/${name}\0`).join(''), encoding: 'utf8'});
    assert.equal(added.status, 0, added.stderr);
    const written = spawnSync('git', ['write-tree'], {cwd: p.root, env, encoding: 'utf8'});
    assert.equal(written.status, 0, written.stderr);
    return p.git('commit-tree', '-m', 'made by hand', written.stdout.trim());
  };
  const two = commitOf([['a', blob('one')], ['b', blob('two')]]);
  const one = commitOf([[`a${sha('one')}\n/b`, blob('two')]]);
  assert.equal(p.git('ls-tree', '-r', '-z', one).split('\0').filter(Boolean).length, 1);
  assert.notEqual(folderDigest(p.root, one, folder), folderDigest(p.root, two, folder));
});

test('a submodule is noted with the commit it points to [TRACE-003] [Test-type: Integration] [Case: submodule] [Coverage: positive]', t => {
  const p = project(t), inner = project(t);
  p.git('-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', inner.root.replace(/\\/g, '/'), 'vendor/inner');
  p.commit('a submodule');
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  const inside = (...args) => { const r = spawnSync('git', args, {cwd: path.join(p.root, 'vendor/inner'), encoding: 'utf8'}); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  inside('-c', 'user.name=A', '-c', 'user.email=a@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'the submodule moves on');
  p.record('add-vat', 'change.apply.completed');
  const {paths, from} = p.last('add-vat').observed;
  assert.equal(paths['vendor/inner'], inside('rev-parse', 'HEAD'));
  assert.equal(from['vendor/inner'], inner.base);
});

test('the actor is unknown without a Git user name [TRACE-001] [Test-type: Integration] [Case: no-user-name] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.git('config', '--unset', 'user.name');
  const result = spawnSync(process.execPath, [cli, 'trace', 'record', '--change', 'add-vat', '--step', 'change.create.completed'], {cwd: p.root, encoding: 'utf8', env: {...process.env, GIT_CONFIG_GLOBAL: path.join(p.root, '.git', 'no-such-settings'), GIT_CONFIG_NOSYSTEM: '1'}});
  assert.equal(result.status, 0, result.stderr);
  assert.equal(p.last('add-vat').by, 'unknown');
});

test('a folder outside a repository is refused with the reason Git gives [TRACE-004] [Test-type: Integration] [Case: git-reason] [Coverage: negative]', t => {
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-trace-outside-'));
  t.after(() => fs.rmSync(outside, {recursive: true, force: true}));
  const result = spawnSync(process.execPath, [cli, 'trace', 'baseline', '--root', outside], {encoding: 'utf8', env: {...process.env, LC_ALL: 'C', GIT_CEILING_DIRECTORIES: path.dirname(outside)}});
  assert.equal(result.status, 2);
  assert.match(result.stderr, /not a git repository/);
});

test('another invalid setting does not change the documentation root [TRACE-007] [Test-type: Integration] [Case: docs-root-unknown-key] [Coverage: negative]', t => {
  const p = project(t);
  p.write('.automa/config.yaml', 'docsRoot: handbook\nfromANewerAutoma: true\n'); p.commit('a setting this version does not know');
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.record('add-vat', 'change.create.completed');
  assert.equal(p.last('add-vat').observed.change.docsRoot, 'handbook');
});

test('a history that Git cannot read is reported, not taken for unrelated histories [TRACE-004] [Test-type: Integration] [Case: broken-history] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.write('src/price.mjs', 'one\n'); const parent = p.commit('one');
  p.write('src/price.mjs', 'two\n'); p.commit('two'); p.change('add-vat');
  fs.rmSync(path.join(p.root, '.git/objects', parent.slice(0, 2), parent.slice(2)), {force: true});
  assert.match(p.record('add-vat', 'change.create.completed', {expected: 2}).stderr, /Cannot compare HEAD with the integration branch/);
  assert.equal(p.exists('.automa/trace'), false);
});

// Older Git, such as 2.43, answers a missing commit with the exit code for histories that share nothing.
test('a broken history is reported when Git answers as older versions do [TRACE-004] [Test-type: Integration] [Case: broken-history-older-git] [Coverage: negative]', t => {
  if (process.platform === 'win32') return t.skip('Node on Windows does not start a script in place of git.exe');
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.write('src/price.mjs', 'one\n'); const parent = p.commit('one');
  p.write('src/price.mjs', 'two\n'); p.commit('two'); p.change('add-vat');
  fs.rmSync(path.join(p.root, '.git/objects', parent.slice(0, 2), parent.slice(2)), {force: true});
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-older-git-')), before = process.env.PATH;
  t.after(() => { process.env.PATH = before; fs.rmSync(folder, {recursive: true, force: true}); });
  const real = spawnSync('sh', ['-c', 'command -v git'], {encoding: 'utf8'}).stdout.trim();
  fs.writeFileSync(path.join(folder, 'git'), `#!/bin/sh\n"${real}" "$@"\ncode=$?\n[ "$1" = merge-base ] && [ $code -gt 1 ] && exit 1\nexit $code\n`, {mode: 0o755});
  process.env.PATH = `${folder}${path.delimiter}${before}`;
  assert.match(p.record('add-vat', 'change.create.completed', {expected: 2}).stderr, /Cannot compare HEAD with the integration branch/);
  assert.equal(p.exists('.automa/trace'), false);
});

test('a direct record and a late one have exactly the named fields [TRACE-015] [Test-type: Integration] [Case: direct-fields] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'fix'); p.write('src/price.mjs', 'fixed\n');
  p.direct('Fix the price');
  const direct = p.last(p.directRuns()[0]);
  assert.deepEqual(Object.keys(direct), ['version', 'run', 'route', 'step', 'why', 'observed', 'at', 'by', 'prev']);
  assert.deepEqual(Object.keys(direct.observed), ['head', 'base', 'paths', 'from']);
  fs.rmSync(path.join(p.root, '.automa/trace'), {recursive: true}); p.commit('fix');
  p.direct('Fix the price', ['--commit', 'HEAD']);
  const late = p.last(p.directRuns()[0]);
  assert.deepEqual(Object.keys(late), ['version', 'run', 'route', 'step', 'why', 'observed', 'at', 'by', 'prev']);
  assert.deepEqual(Object.keys(late.observed), ['head', 'base', 'paths', 'from', 'late']);
});

test('a direct change is recorded with its reason [TRACE-016] [Test-type: Integration] [Case: direct] [Coverage: positive]', t => {
  const p = project(t);
  const before = p.blob('src/price.mjs');
  p.git('checkout', '-qb', 'fix'); p.write('src/price.mjs', 'fixed\n');
  const out = p.direct('Fix a typo in the price label').stdout;
  const [run] = p.directRuns();
  assert.match(run, /^direct-\d{14}-[0-9a-f]{6}$/);
  assert.match(out, new RegExp(`\\.automa/trace/${run}\\.jsonl`));
  assert.match(out, /Commit/);
  assert.equal(p.records(run).length, 1);
  const record = p.last(run);
  assert.deepEqual([record.version, record.run, record.route, record.step, record.why, record.by, record.prev], [1, run, 'direct', 'direct', 'Fix a typo in the price label', 'Fixture', null]);
  assert.deepEqual([record.observed.head, record.observed.base], [p.base, p.base]);
  assert.deepEqual(record.observed.paths, {'src/price.mjs': p.blob('src/price.mjs')});
  assert.deepEqual(record.observed.from, {'src/price.mjs': before});
  // The name holds the time and a digest over the paths and the reason.
  assert.equal(run.slice(7, 21), record.at.replace(/\D/g, '').slice(0, 14));
  assert.equal(run.slice(22), sha(JSON.stringify(record.observed.paths) + record.why).slice(7, 13));
});

test('a reason with quotes and a line break is kept as written [TRACE-016] [Test-type: Integration] [Case: reason-text] [Coverage: positive]', t => {
  const p = project(t);
  const why = ' Say "net", not \'gross\'\nbecause æ is \\ fine ';
  p.write('src/price.mjs', 'fixed\n');
  p.direct(why, ['--by', 'codex']);
  const [run] = p.directRuns();
  assert.equal(p.records(run).length, 1);
  assert.equal(p.last(run).why, why); assert.equal(p.last(run).by, 'codex');
});

test('two direct changes get two run files [TRACE-017] [Test-type: Integration] [Case: two-changes] [Coverage: positive]', t => {
  const p = project(t, {remote: true});
  p.write('src/price.mjs', 'fixed\n'); p.direct('First');
  const [first] = p.directRuns();
  p.commit('first'); p.git('push', '-q', 'origin', 'main');
  p.write('docs/README.md', '# Better docs\n'); p.direct('Second');
  const runs = p.directRuns();
  assert.equal(runs.length, 2);
  const second = runs.find(name => name !== first);
  assert.deepEqual(Object.keys(p.last(second).observed.paths), ['docs/README.md']);
  assert.equal(p.records(first).length, 1);
});

test('a direct change with nothing changed is not recorded [TRACE-018] [Test-type: Integration] [Case: nothing-changed] [Coverage: negative]', t => {
  const p = project(t);
  p.write('.automa/decisions/a.yaml', 'version: 1\n');
  assert.match(p.direct('Nothing', [], {expected: 2}).stderr, /Nothing that needs a record has changed/);
  assert.equal(p.exists('.automa/trace'), false);
});

test('a direct change without a reason is not recorded [TRACE-018] [Test-type: Integration] [Case: no-reason] [Coverage: negative]', t => {
  const p = project(t);
  p.write('src/price.mjs', 'fixed\n');
  for (const args of [[], ['--why'], ['--why', ''], ['--why', ' \n\t ']]) assert.match(p.automa(['trace', 'direct', ...args], {expected: 2}).stderr, /--why/, JSON.stringify(args));
  assert.match(p.direct('A reason', ['--change', 'add-vat'], {expected: 2}).stderr, /trace direct/);
  assert.equal(p.exists('.automa/trace'), false);
});

test('the same direct change in the same second is not recorded twice [TRACE-018] [Test-type: Integration] [Case: same-second] [Coverage: negative]', t => {
  const p = project(t);
  p.write('src/price.mjs', 'fixed\n');
  t.mock.timers.enable({apis: ['Date'], now: Date.UTC(2026, 11, 22, 10, 0, 0)});
  const {message} = recordDirect(p.root, 'Fix');
  const [run] = p.directRuns(), written = p.read(`.automa/trace/${run}.jsonl`);
  assert.match(run, /^direct-20261222100000-/); assert.match(message, new RegExp(run));
  assert.throws(() => recordDirect(p.root, 'Fix'), /already exists/);
  assert.equal(p.read(`.automa/trace/${run}.jsonl`), written);
  recordDirect(p.root, 'Another reason');
  assert.equal(p.directRuns().length, 2);
});

test('a commit without a record gets one afterwards [TRACE-019] [Test-type: Integration] [Case: late] [Coverage: positive]', t => {
  const p = project(t, {remote: true});
  const before = p.blob('src/price.mjs');
  p.write('src/price.mjs', 'rounded\n'); const commit = p.commit('round'); p.git('push', '-q', 'origin', 'main');
  const after = p.blob('src/price.mjs');
  p.write('docs/README.md', '# Later\n'); p.commit('later');
  p.direct('Fix the rounding', ['--commit', commit.slice(0, 10)]);
  const {observed, why} = p.last(p.directRuns()[0]);
  assert.equal(why, 'Fix the rounding');
  assert.deepEqual(observed, {head: commit, base: p.base, paths: {'src/price.mjs': after}, from: {'src/price.mjs': before}, late: true});
});

test('a late record leaves out uncommitted work [TRACE-021] [Test-type: Integration] [Case: dirty-tree] [Coverage: negative]', t => {
  const p = project(t);
  p.write('src/price.mjs', 'rounded\n'); p.git('rm', '-q', 'src/old.mjs'); p.commit('round');
  p.write('src/price.mjs', 'edited again\n'); p.write('src/new.mjs', 'new\n');
  p.direct('Fix the rounding', ['--commit', 'HEAD']);
  const {observed} = p.last(p.directRuns()[0]);
  assert.deepEqual(observed.paths, {'src/old.mjs': null, 'src/price.mjs': p.git('rev-parse', 'HEAD:src/price.mjs')});
});

test('a late record of a merge notes what it changed against its first parent [TRACE-021] [Test-type: Integration] [Case: merge] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'side'); p.write('src/side.mjs', 'side\n'); p.commit('side');
  p.git('checkout', '-q', 'main'); p.write('docs/README.md', '# Main\n'); const first = p.commit('main');
  p.git('merge', '-q', '--no-edit', 'side');
  p.direct('Bring in the side work', ['--commit', 'HEAD']);
  const {observed} = p.last(p.directRuns()[0]);
  assert.equal(observed.base, first);
  assert.deepEqual(Object.keys(observed.paths), ['src/side.mjs']);
});

for (const [name, revision, pattern, prepare] of [
  ['no-commit', 'no-such-ref', /no-such-ref is not a commit/],
  ['a-file', 'HEAD:src/price.mjs', /is not a commit/],
  ['excluded', '^HEAD', /\^HEAD is not a commit/],
  ['first-commit', 'HEAD', /has no parent/],
  ['only-decisions', 'HEAD', /changed nothing that needs a record/, p => { p.write('.automa/decisions/a.yaml', 'version: 1\n'); p.commit('decision'); }],
]) test(`a late record for nothing is refused: ${name} [TRACE-020] [Test-type: Integration] [Case: ${name}] [Coverage: negative]`, t => {
  const p = project(t);
  prepare?.(p);
  assert.match(p.direct('Why', ['--commit', revision], {expected: 2}).stderr, pattern);
  assert.equal(p.exists('.automa/trace'), false);
});

test('a late record names a shallow clone when the parent is missing for that reason [TRACE-020] [Test-type: Integration] [Case: shallow-parent] [Coverage: negative]', t => {
  const p = project(t, {remote: true});
  p.write('src/price.mjs', 'rounded\n'); p.commit('round'); p.git('push', '-q', 'origin', 'main');
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-trace-shallow-'));
  t.after(() => fs.rmSync(clone, {recursive: true, force: true}));
  const origin = 'file://' + p.git('remote', 'get-url', 'origin').replace(/\\/g, '/').replace(/^([A-Za-z]:)/, '/$1');
  assert.equal(spawnSync('git', ['clone', '-q', '--depth', '1', '--branch', 'main', origin, clone]).status, 0);
  const result = spawnSync(process.execPath, [cli, 'trace', 'direct', '--why', 'Why', '--commit', 'HEAD', '--root', clone], {encoding: 'utf8'});
  assert.equal(result.status, 2, result.stdout + result.stderr);
  assert.match(result.stderr, /clone is shallow/);
  assert.equal(fs.existsSync(path.join(clone, '.automa/trace')), false);
});

for (const name of ['direct-fix', 'waiver-x', 'revert-y']) test(`a change named ${name} is refused [TRACE-022] [Test-type: Integration] [Case: ${name}] [Coverage: negative]`, t => {
  const p = project(t);
  p.git('checkout', '-qb', name); p.change(name);
  assert.match(p.record(name, 'change.create.completed', {expected: 2}).stderr, /reserved/);
  assert.equal(p.exists('.automa/trace'), false);
});

test('a change whose name only holds a reserved word is recorded [TRACE-022] [Test-type: Integration] [Case: near-name] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'work'); p.change('directions'); p.change('add-direct-debit');
  p.record('directions', 'change.create.completed'); p.record('add-direct-debit', 'change.create.completed');
  assert.equal(p.records('directions').length + p.records('add-direct-debit').length, 2);
});

test('a direct change that is already committed is pointed to a late record [TRACE-018] [Test-type: Integration] [Case: already-committed] [Coverage: negative]', t => {
  const p = project(t);
  p.write('src/price.mjs', 'fixed\n'); p.commit('fix');
  assert.match(p.direct('Fix', [], {expected: 2}).stderr, /already committed[\s\S]*--commit/);
  assert.match(p.direct('--json was wrong', [], {expected: 2}).stderr, /--why[\s\S]*cannot start with --/);
});

test('an ordinary run file and baseline are written [TRACE-023] [Test-type: Integration] [Case: ordinary-file] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat'); p.write('.automa/trace/add-vat.jsonl', '');
  p.record('add-vat', 'change.create.completed'); p.automa(['trace', 'baseline']);
  assert.equal(p.records('add-vat').length, 1); assert.equal(p.read('.automa/trace/baseline').trim(), p.base);
});

test('a run file or a baseline that is a symbolic link is refused [TRACE-023] [Test-type: Integration] [Case: linked-run-file] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('.automa/trace/keep.jsonl', '');
  try { for (const name of ['add-vat.jsonl', 'baseline']) fs.symlinkSync('../../src/price.mjs', path.join(p.root, '.automa/trace', name)); }
  catch (error) { if (error.code === 'EPERM') return t.skip('this account may not create symbolic links'); throw error; }
  const before = p.read('src/price.mjs');
  assert.match(p.record('add-vat', 'change.create.completed', {expected: 2}).stderr, /Symlink not supported/);
  assert.match(p.automa(['trace', 'baseline'], {expected: 2}).stderr, /Symlink not supported/);
  assert.equal(p.read('src/price.mjs'), before);
});

// Windows answers EPERM for a moment while the holder removes the lock file.
function lockAnswers(t, answers) {
  const platform = Object.getOwnPropertyDescriptor(process, 'platform');
  Object.defineProperty(process, 'platform', {...platform, value: 'win32'});
  t.after(() => Object.defineProperty(process, 'platform', platform));
  const open = fs.openSync;
  t.mock.method(fs, 'openSync', (file, ...rest) => {
    const code = String(file).endsWith('state.lock') ? answers() : null;
    if (code) throw Object.assign(Error(`${code}: test`), {code});
    return open(file, ...rest);
  });
}

test('a lock that is being released is waited out, also after a long wait [TRACE-024] [Test-type: Integration] [Case: lock-release] [Coverage: positive]', t => {
  const p = project(t), start = Date.now();
  let released = 0;
  lockAnswers(t, () => Date.now() - start < 2300 ? 'EEXIST' : released++ < 3 ? 'EPERM' : null);
  assert.equal(withStateLock(p.root, () => 'done'), 'done');
});

test('a lock folder that cannot be written is reported [TRACE-024] [Test-type: Integration] [Case: lock-denied] [Coverage: negative]', t => {
  const p = project(t), start = Date.now();
  lockAnswers(t, () => 'EPERM');
  assert.throws(() => withStateLock(p.root, () => 'done'), /EPERM/);
  assert.ok(Date.now() - start < 10000);
});

test('a run file that Git ignores is named as such [TRACE-026] [Test-type: Integration] [Case: ignored] [Coverage: positive]', t => {
  const p = project(t);
  p.write('.gitignore', '*.jsonl\n'); p.commit('ignore'); p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('src/price.mjs', 'fixed\n');
  for (const out of [p.direct('Fix').stdout, p.record('add-vat', 'change.create.completed').stdout]) assert.match(out, /Git ignores \.automa\/trace\/[^ ]+\.jsonl[\s\S]*\.gitignore/);
  assert.equal(p.records('add-vat').length, 1);
  // A rule for the whole folder cannot be undone for one file, so the rule itself is named.
  p.write('.gitignore', '# local\n.automa/trace/\n');
  assert.match(p.record('add-vat', 'change.apply.completed').stdout, /\.gitignore:2:\.automa\/trace\/[\s\S]*Remove or narrow that rule/);
});

test('a run file that Git does not ignore, or already tracks, gets no such note [TRACE-026] [Test-type: Integration] [Case: not-ignored] [Coverage: negative]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  assert.doesNotMatch(p.record('add-vat', 'change.create.completed').stdout, /ignores/);
  p.commit('record'); p.write('.gitignore', '*.jsonl\n');
  assert.doesNotMatch(p.record('add-vat', 'change.apply.completed').stdout, /ignores/);
});

test('recording leaves the objects of the repository alone [TRACE-024] [Test-type: Integration] [Case: own-objects] [Coverage: positive]', t => {
  const p = project(t);
  p.git('checkout', '-qb', 'add-vat'); p.change('add-vat');
  p.write('src/price.mjs', 'content no commit holds\n');
  const objects = () => fs.readdirSync(path.join(p.root, '.git/objects'), {recursive: true}).sort();
  const before = objects();
  p.record('add-vat', 'change.apply.completed'); p.direct('Fix');
  assert.deepEqual(objects(), before);
  assert.equal(p.last('add-vat').observed.paths['src/price.mjs'], p.blob('src/price.mjs'));
});
