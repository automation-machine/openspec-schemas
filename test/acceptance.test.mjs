import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

// Windows checkouts with core.autocrlf give pages CRLF line endings.
const readPage = relative => fs.readFileSync(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');

// What the change flow page must show, as Decision 042 and the change-acceptance spec require.
function flowPageProblems(page) {
  const problems = [];
  const diagrams = [...page.matchAll(/```mermaid\n([\s\S]*?)```/g)].map(match => match[1]);
  if (diagrams.length !== 1) return [`expected one diagram, found ${diagrams.length}`];
  const [diagram] = diagrams;
  for (const phase of ['propose', 'apply', 'verify', 'archive'])
    if (!new RegExp(`subgraph \\w+\\["OpenSpec: ${phase}"\\]`).test(diagram)) problems.push(`OpenSpec phase ${phase} is not labeled`);
  for (const point of ['approve-proposal', 'accept-change']) {
    if (!diagram.includes(point)) problems.push(`judge step ${point} is missing`);
    if (!diagram.includes(`decisionPoints.${point}.policy`)) problems.push(`setting for ${point} is missing`);
  }
  for (const style of ['openspec', 'cliewen', 'judge'])
    if (!new RegExp(`classDef ${style} `).test(diagram)) problems.push(`style ${style} is missing`);
  if (!/\| Color \| Meaning \|/.test(page)) problems.push('legend is missing');
  if (!/host rejects the push/.test(page) || !/push lands/.test(page)) problems.push('CI outcomes with and without a host rule are missing');
  if (!/ruleset on `main` that requires the `decision-check` status check/.test(page)) problems.push('ruleset steps are missing');
  return problems;
}

function mermaidCheck(t, page) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cliewen-change-flow-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, '.cliewen-openspec'), {recursive: true});
  fs.mkdirSync(path.join(root, 'docs'), {recursive: true});
  fs.writeFileSync(path.join(root, '.cliewen-openspec/config.yaml'), 'documentationChecks:\n  mermaid: enforce\n  links: off\n  metadata: off\n');
  fs.writeFileSync(path.join(root, 'docs/change-flow.md'), page);
  const result = spawnSync(process.execPath, [cli, 'docs', 'check', '--json'], {cwd: root, encoding: 'utf8', timeout: 60000});
  return JSON.parse(result.stdout);
}

test('the change flow page marks OpenSpec phases, judge steps and CI outcomes [ACPT-016] [Test-type: Integration] [Case: flow-page] [Coverage: positive]', t => {
  const page = readPage('docs/guide/change-flow.md');
  assert.deepEqual(flowPageProblems(page), []);
  const report = mermaidCheck(t, page);
  assert.equal(report.categories.mermaid.status, 'passed', JSON.stringify(report.findings));
  assert.equal(report.categories.mermaid.checked, 1);
});

test('a flow page without a judge setting or an OpenSpec label is reported [ACPT-016] [Test-type: Integration] [Case: flow-page-incomplete] [Coverage: negative]', () => {
  const page = readPage('docs/guide/change-flow.md')
    .replace('decisionPoints.accept-change.policy', 'policy')
    .replace('["OpenSpec: verify"]', '["Verify"]');
  assert.deepEqual(flowPageProblems(page), ['OpenSpec phase verify is not labeled', 'setting for accept-change is missing']);
});

function repository(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cliewen-acceptance-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), text); };
  const git = (...args) => {
    const result = spawnSync('git', args, {cwd: root, encoding: 'utf8', timeout: 30000});
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 'Fixture'); git('config', 'user.email', 'fixture@example.invalid'); git('config', 'core.autocrlf', 'false');
  const commit = (message, files) => { for (const [file, text] of Object.entries(files)) write(file, text); git('add', '-A'); git('commit', '-qm', message); return git('rev-parse', 'HEAD'); };
  return {root, write, git, commit};
}

test('committing the answer keeps the tree digest [ACPT-004] [Test-type: Integration] [Case: answer-commit] [Coverage: positive]', async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const r = repository(t);
  const candidate = r.commit('candidate', {'src/a.txt': 'one\n', 'openspec/changes/demo/proposal.md': '# Proposal\n'});
  const answered = r.commit('answer', {'.cliewen-openspec/decisions/demo-accept-change.yaml': 'answer: yes\n'});
  assert.equal(treeDigest(r.root, answered), treeDigest(r.root, candidate));
  // A checkout with other line-ending settings reads the same objects.
  r.git('config', 'core.autocrlf', 'true');
  fs.rmSync(path.join(r.root, 'src/a.txt')); r.git('checkout', '--', 'src/a.txt');
  assert.equal(treeDigest(r.root, 'HEAD'), treeDigest(r.root, candidate));
});

test('changing any other file changes the tree digest [ACPT-004] [Test-type: Integration] [Case: other-change] [Coverage: negative]', async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const r = repository(t);
  const candidate = r.commit('candidate', {'src/a.txt': 'one\n'});
  const edited = r.commit('edit', {'src/a.txt': 'two\n'});
  assert.notEqual(treeDigest(r.root, edited), treeDigest(r.root, candidate));
  const added = r.commit('add file', {'src/b.txt': 'two\n'});
  assert.notEqual(treeDigest(r.root, added), treeDigest(r.root, edited), 'an added file counts');
});

test('acceptance defaults to main and ask, and refuses auto [ACPT-013] [Test-type: Unit] [Case: defaults] [Coverage: positive]', async () => {
  const {configFrom} = await import('../dist/core.js');
  const settings = configFrom(os.tmpdir(), 'docsRoot: docs\n');
  assert.deepEqual(settings.acceptance, {branch: 'main', integration: 'push'});
  assert.deepEqual(settings.decisionPoints['accept-change'], {policy: 'ask'});
  assert.equal(configFrom(os.tmpdir(), 'acceptance:\n  branch: release/2.x\n').acceptance.branch, 'release/2.x');
});

test('auto for accept-change and invalid branches are refused [ACPT-013] [Test-type: Unit] [Case: refusals] [Coverage: negative]', async () => {
  const {configFrom} = await import('../dist/core.js');
  assert.throws(() => configFrom(os.tmpdir(), 'decisionPoints:\n  accept-change:\n    policy: auto\n'), /accept-change\.policy cannot be auto[\s\S]*Points that support auto: none\./);
  for (const branch of ['-main', 'a..b', 'main/', 'feature.lock', 'a b', ''])
    assert.throws(() => configFrom(os.tmpdir(), `acceptance:\n  branch: '${branch}'\n`), /acceptance\.branch must be a branch name/, branch);
  assert.throws(() => configFrom(os.tmpdir(), 'acceptance:\n  target: main\n'), /Unknown acceptance key: target/);
});

test('the integration method is push by default or pull-request [ACPT-020] [Test-type: Unit] [Case: methods] [Coverage: positive]', async () => {
  const {configFrom} = await import('../dist/core.js');
  assert.equal(configFrom(os.tmpdir(), 'docsRoot: docs\n').acceptance.integration, 'push');
  assert.equal(configFrom(os.tmpdir(), 'acceptance:\n  integration: pull-request\n').acceptance.integration, 'pull-request');
});

test('another integration method is refused with the allowed values [ACPT-020] [Test-type: Unit] [Case: invalid-method] [Coverage: negative]', async () => {
  const {configFrom} = await import('../dist/core.js');
  for (const value of ['merge', 'PR', 'true'])
    assert.throws(() => configFrom(os.tmpdir(), `acceptance:\n  integration: ${value}\n`), /acceptance\.integration must be push or pull-request/, value);
});

// A minimal answered decision file, as the queue writes it.
function decisionFile(id, point, change, option, extra = '') {
  return `version: 1\nid: ${id}\npoint: ${point}\ntitle: T\nquestion: Q?\noptions:\n  - {id: ${option}, effect: E}\n  - {id: other, effect: E}\nevidence: [e]\nrisks: [r]\nrecommendation: {option: ${option}, reason: r}\nsubject:\n  name: ${change}\n  baseline: null\n  paths: {}\n${extra}requested: {by: agent, at: "2026-12-11T00:00:00.000Z"}\nanswer: {option: ${option}, by: judge, via: agent, reason: r, at: "2026-12-11T00:00:00.000Z", request: "sha256:x"}\n`;
}

test('archiving a change counts as touching it and needs acceptance [ACPT-008] [Test-type: Integration] [Case: archive-move] [Coverage: positive]', async t => {
  const {touchedChanges} = await import('../dist/acceptance.js');
  const r = repository(t);
  const base = r.commit('change', {'openspec/changes/demo/proposal.md': '# Proposal\n'});
  fs.mkdirSync(path.join(r.root, 'openspec/changes/archive'), {recursive: true});
  r.git('mv', 'openspec/changes/demo', 'openspec/changes/archive/2026-12-11-demo');
  r.git('commit', '-qm', 'archive');
  assert.deepEqual(touchedChanges(r.root, base, 'HEAD'), [{change: 'demo', approved: false, archived: true, needsAcceptance: true}]);
});

test('a change without approval or archive does not need acceptance [ACPT-008] [Test-type: Integration] [Case: active-unapproved] [Coverage: negative]', async t => {
  const {touchedChanges} = await import('../dist/acceptance.js');
  const r = repository(t);
  const base = r.commit('base', {'README.md': 'x\n'});
  r.commit('edit', {'openspec/changes/demo/proposal.md': '# Proposal\n', 'openspec/changes/archive-notes.md': 'not a change directory\n'});
  assert.deepEqual(touchedChanges(r.root, base, 'HEAD'), [{change: 'demo', approved: false, archived: false, needsAcceptance: false}]);
});

test('a change before approval lands without acceptance [ACPT-017] [Test-type: Integration] [Case: proposal-only] [Coverage: positive]', async t => {
  const {touchedChanges} = await import('../dist/acceptance.js');
  const r = repository(t);
  const base = r.commit('base', {'README.md': 'x\n'});
  r.commit('proposal', {
    'openspec/changes/demo/proposal.md': '# Proposal\n',
    '.cliewen-openspec/decisions/demo-approve-proposal.yaml': decisionFile('demo-approve-proposal', 'approve-proposal', 'demo', 'revise'),
  });
  assert.equal(touchedChanges(r.root, base, 'HEAD')[0].needsAcceptance, false, 'a plan sent back for revision is not approved');
});

test('an approved change needs acceptance [ACPT-017] [Test-type: Integration] [Case: approved] [Coverage: negative]', async t => {
  const {touchedChanges} = await import('../dist/acceptance.js');
  const r = repository(t);
  const base = r.commit('base', {'README.md': 'x\n'});
  r.commit('approved', {
    'openspec/changes/demo/proposal.md': '# Proposal\n',
    '.cliewen-openspec/decisions/demo-approve-proposal.yaml': decisionFile('demo-approve-proposal', 'approve-proposal', 'demo', 'approve'),
  });
  assert.deepEqual(touchedChanges(r.root, base, 'HEAD'), [{change: 'demo', approved: true, archived: false, needsAcceptance: true}]);
});

const acceptBody = {
  title: 'Accept the result of "Demo"',
  question: 'Accept this result for integration?',
  options: [{id: 'accept', effect: 'The agent archives and integrates.'}, {id: 'request-changes', effect: 'The agent revises and asks again.'}, {id: 'reject', effect: 'The change stops.'}],
  evidence: ['All tasks are verified.'],
  risks: ['None known.'],
  recommendation: {option: 'accept', reason: 'Verified.'},
  requestedBy: 'test-agent',
};

// A repository with main and a change branch whose tip is the candidate.
function workspace(t) {
  const r = repository(t);
  const run = (args, {expected = 0, input} = {}) => {
    const result = spawnSync(process.execPath, [cli, ...args], {cwd: r.root, encoding: 'utf8', input, timeout: 30000});
    assert.equal(result.status, expected, result.stderr + result.stdout);
    return result;
  };
  const json = (args, options) => JSON.parse(run([...args, '--json'], options).stdout);
  r.write('.cliewen-openspec/config.yaml', 'docsRoot: docs\n');
  const base = r.commit('base', {'README.md': 'base\n', '.gitignore': 'request.yaml\n'});
  r.git('switch', '-qc', 'change');
  const candidate = r.commit('work', {'openspec/changes/demo/proposal.md': '# Proposal\n', 'src/demo.txt': 'done\n'});
  r.write('request.yaml', JSON.stringify(acceptBody));
  const request = options => json(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], options).decision;
  const answer = (id, option = 'accept', options) => json(['decision', 'answer', id, '--option', option, '--by', 'Judge', '--via', 'agent', '--reason', 'Checked.'], options).decision;
  return {...r, run, json, base, candidate, request, answer};
}

test('an acceptance request binds the candidate tree and base [ACPT-001] [Test-type: Integration] [Case: bind] [Coverage: positive]', async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const w = workspace(t);
  const decision = w.request();
  assert.deepEqual(decision.subject, {change: 'demo', base: w.base, candidate: w.candidate, tree: treeDigest(w.root, w.candidate)});
  assert.equal(decision.state, 'pending');
});

test('an acceptance request that cannot be bound writes nothing [ACPT-002] [Test-type: Integration] [Case: refusals] [Coverage: negative]', t => {
  const w = workspace(t);
  const refused = pattern => { assert.match(w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, pattern); };
  w.write('src/demo.txt', 'uncommitted\n');
  refused(/needs a clean working tree/);
  w.git('checkout', '--', 'src/demo.txt');
  w.commit('use trunk', {'.cliewen-openspec/config.yaml': 'docsRoot: docs\nacceptance:\n  branch: trunk\n'});
  refused(/integration branch trunk does not exist/);
  w.git('reset', '-q', '--hard', 'HEAD~1');
  w.git('switch', '-q', 'main'); w.commit('main moves', {'README.md': 'moved\n'}); w.git('switch', '-q', 'change');
  refused(/tip of main is not in HEAD's history/);
  w.git('merge', '-q', '--no-edit', 'main');
  w.write('request.yaml', JSON.stringify({...acceptBody, options: acceptBody.options.slice(0, 2), recommendation: {option: 'accept', reason: 'r'}}));
  refused(/accept-change options must be exactly accept, request-changes, reject/);
  assert.equal(fs.existsSync(path.join(w.root, '.cliewen-openspec/decisions')), false);
});

test('an acceptance answer is recorded while only decision files changed [ACPT-003] [Test-type: Integration] [Case: answer-after-commit] [Coverage: positive]', t => {
  const w = workspace(t);
  const decision = w.request();
  w.git('add', '.cliewen-openspec/decisions'); w.git('commit', '-qm', 'request');
  assert.equal(w.answer(decision.id).state, 'answered');
});

test('an acceptance answer is refused after the candidate changed [ACPT-003] [Test-type: Integration] [Case: candidate-moved] [Coverage: negative]', t => {
  const w = workspace(t);
  const decision = w.request();
  w.commit('more work', {'src/demo.txt': 'changed\n'});
  assert.match(w.run(['decision', 'answer', decision.id, '--option', 'accept', '--by', 'Judge', '--via', 'agent', '--reason', 'r'], {expected: 2}).stderr, /no longer matches HEAD[\s\S]*write a new request/);
  assert.equal(w.json(['decision', 'show', decision.id]).decision.answer, undefined);
});

test('a tree-bound request shows its base and tree [DESQ-016] [Test-type: Integration] [Case: show] [Coverage: positive]', t => {
  const w = workspace(t);
  const shown = w.json(['decision', 'show', w.request().id]).decision;
  assert.deepEqual(Object.keys(shown.subject).sort(), ['base', 'candidate', 'change', 'tree']);
  assert.equal(shown.subject.paths, undefined);
});

test('an accept-change file with path digests is refused [DESQ-016] [Test-type: Integration] [Case: wrong-subject] [Coverage: negative]', t => {
  const w = workspace(t);
  const decision = w.request();
  const file = path.join(w.root, decision.path);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/subject:\n(  .*\n)+/, 'subject:\n  name: demo\n  baseline: null\n  paths: {}\n'));
  assert.match(w.run(['decision', 'show', decision.id], {expected: 2}).stderr, /subject has unknown key|Unknown .*subject key|subject/);
});

test('later commits keep an accepted candidate answered [DESQ-017] [Test-type: Integration] [Case: later-commits] [Coverage: positive]', t => {
  const w = workspace(t);
  const decision = w.answer(w.request().id);
  w.commit('later', {'src/demo.txt': 'later\n', '.cliewen-openspec/decisions/.keep': ''});
  assert.equal(w.json(['decision', 'show', decision.id]).decision.state, 'answered');
});

test('an edited accept-change request becomes stale [DESQ-017] [Test-type: Integration] [Case: edited-request] [Coverage: negative]', t => {
  const w = workspace(t);
  const decision = w.answer(w.request().id);
  const file = path.join(w.root, decision.path);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('Accept this result for integration?', 'Accept something else?'));
  assert.equal(w.json(['decision', 'show', decision.id]).decision.state, 'stale');
});
