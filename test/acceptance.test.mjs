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
  for (const style of ['openspec', 'automa', 'judge'])
    if (!new RegExp(`classDef ${style} `).test(diagram)) problems.push(`style ${style} is missing`);
  if (!/\| Color \| Meaning \|/.test(page)) problems.push('legend is missing');
  if (!/host rejects the push/.test(page) || !/push lands/.test(page)) problems.push('CI outcomes with and without a host rule are missing');
  if (!/ruleset on `main` that requires the `decision-check` status check/.test(page)) problems.push('ruleset steps are missing');
  return problems;
}

function mermaidCheck(t, page) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-change-flow-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, '.automa'), {recursive: true});
  fs.mkdirSync(path.join(root, 'docs'), {recursive: true});
  fs.writeFileSync(path.join(root, '.automa/config.yaml'), 'documentationChecks:\n  mermaid: enforce\n  links: off\n  metadata: off\n');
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
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-acceptance-'));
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
  const answered = r.commit('answer', {'.automa/decisions/demo-accept-change.yaml': 'answer: yes\n'});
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

test('committing a record in the trace keeps the tree digest [ACPT-004] [Test-type: Integration] [Case: trace-commit] [Coverage: positive]', async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const r = repository(t);
  const candidate = r.commit('candidate', {'src/a.txt': 'one\n'});
  const recorded = r.commit('records', {'.automa/trace/demo.jsonl': '{}\n', '.automa/trace/baseline': 'abc\n'});
  assert.equal(treeDigest(r.root, recorded), treeDigest(r.root, candidate));
  assert.equal(treeDigest(r.root, r.commit('more records', {'.automa/trace/demo.jsonl': '{}\n{}\n'})), treeDigest(r.root, candidate));
});

for (const file of ['.automa/trace/notes.md', '.automa/trace/old/x.jsonl']) test(`another file in the trace folder changes the tree digest: ${file} [ACPT-004] [Test-type: Integration] [Case: ${path.basename(file)}] [Coverage: negative]`, async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const r = repository(t);
  const candidate = r.commit('candidate', {'src/a.txt': 'one\n'});
  assert.notEqual(treeDigest(r.root, r.commit('other', {[file]: 'x\n'})), treeDigest(r.root, candidate));
});

// Windows cannot have these names on disk, so the trees are written straight to Git.
function treeOf(r, files) {
  const input = files.map(([file, text]) => {
    const object = spawnSync('git', ['hash-object', '-w', '--stdin'], {cwd: r.root, input: text, encoding: 'utf8'}).stdout.trim();
    return {file, object};
  });
  const index = path.join(r.root, '.git', 'names-index');
  fs.rmSync(index, {force: true});
  const env = {...process.env, GIT_INDEX_FILE: index};
  const run = (args, stdin) => { const result = spawnSync('git', ['-c', 'core.protectNTFS=false', ...args], {cwd: r.root, input: stdin, encoding: 'utf8', env}); assert.equal(result.status, 0, result.stderr); return result.stdout.trim(); };
  run(['update-index', '-z', '--index-info'], input.map(({file, object}) => `100644 ${object}\t${file}\0`).join(''));
  return {commit: run(['commit-tree', run(['write-tree']), '-m', 'names']), objects: input.map(entry => entry.object)};
}

test('a file name with a line break cannot stand for two files in the tree digest [ACPT-034] [Test-type: Integration] [Case: line-break] [Coverage: positive]', async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const r = repository(t);
  const two = treeOf(r, [['a', 'one\n'], ['b', 'two\n']]);
  const one = treeOf(r, [[`a\n${two.objects[1]} b`, 'one\n']]);
  assert.notEqual(treeDigest(r.root, one.commit), treeDigest(r.root, two.commit));
});

test('a tree without such names keeps the digest that earlier acceptances are bound to [ACPT-034] [Test-type: Integration] [Case: earlier-digest] [Coverage: negative]', async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const {createHash} = await import('node:crypto');
  const r = repository(t);
  const {commit, objects} = treeOf(r, [['src/a b.txt', 'one\n'], ['src/æ.txt', 'two\n']]);
  assert.equal(treeDigest(r.root, commit), createHash('sha256').update(`${objects[0]} src/a b.txt\n${objects[1]} src/æ.txt\n`).digest('hex'));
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
    '.automa/decisions/demo-approve-proposal.yaml': decisionFile('demo-approve-proposal', 'approve-proposal', 'demo', 'revise'),
  });
  assert.equal(touchedChanges(r.root, base, 'HEAD')[0].needsAcceptance, false, 'a plan sent back for revision is not approved');
});

test('an approved change needs acceptance, also when its request has earlier options [ACPT-017] [DESQ-029] [Test-type: Integration] [Case: approved] [Coverage: negative]', async t => {
  const {touchedChanges} = await import('../dist/acceptance.js');
  const r = repository(t);
  const base = r.commit('base', {'README.md': 'x\n'});
  r.commit('approved', {
    'openspec/changes/demo/proposal.md': '# Proposal\n',
    '.automa/decisions/demo-approve-proposal.yaml': decisionFile('demo-approve-proposal', 'approve-proposal', 'demo', 'approve'),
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
  r.write('.automa/config.yaml', 'docsRoot: docs\n');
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

test('untracked files do not enter the bound tree [ACPT-001] [Test-type: Integration] [Case: untracked] [Coverage: negative]', async t => {
  const {treeDigest} = await import('../dist/git-objects.js');
  const w = workspace(t);
  w.write('notes/untracked.txt', 'not committed\n');
  const decision = w.request();
  assert.equal(decision.subject.tree, treeDigest(w.root, w.candidate));
  assert.equal(decision.subject.candidate, w.candidate);
});

test('a request is written once the integration branch is merged [ACPT-002] [Test-type: Integration] [Case: merged] [Coverage: positive]', t => {
  const w = workspace(t);
  w.git('switch', '-q', 'main'); const moved = w.commit('main moves', {'README.md': 'moved\n'}); w.git('switch', '-q', 'change');
  w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2});
  w.git('merge', '-q', '--no-edit', 'main');
  const decision = w.request();
  assert.equal(decision.subject.base, moved);
  assert.equal(decision.state, 'pending');
});

test('an acceptance request that cannot be bound writes nothing [ACPT-002] [Test-type: Integration] [Case: refusals] [Coverage: negative]', t => {
  const w = workspace(t);
  const refused = pattern => { assert.match(w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, pattern); };
  w.write('src/demo.txt', 'uncommitted\n');
  refused(/needs a clean working tree/);
  w.git('checkout', '--', 'src/demo.txt');
  w.commit('use trunk', {'.automa/config.yaml': 'docsRoot: docs\nacceptance:\n  branch: trunk\n'});
  refused(/integration branch trunk does not exist/);
  w.git('reset', '-q', '--hard', 'HEAD~1');
  w.git('switch', '-q', 'main'); w.commit('main moves', {'README.md': 'moved\n'}); w.git('switch', '-q', 'change');
  refused(/tip of main is not in HEAD's history/);
  w.git('merge', '-q', '--no-edit', 'main');
  w.write('request.yaml', JSON.stringify({...acceptBody, options: acceptBody.options.slice(0, 2), recommendation: {option: 'accept', reason: 'r'}}));
  refused(/accept-change options must be exactly accept, request-changes, reject/);
  assert.equal(fs.existsSync(path.join(w.root, '.automa/decisions')), false);
});

test('an acceptance answer is recorded while only decision files changed [ACPT-003] [Test-type: Integration] [Case: answer-after-commit] [Coverage: positive]', t => {
  const w = workspace(t);
  const decision = w.request();
  w.git('add', '.automa/decisions'); w.git('commit', '-qm', 'request');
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
  w.commit('later', {'src/demo.txt': 'later\n', '.automa/decisions/.keep': ''});
  assert.equal(w.json(['decision', 'show', decision.id]).decision.state, 'answered');
});

test('an edited accept-change request becomes stale [DESQ-017] [Test-type: Integration] [Case: edited-request] [Coverage: negative]', t => {
  const w = workspace(t);
  const decision = w.answer(w.request().id);
  const file = path.join(w.root, decision.path);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('Accept this result for integration?', 'Accept something else?'));
  assert.equal(w.json(['decision', 'show', decision.id]).decision.state, 'stale');
});

// Approve the plan, then request and answer acceptance on the change branch.
function approved(w) {
  w.commit('approve', {'.automa/decisions/demo-approve-proposal.yaml': decisionFile('demo-approve-proposal', 'approve-proposal', 'demo', 'approve')});
  return w;
}
function accepted(w, option = 'accept') {
  const decision = w.answer(w.request().id, option);
  w.git('add', '.automa/decisions'); w.git('commit', '-qm', `answer ${option}`);
  return decision;
}
const check = (w, args = [], expected = 0) => w.json(['decision', 'check', ...args], {expected});

test('an accepted change passes after a merge commit, a squash or a fast-forward [ACPT-005] [Test-type: Integration] [Case: merge-methods] [Coverage: positive]', t => {
  for (const method of [['merge', '-q', '--no-ff', '--no-edit', 'change'], ['merge', '-q', '--squash', 'change'], ['merge', '-q', '--ff-only', 'change']]) {
    const w = approved(workspace(t));
    accepted(w);
    w.git('switch', '-q', 'main'); w.git(...method);
    if (method.includes('--squash')) w.git('commit', '-qm', 'squash');
    const result = check(w, ['--base', w.base]);
    assert.equal(result.result, 'pass', `${method.join(' ')}: ${JSON.stringify(result)}`);
    assert.equal(result.changes[0].status, 'accepted');
  }
});

test('a merge that adds content of its own fails [ACPT-005] [Test-type: Integration] [Case: merge-adds] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  accepted(w);
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--no-ff', '--no-commit', 'change');
  w.write('src/extra.txt', 'added during the merge\n'); w.git('add', '-A'); w.git('commit', '-qm', 'merge');
  const result = check(w, ['--base', w.base], 1);
  assert.match(result.changes[0].reason, /^content changed/);
});

test('each missing or unusable acceptance fails with its reason [ACPT-006] [Test-type: Integration] [Case: reasons] [Coverage: positive]', t => {
  const reason = w => check(w, [], 1).changes[0].reason;
  let w = approved(workspace(t));
  assert.match(reason(w), /^no request/);
  w.request(); w.git('add', '.automa/decisions'); w.git('commit', '-qm', 'request');
  assert.match(reason(w), /^not answered/);
  w = approved(workspace(t)); accepted(w, 'reject');
  assert.match(reason(w), /^answered with another option \(reject\)/);
  w = approved(workspace(t)); accepted(w);
  w.git('switch', '-q', 'main'); w.commit('main moves', {'README.md': 'moved\n'}); w.git('switch', '-q', 'change'); w.git('merge', '-q', '--no-edit', 'main');
  assert.match(reason(w), /^base moved/);
  w = approved(workspace(t)); accepted(w); w.commit('more', {'src/demo.txt': 'more\n'});
  assert.match(reason(w), /^content changed/);
});

test('an acceptance for another change does not count [ACPT-006] [Test-type: Integration] [Case: other-change] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  w.commit('other change', {'openspec/changes/other/proposal.md': '# Other\n'});
  const decision = w.json(['decision', 'request', '--point', 'accept-change', '--subject', 'other', '--from', 'request.yaml']).decision;
  w.answer(decision.id); w.git('add', '.automa/decisions'); w.git('commit', '-qm', 'accept other');
  const result = check(w, [], 1);
  assert.deepEqual(result.changes.map(change => [change.change, change.status]), [['demo', 'missing'], ['other', 'not-needed']]);
  assert.match(result.changes[0].reason, /^no request/);
});

test('a new acceptance after requested changes passes [ACPT-019] [Test-type: Integration] [Case: loop] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  accepted(w, 'request-changes');
  w.commit('changes made', {'src/demo.txt': 'better\n'});
  accepted(w);
  assert.equal(check(w).result, 'pass');
});

test('requested changes alone do not pass [ACPT-019] [Test-type: Integration] [Case: loop-open] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  accepted(w, 'request-changes');
  w.commit('changes made', {'src/demo.txt': 'better\n'});
  assert.match(check(w, [], 1).changes[0].reason, /^answered with another option \(request-changes\)/);
});

test('integration without tracked changes passes [ACPT-007] [Test-type: Integration] [Case: direct-work] [Coverage: positive]', t => {
  const w = workspace(t);
  w.git('switch', '-q', 'main');
  w.commit('direct fix', {'src/fix.txt': 'fixed\n', '.automa/decisions/notes.txt': 'not a decision\n'});
  const result = check(w, ['--base', w.base]);
  assert.equal(result.result, 'pass');
  assert.deepEqual(result.changes, []);
  assert.match(result.message, /No tracked change needs acceptance/);
});

test('direct work next to an approved change without acceptance fails [ACPT-007] [Test-type: Integration] [Case: mixed] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  w.commit('direct fix too', {'src/fix.txt': 'fixed\n'});
  assert.equal(check(w, [], 1).result, 'fail');
});

test('the check uses the base settings and committed decisions [ACPT-009] [Test-type: Integration] [Case: base-settings] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  accepted(w);
  // The candidate tries to redirect the base to its own branch, then to switch on auto; the base's settings still apply.
  w.git('branch', 'other', 'HEAD');
  w.commit('redirect', {'.automa/config.yaml': 'docsRoot: docs\nacceptance:\n  branch: other\n'});
  let result = check(w, [], 1);
  assert.equal(result.base, w.base, 'a valid redirect in the candidate is ignored');
  w.commit('weaken', {'.automa/config.yaml': 'docsRoot: docs\nacceptance:\n  branch: other\ndecisionPoints:\n  accept-change:\n    policy: auto\n'});
  result = check(w, [], 1);
  assert.equal(result.base, w.base, 'an invalid candidate configuration does not stop the check');
  assert.match(result.changes[0].reason, /^content changed/);
});

test('an uncommitted answer does not count [ACPT-009] [Test-type: Integration] [Case: uncommitted-answer] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  w.answer(w.request().id);
  assert.match(check(w, [], 1).changes[0].reason, /^no request/);
});

test('agents read the check result as JSON [ACPT-010] [Test-type: Integration] [Case: json] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  const decision = accepted(w);
  const result = check(w);
  assert.deepEqual(Object.keys(result).sort(), ['base', 'candidate', 'changes', 'message', 'result', 'version']);
  assert.equal(result.version, 1);
  assert.deepEqual(result.changes, [{change: 'demo', needsAcceptance: true, status: 'accepted', reason: 'accepted for this base and content', decision: decision.id}]);
  assert.match(w.run(['decision', 'check']).stdout, /^PASS /);
});

test('an unknown revision is an error, not a result [ACPT-010] [Test-type: Integration] [Case: bad-revision] [Coverage: negative]', t => {
  const w = workspace(t);
  const result = w.run(['decision', 'check', '--base', 'no-such-ref', '--json'], {expected: 2});
  assert.deepEqual(JSON.parse(result.stdout), {ok: false, error: 'Base no-such-ref is not a commit'});
});

const manifest = version => JSON.stringify({version, files: {}, migrations: []});

test('a failed check that is older than the project says so [ACPT-033] [Test-type: Integration] [Case: older-check] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  w.commit('updated by a newer Automa', {'.automa/manifest.json': manifest('99.1.0')});
  const result = check(w, [], 1);
  assert.match(result.message, /last updated by Automa 99\.1\.0, but this check runs Automa \d+\.\d+\.\d+[\s\S]*Automa 99\.1\.0 or newer/);
  assert.match(w.run(['decision', 'check'], {expected: 1}).stdout, /99\.1\.0/);
  // The candidate writes this text, so only the numbers are repeated.
  w.commit('odd version', {'.automa/manifest.json': manifest('99.1.0\n::error::hello')});
  assert.doesNotMatch(check(w, [], 1).message, /hello/);
});

test('a check that passes, or that is not older than the project, says nothing about versions [ACPT-033] [Test-type: Integration] [Case: same-or-newer-check] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  const same = JSON.parse(readPage('package.json')).version;
  for (const content of [manifest(same), manifest('0.1.0'), '{"version": 7}', 'not json']) {
    w.commit('manifest', {'.automa/manifest.json': content});
    assert.doesNotMatch(check(w, [], 1).message, /last updated by/, content);
  }
  w.commit('newer', {'.automa/manifest.json': manifest('99.1.0')}); accepted(w);
  assert.doesNotMatch(check(w).message, /last updated by/);
});

// OpenSpec's archive: move the change into the archive and sync its specs.
function archive(w, extra = {}) {
  fs.mkdirSync(path.join(w.root, 'openspec/changes/archive'), {recursive: true});
  w.git('mv', 'openspec/changes/demo', 'openspec/changes/archive/2026-12-11-demo');
  return w.commit('archive demo', {'openspec/specs/demo/spec.md': '# demo Specification\n', ...extra});
}

test('the archive after acceptance passes, pushed together or later [ACPT-021] [Test-type: Integration] [Case: archive-after] [Coverage: positive]', t => {
  let w = approved(workspace(t));
  const decision = accepted(w); archive(w);
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--ff-only', 'change');
  let result = check(w, ['--base', w.base]);
  assert.equal(result.result, 'pass', JSON.stringify(result));
  assert.deepEqual([result.changes[0].status, result.changes[0].decision], ['accepted', decision.id]);
  assert.match(result.changes[0].reason, /then archived/);
  // The accepted result first, the archive in a later push.
  w = approved(workspace(t)); accepted(w);
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--ff-only', 'change');
  const integrated = w.git('rev-parse', 'HEAD');
  archive(w);
  result = check(w, ['--base', integrated]);
  assert.equal(result.result, 'pass', JSON.stringify(result));
});

test('an archive without an acceptance fails [ACPT-021] [Test-type: Integration] [Case: archive-unaccepted] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  archive(w);
  assert.match(check(w, [], 1).changes[0].reason, /^no request/);
});

test('an archive commit with other changes fails [ACPT-022] [Test-type: Integration] [Case: archive-plus-code] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  accepted(w); archive(w, {'src/demo.txt': 'slipped in\n'});
  const result = check(w, [], 1);
  assert.match(result.changes[0].reason, /^content changed/);
});

test('an archive commit with only its own files is not reported as changed [ACPT-022] [Test-type: Integration] [Case: archive-only] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  accepted(w); archive(w, {'openspec/changes/archive/2026-12-11-demo/proposal.md': '# Proposal\n\nLinks repaired.\n'});
  assert.equal(check(w).result, 'pass');
});

test('a request on the integration branch tip is refused [ACPT-023] [Test-type: Integration] [Case: on-tip] [Coverage: positive]', t => {
  const w = workspace(t);
  w.git('switch', '-q', 'main');
  const result = w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2});
  assert.match(result.stderr, /HEAD is the tip of main, so there is no new work to accept; commit the change on a branch/);
  assert.equal(fs.existsSync(path.join(w.root, '.automa/decisions')), false);
});

test('a request from a branch with new commits is written [ACPT-023] [Test-type: Integration] [Case: on-branch] [Coverage: negative]', t => {
  const w = workspace(t);
  const decision = w.request();
  assert.deepEqual([decision.subject.base, decision.subject.candidate], [w.base, w.candidate]);
});

// Two changes accepted in one state on one branch, integrated together.
function acceptedTogether(t) {
  const w = workspace(t);
  w.commit('second change', {'openspec/changes/other/proposal.md': '# Proposal\n',
    '.automa/decisions/demo-approve-proposal.yaml': decisionFile('demo-approve-proposal', 'approve-proposal', 'demo', 'approve'),
    '.automa/decisions/other-approve-proposal.yaml': decisionFile('other-approve-proposal', 'approve-proposal', 'other', 'approve')});
  for (const change of ['demo', 'other']) {
    const decision = w.json(['decision', 'request', '--point', 'accept-change', '--subject', change, '--from', 'request.yaml']).decision;
    w.answer(decision.id);
  }
  w.git('add', '.automa/decisions'); w.git('commit', '-qm', 'answers');
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--ff-only', 'change');
  return w;
}
function archiveOne(w, change, extra = {}) {
  fs.mkdirSync(path.join(w.root, 'openspec/changes/archive'), {recursive: true});
  w.git('mv', `openspec/changes/${change}`, `openspec/changes/archive/2026-12-13-${change}`);
  return w.commit(`archive ${change}`, {[`openspec/specs/${change}/spec.md`]: `# ${change} Specification\n`, ...extra});
}

test('two changes accepted together are archived one push at a time [ACPT-025] [Test-type: Integration] [Case: sequential-archives] [Coverage: positive]', t => {
  const w = acceptedTogether(t);
  const integrated = w.git('rev-parse', 'HEAD');
  const first = archiveOne(w, 'demo');
  assert.equal(check(w, ['--base', integrated]).result, 'pass');
  archiveOne(w, 'other');
  const result = check(w, ['--base', first]);
  assert.equal(result.result, 'pass', JSON.stringify(result));
  assert.match(result.changes[0].reason, /then archived/);
});

test('a later archive push with a file outside openspec still fails [ACPT-025] [Test-type: Integration] [Case: sequential-plus-code] [Coverage: negative]', t => {
  const w = acceptedTogether(t);
  const first = archiveOne(w, 'demo');
  archiveOne(w, 'other', {'src/demo.txt': 'slipped in\n'});
  const result = check(w, ['--base', first], 1);
  assert.deepEqual(result.changes.map(change => [change.change, change.status]), [['other', 'missing']]);
});

test('the acceptance guidance keeps outside edits out of the accepted change [ACPT-024] [Test-type: Unit] [Case: outside-edits] [Coverage: positive]', () => {
  assert.deepEqual(outsideEditProblems(readPage('schemas/base/instructions/acceptance.md')), []);
});

test('guidance without the outside-edits rule is reported [ACPT-024] [Test-type: Unit] [Case: outside-edits-missing] [Coverage: negative]', () => {
  const page = readPage('schemas/base/instructions/acceptance.md').replace(/After the request, only the change's own files may change[^\n]*\n/, '');
  assert.deepEqual(outsideEditProblems(page), ['only the change may change after the request', 'other edits go before the request or after integration']);
});

function outsideEditProblems(page) {
  const problems = [];
  if (!/After the request, only the change's own files may change until it is integrated/.test(page)) problems.push('only the change may change after the request');
  if (!/Make other edits[^.]*before you request acceptance, or as direct work after integration/.test(page)) problems.push('other edits go before the request or after integration');
  return problems;
}

test('a review record added with the archive passes [ACPT-026] [Test-type: Integration] [Case: review-record] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  accepted(w); archive(w, {'.automa/reviews/capability-demo.yaml': 'version: 1\n'});
  assert.equal(check(w).result, 'pass');
});

test('another file under .automa after acceptance fails [ACPT-026] [Test-type: Integration] [Case: other-state-file] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  accepted(w); archive(w, {'.automa/config-copy.yaml': 'docsRoot: docs\n'});
  assert.match(check(w, [], 1).changes[0].reason, /^content changed/);
});

const records = w => fs.readFileSync(path.join(w.root, '.automa/trace/demo.jsonl'), 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
const requestText = w => w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml']).stdout;

test('a request for acceptance is recorded in the trace [ACPT-027] [Test-type: Integration] [Case: recorded] [Coverage: positive]', async t => {
  const {folderDigest} = await import('../dist/trace.js');
  const w = workspace(t);
  assert.match(requestText(w), /\.automa\/trace\/demo\.jsonl/);
  const [record, ...rest] = records(w);
  assert.equal(rest.length, 0);
  assert.deepEqual([record.step, record.observed.candidate, record.observed.change.digest], ['acceptance.requested', w.candidate, folderDigest(w.root, w.candidate, 'openspec/changes/demo')]);
  assert.equal(record.observed.decisions.acceptance, 'pending');
});

test('agents read where the record of the request is as JSON [ACPT-027] [Test-type: Integration] [Case: json] [Coverage: positive]', t => {
  const w = workspace(t);
  const result = w.json(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml']);
  assert.equal(result.decision.state, 'pending');
  assert.equal(result.trace.recorded, true); assert.equal(result.trace.path, '.automa/trace/demo.jsonl');
});

test('the record of a request lists the committed work and no local file [TRACE-025] [Test-type: Integration] [Case: local-file] [Coverage: positive]', t => {
  const w = workspace(t);
  w.write('notes/contract.txt', 'private\n');
  w.request();
  assert.deepEqual(Object.keys(records(w)[0].observed.paths), ['src/demo.txt']);
});

// The request's own record is removed, as when it could not be written, and recorded by hand later.
const recordLater = (w, options) => w.run(['trace', 'record', '--change', 'demo', '--step', 'acceptance.requested'], options);

test('a record written later notes the commit the judge was asked about [TRACE-027] [Test-type: Integration] [Case: later-record] [Coverage: positive]', async t => {
  const {folderDigest} = await import('../dist/trace.js');
  const w = workspace(t);
  w.request(); fs.rmSync(path.join(w.root, '.automa/trace'), {recursive: true});
  w.commit('request', {});
  recordLater(w);
  assert.equal(records(w)[0].observed.candidate, w.candidate);
  assert.equal(records(w)[0].observed.change.digest, folderDigest(w.root, w.candidate, 'openspec/changes/demo'));
});

test('a record written after the content changed is refused [TRACE-027] [Test-type: Integration] [Case: moved-on] [Coverage: negative]', t => {
  const w = workspace(t);
  w.request(); fs.rmSync(path.join(w.root, '.automa/trace'), {recursive: true});
  w.commit('request and more', {'openspec/changes/demo/proposal.md': '# Another proposal\n'});
  assert.match(recordLater(w, {expected: 2}).stderr, /not what the judge was asked about[\s\S]*request acceptance again/);
  assert.equal(fs.existsSync(path.join(w.root, '.automa/trace')), false);
});

test('a record written after the archive is refused without asking the judge again [TRACE-027] [Test-type: Integration] [Case: after-archive] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  accepted(w); fs.rmSync(path.join(w.root, '.automa/trace'), {recursive: true}); archive(w);
  const {stderr} = recordLater(w, {expected: 2});
  assert.match(stderr, /acceptance itself is not affected/); assert.doesNotMatch(stderr, /request acceptance again/);
  assert.equal(check(w).result, 'pass');
});

test('another step still lists a local file [TRACE-025] [Test-type: Integration] [Case: other-step] [Coverage: negative]', t => {
  const w = workspace(t);
  w.write('notes/contract.txt', 'local\n');
  w.run(['trace', 'record', '--change', 'demo', '--step', 'change.apply.completed']);
  assert.ok('notes/contract.txt' in records(w)[0].observed.paths);
});

test('a request for a change that the commit does not hold is refused [ACPT-002] [Test-type: Integration] [Case: unknown-change] [Coverage: negative]', t => {
  const w = workspace(t);
  assert.match(w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'dmeo', '--from', 'request.yaml'], {expected: 2}).stderr, /holds no change named dmeo/);
  assert.equal(fs.existsSync(path.join(w.root, '.automa/decisions')), false);
  assert.equal(fs.existsSync(path.join(w.root, '.automa/trace')), false);
});

test('a request for plan approval is not recorded [ACPT-027] [Test-type: Integration] [Case: plan-approval] [Coverage: negative]', t => {
  const w = workspace(t);
  w.write('request.yaml', JSON.stringify({...acceptBody, options: [{id: 'approve', effect: 'a'}, {id: 'request-changes', effect: 'b'}, {id: 'reject', effect: 'c'}], recommendation: {option: 'approve', reason: 'r'}}));
  assert.equal(w.json(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo', '--from', 'request.yaml']).trace, undefined);
  assert.equal(fs.existsSync(path.join(w.root, '.automa/trace')), false);
});

test('the request and its record are committed before the judge answers [ACPT-029] [Test-type: Integration] [Case: committed-first] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  const decision = w.request();
  w.git('add', '.automa'); w.git('commit', '-qm', 'request and record');
  assert.equal(w.git('status', '--porcelain'), '');
  assert.equal(w.git('ls-files', '.automa/trace'), '.automa/trace/demo.jsonl');
  assert.equal(w.answer(decision.id).state, 'answered');
  w.git('add', '.automa'); w.git('commit', '-qm', 'answer');
  const result = check(w);
  assert.equal(result.result, 'pass', JSON.stringify(result));
  assert.equal(result.changes[0].reason, 'accepted for this base and content');
});

for (const [name, first, commitRecord] of [
  ['withdrawn-uncommitted', 'withdraw', false], ['withdrawn-committed', 'withdraw', true],
  ['request-changes-uncommitted', 'request-changes', false], ['request-changes-committed', 'request-changes', true],
  ['tracked-and-edited', 'tracked', false],
]) test(`acceptance is requested again: ${name} [ACPT-030] [Test-type: Integration] [Case: ${name}] [Coverage: positive]`, t => {
  const w = workspace(t);
  if (first === 'tracked') {
    // The run file is already in a commit, and the first request's record is a change to it.
    w.run(['trace', 'record', '--change', 'demo', '--step', 'change.apply.completed']);
    w.git('add', '.automa'); w.git('commit', '-qm', 'record');
  }
  const before = first === 'tracked' ? 1 : 0;
  const decision = w.request();
  if (first === 'request-changes') { w.answer(decision.id, 'request-changes'); w.git('add', '.automa/decisions'); w.git('commit', '-qm', 'answer'); }
  else w.run(['decision', 'withdraw', decision.id, '--reason', 'Asked too early']);
  if (commitRecord) { w.git('add', '.automa/trace'); w.git('commit', '-qm', 'record'); }
  assert.equal(w.request().state, 'pending');
  assert.equal(records(w).slice(before).filter(record => record.step === 'acceptance.requested').length, 2);
});

test('uncommitted work beside an edited run file still refuses the request [ACPT-002] [Test-type: Integration] [Case: trace-and-work] [Coverage: negative]', t => {
  const w = workspace(t);
  w.run(['trace', 'record', '--change', 'demo', '--step', 'change.apply.completed']);
  w.commit('record and notes', {'.automa/trace/notes.md': 'notes\n'});
  w.write('.automa/trace/demo.jsonl', '{}\n'); w.write('.automa/trace/notes.md', 'edited\n');
  assert.match(w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, /needs a clean working tree/);
});

test('a run file renamed to another run file does not refuse the request, and work renamed into the trace does [ACPT-002] [Test-type: Integration] [Case: trace-renames] [Coverage: negative]', t => {
  const w = workspace(t);
  w.commit('run', {'.automa/trace/old.jsonl': '{"a":1}\n', 'src/long.txt': 'some work\n'});
  w.git('mv', '.automa/trace/old.jsonl', '.automa/trace/new.jsonl');
  const decision = w.request();
  w.run(['decision', 'withdraw', decision.id, '--reason', 'again']);
  w.git('mv', 'src/long.txt', '.automa/trace/work.jsonl');
  assert.match(w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, /needs a clean working tree/);
});

test('a request during a merge that conflicts in a run file is refused [ACPT-002] [Test-type: Integration] [Case: trace-conflict] [Coverage: negative]', t => {
  const w = workspace(t);
  w.git('switch', '-qc', 'other'); w.commit('theirs', {'.automa/trace/demo.jsonl': 'theirs\n'});
  w.git('switch', '-q', 'change'); w.commit('ours', {'.automa/trace/demo.jsonl': 'ours\n'});
  assert.equal(spawnSync('git', ['merge', '-q', 'other'], {cwd: w.root}).status, 1);
  assert.match(w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, /needs a clean working tree/);
});

test('a request for a change with a reserved name says how it can be recorded [ACPT-031] [Test-type: Integration] [Case: reserved-name] [Coverage: negative]', t => {
  const w = workspace(t);
  w.commit('work', {'openspec/changes/direct-fix/proposal.md': '# Proposal\n'});
  const out = w.run(['decision', 'request', '--point', 'accept-change', '--subject', 'direct-fix', '--from', 'request.yaml']).stdout;
  assert.match(out, /reserved[\s\S]*Withdraw the request, rename the change direct-fix, commit, and ask for plan approval and acceptance again/);
});

test('the guidance tells agents to commit the record and lets the trace change [ACPT-032] [Test-type: Unit] [Case: guidance] [Coverage: positive]', () => {
  const page = readPage('schemas/base/instructions/acceptance.md');
  assert.match(page, /commit the decision file and the record in \.automa\/trace\//);
  assert.match(page, /Until the judge answers, commit only decision files and the trace\. After accept, OpenSpec's archive/);
});

test('a request whose record cannot be written stays, and says so [ACPT-031] [Test-type: Integration] [Case: shallow] [Coverage: negative]', t => {
  const w = workspace(t);
  // A bare origin whose main moves on, and a shallow clone that has lost the commit its branch left main at.
  const bare = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-acceptance-origin-')), clone = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-acceptance-shallow-'));
  t.after(() => { for (const folder of [bare, clone]) fs.rmSync(folder, {recursive: true, force: true}); });
  spawnSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
  w.git('remote', 'add', 'origin', bare); w.git('push', '-q', 'origin', 'main');
  const url = 'file://' + bare.replace(/\\/g, '/').replace(/^([A-Za-z]:)/, '/$1');
  const inClone = (command, args, expected = 0) => {
    const result = spawnSync(command, args, {cwd: clone, encoding: 'utf8', timeout: 30000});
    assert.equal(result.status, expected, result.stderr + result.stdout);
    return result.stdout;
  };
  inClone('git', ['clone', '-q', '--depth', '1', url, '.']);
  inClone('git', ['config', 'user.name', 'Fixture']); inClone('git', ['config', 'user.email', 'fixture@example.invalid']);
  inClone('git', ['switch', '-qc', 'change']);
  fs.mkdirSync(path.join(clone, 'openspec/changes/demo'), {recursive: true});
  fs.writeFileSync(path.join(clone, 'openspec/changes/demo/proposal.md'), '# Proposal\n');
  inClone('git', ['add', '-A']); inClone('git', ['commit', '-qm', 'work']);
  w.git('switch', '-q', 'main'); w.commit('one', {'README.md': 'one\n'}); w.commit('two', {'README.md': 'two\n'}); w.git('push', '-q', 'origin', 'main');
  inClone('git', ['fetch', '-q', '--depth', '1', 'origin']);
  fs.writeFileSync(path.join(clone, 'request.yaml'), JSON.stringify(acceptBody));
  const args = [cli, 'decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml'];
  const out = inClone(process.execPath, args);
  assert.match(out, /Pending decision demo-accept-change/);
  assert.match(out, /not recorded in the trace[\s\S]*shallow[\s\S]*automa trace record --change demo --step acceptance\.requested/);
  assert.equal(fs.existsSync(path.join(clone, '.automa/decisions/demo-accept-change.yaml')), true);
  assert.equal(fs.existsSync(path.join(clone, '.automa/trace')), false);
});

test('records added to the trace after acceptance pass [ACPT-028] [Test-type: Integration] [Case: records] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  accepted(w); archive(w);
  w.run(['trace', 'record', '--change', 'demo', '--step', 'change.archive.completed']);
  w.commit('last record', {'.automa/trace/baseline': 'abc\n'});
  const result = check(w);
  assert.equal(result.result, 'pass', JSON.stringify(result));
  for (const place of ['openspec/changes/', 'openspec/specs/', 'decisions', 'reviews', 'trace']) assert.ok(result.changes[0].reason.includes(place), place);
});

for (const file of ['.automa/trace/notes.md', '.automa/trace/old/x.jsonl']) test(`another file in the trace folder after acceptance fails: ${file} [ACPT-028] [Test-type: Integration] [Case: ${path.basename(file)}] [Coverage: negative]`, t => {
  const w = approved(workspace(t));
  accepted(w); archive(w, {[file]: 'x\n'});
  assert.match(check(w, [], 1).changes[0].reason, /^content changed/);
});

// Integrate demo, then a second accepted change, "other", on top of it.
function twoIntegrations(t) {
  const w = approved(workspace(t));
  accepted(w);
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--ff-only', 'change');
  const first = w.git('rev-parse', 'HEAD');
  w.git('switch', '-qc', 'other');
  w.commit('other work', {'openspec/changes/other/proposal.md': '# Proposal\n', 'src/other.txt': 'done\n',
    '.automa/decisions/other-approve-proposal.yaml': decisionFile('other-approve-proposal', 'approve-proposal', 'other', 'approve')});
  const decision = w.json(['decision', 'request', '--point', 'accept-change', '--subject', 'other', '--from', 'request.yaml']).decision;
  w.answer(decision.id);
  w.git('add', '.automa/decisions'); w.git('commit', '-qm', 'answer accept');
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--ff-only', 'other');
  return {w, first};
}

test('two integrations in one push fail [ACPT-011] [Test-type: Integration] [Case: two-in-one-push] [Coverage: positive]', t => {
  const {w} = twoIntegrations(t);
  const result = check(w, ['--base', w.base], 1);
  const reasons = Object.fromEntries(result.changes.map(change => [change.change, change.reason]));
  assert.match(reasons.demo, /^content changed/);
  assert.match(reasons.other, /^base moved/);
});

test('the same two integrations pushed one at a time pass [ACPT-011] [Test-type: Integration] [Case: one-per-push] [Coverage: negative]', t => {
  const {w, first} = twoIntegrations(t);
  assert.equal(check(w, ['--base', w.base, '--candidate', first]).result, 'pass');
  assert.equal(check(w, ['--base', first]).result, 'pass');
});

test('rewritten history fails as a range that cannot be assessed [ACPT-012] [Test-type: Integration] [Case: rewritten] [Coverage: positive]', t => {
  const w = approved(workspace(t));
  accepted(w);
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--ff-only', 'change');
  const previous = w.git('rev-parse', 'HEAD');
  w.git('commit', '-q', '--amend', '-m', 'rewritten');
  const result = check(w, ['--base', previous], 1);
  assert.match(result.message, /range cannot be assessed/);
  assert.deepEqual(result.changes, []);
});

test('a previous tip in the new history is assessed [ACPT-012] [Test-type: Integration] [Case: fast-forward] [Coverage: negative]', t => {
  const w = approved(workspace(t));
  accepted(w);
  w.git('switch', '-q', 'main'); w.git('merge', '-q', '--ff-only', 'change');
  const result = check(w, ['--base', w.base]);
  assert.doesNotMatch(result.message, /cannot be assessed/);
  assert.equal(result.changes[0].change, 'demo');
});

test('the workflow runs the check with full history [ACPT-014] [Test-type: Integration] [Case: workflow] [Coverage: positive]', async t => {
  const problems = await workflowProblems(readPage('.github/workflows/test.yml'));
  assert.deepEqual(problems, []);
});

test('a workflow without full history or with event expressions in the script is reported [ACPT-014] [Test-type: Integration] [Case: workflow-broken] [Coverage: negative]', async t => {
  const text = readPage('.github/workflows/test.yml');
  assert.match((await workflowProblems(text.replace('fetch-depth: 0', 'fetch-depth: 1'))).join('\n'), /fetch-depth/);
  assert.match((await workflowProblems(text.replace('base=origin/main\n          fi\n          # A', 'base=${{ github.event.before }}\n          fi\n          # A'))).join('\n'), /event expression/);
  assert.match((await workflowProblems(text.replace("branches: ['**']", 'branches: [main]'))).join('\n'), /other branches/);
});

// The decision-check job: full history, the three triggers with their bases,
// and event values passed through env so they never become script text.
async function workflowProblems(text) {
  const {parse} = await import('yaml');
  const workflow = parse(text);
  const job = workflow.jobs?.['decision-check'];
  if (!job) return ['no decision-check job'];
  const problems = [];
  const pushBranches = workflow.on?.push?.branches ?? [];
  if (!('pull_request' in (workflow.on ?? {}))) problems.push('not run on pull requests');
  if (!pushBranches.includes('**')) problems.push('not run on pushes to main and other branches');
  if (job.if) problems.push('the job is conditional');
  const checkout = job.steps.find(step => String(step.uses ?? '').startsWith('actions/checkout'));
  if (checkout?.with?.['fetch-depth'] !== 0) problems.push('checkout needs fetch-depth: 0');
  const script = job.steps.find(step => String(step.run ?? '').includes('decision check'))?.run ?? '';
  if (!script) problems.push('no decision check step');
  if (script.includes('${{')) problems.push('event expression inside the script');
  if (job.env?.PR_BASE !== '${{ github.event.pull_request.base.sha }}' || !/pull_request[\s\S]*base="\$PR_BASE"/.test(script)) problems.push('pull request base is not the pull request base commit');
  if (job.env?.PUSH_BEFORE !== '${{ github.event.before }}' || !/main[\s\S]*base="\$PUSH_BEFORE"/.test(script)) problems.push('push to main does not use the previous tip');
  if (!/else\s+base=origin\/main/.test(script)) problems.push('other branches do not use origin/main');
  return problems;
}

// Install the schemas into a fresh OpenSpec project and read them back.
async function installedSchemas(t) {
  const {parse} = await import('yaml');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-acceptance-guidance-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'openspec/specs'), {recursive: true});
  fs.mkdirSync(path.join(root, 'openspec/changes'), {recursive: true});
  fs.writeFileSync(path.join(root, 'openspec/config.yaml'), 'schema: spec-driven\n');
  assert.equal(spawnSync('git', ['init', '-q'], {cwd: root}).status, 0);
  const installed = spawnSync(process.execPath, [cli, 'init'], {cwd: root, encoding: 'utf8', timeout: 30000});
  assert.equal(installed.status, 0, installed.stderr);
  const schema = name => parse(fs.readFileSync(path.join(root, `openspec/schemas/${name}/schema.yaml`), 'utf8'));
  return {delivery: schema('automa-delivery'), combined: schema('automa-all'), discovery: schema('automa-discovery'),
    closure: fs.readFileSync(path.join(root, '.automa/closure.md'), 'utf8')};
}

test('acceptance is asked once and authorizes integration [ACPT-018] [Test-type: Integration] [Case: ask-once] [Coverage: positive]', async t => {
  const {delivery, combined, closure} = await installedSchemas(t);
  for (const [name, schema] of Object.entries({delivery, combined})) {
    const apply = schema.apply.instruction;
    for (const expected of [/When the result is implemented and verified[^.]*ask the judge to accept it once/, /decision request --point accept-change --subject <change>/,
      /Show the request and stop until the judge answers/, /--statement/, /After request-changes, make the changes, verify them and ask for acceptance again/,
      /After accept, archive the change with native OpenSpec and integrate it by acceptance\.integration[\s\S]*?without asking again/, /Do not archive before accept/,
      /Archive only after the judge accepts the result/]) assert.match(apply, expected, `${name}: ${expected}`);
  }
  assert.match(closure, /Archive only after the judge accepted the result with accept-change, and do not ask again once accepted/);
});

test('planning steps and closure ask for no acceptance or separate archive approval [ACPT-018] [Test-type: Integration] [Case: not-earlier] [Coverage: negative]', async t => {
  const {delivery, combined, closure} = await installedSchemas(t);
  for (const artifact of [...delivery.artifacts, ...combined.artifacts]) assert.doesNotMatch(artifact.instruction, /point accept-change/, artifact.id);
  for (const text of [delivery.apply.instruction, combined.apply.instruction, closure]) {
    assert.doesNotMatch(text, /Archive requires its own authorization|Obtain the required archive authorization/);
  }
});

test('installed guidance requires the check before a push [ACPT-015] [Test-type: Integration] [Case: check-before-push] [Coverage: positive]', async t => {
  const {delivery, combined} = await installedSchemas(t);
  for (const [name, schema] of Object.entries({delivery, combined})) {
    const apply = schema.apply.instruction;
    assert.match(apply, /Before you push tracked work or open its pull request, run automa decision check/, name);
    assert.match(apply, /When it fails, request acceptance for the reported change and stop/, name);
    assert.match(apply, /Never push tracked work to the integration branch while the check fails/, name);
  }
});

test('Discovery, which asks for no plan approval, carries no push check [ACPT-015] [Test-type: Integration] [Case: discovery] [Coverage: negative]', async t => {
  const {discovery} = await installedSchemas(t);
  assert.doesNotMatch(discovery.apply.instruction, /decision check|point accept-change/);
});

// A base from before the rename keeps settings and decisions in .cliewen-openspec/.
// With `moved`, the change approves there, moves the folder to .automa/ and is
// accepted; without it, the project keeps the old folder and its acceptance
// lands there too, as in a project whose CI runs a newer CLI before `update`.
function renamedProject(t, {moved = true, baseSettings = 'docsRoot: docs\n'} = {}) {
  const r = repository(t);
  const run = (args, expected = 0) => {
    const result = spawnSync(process.execPath, [cli, ...args, '--json'], {cwd: r.root, encoding: 'utf8', timeout: 30000});
    assert.equal(result.status, expected, result.stderr + result.stdout);
    return JSON.parse(result.stdout);
  };
  const base = r.commit('base', {'.cliewen-openspec/config.yaml': baseSettings, 'docs/guide.md': '# Guide\n', '.gitignore': 'request.yaml\n'});
  r.git('switch', '-qc', 'change');
  r.commit('plan', {'openspec/changes/demo/proposal.md': '# Proposal\n',
    '.cliewen-openspec/decisions/demo-approve-proposal.yaml': decisionFile('demo-approve-proposal', 'approve-proposal', 'demo', 'approve')});
  if (moved) r.git('mv', '.cliewen-openspec', '.automa');
  r.commit('work', {'src/demo.txt': 'done\n'});
  if (baseSettings.includes('trunk')) r.git('branch', 'trunk', base);
  // The current CLI records decisions only in .automa/, so the unmoved
  // project borrows the folder for the request and answer.
  if (!moved) r.write('.automa/config.yaml', baseSettings);
  r.write('request.yaml', JSON.stringify(acceptBody));
  const id = run(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'request.yaml']).decision.id;
  run(['decision', 'answer', id, '--option', 'accept', '--by', 'Judge', '--via', 'agent', '--reason', 'Checked.']);
  if (!moved) {
    for (const file of fs.readdirSync(path.join(r.root, '.automa/decisions')))
      fs.renameSync(path.join(r.root, '.automa/decisions', file), path.join(r.root, '.cliewen-openspec/decisions', file));
    fs.rmSync(path.join(r.root, '.automa'), {recursive: true});
  }
  r.git('add', '-A'); r.git('commit', '-qm', 'answer accept');
  fs.mkdirSync(path.join(r.root, 'openspec/changes/archive'), {recursive: true});
  r.git('mv', 'openspec/changes/demo', 'openspec/changes/archive/2026-12-17-demo');
  r.commit('archive demo', {'openspec/specs/demo/spec.md': '# demo Specification\n'});
  return {...r, run, base};
}

test('an accepted change passes whether its project moved to .automa/ or not [IDNT-002] [Test-type: Integration] [Case: moved-and-accepted] [Coverage: positive]', t => {
  for (const moved of [true, false]) {
    const w = renamedProject(t, {moved});
    const result = w.run(['decision', 'check', '--base', w.base, '--candidate', 'change']);
    assert.equal(result.result, 'pass', `moved: ${moved} ${JSON.stringify(result)}`);
    assert.equal(result.changes[0].status, 'accepted');
  }
});

test('a guide edited after the accepted move fails, and the base keeps its old-folder settings [IDNT-002] [Test-type: Integration] [Case: guide-after-acceptance] [Coverage: negative]', t => {
  let w = renamedProject(t);
  w.commit('late edit', {'docs/guide.md': '# Guide\n\nEdited after acceptance.\n'});
  const result = w.run(['decision', 'check', '--base', w.base, '--candidate', 'change'], 1);
  assert.equal(result.result, 'fail', JSON.stringify(result));
  assert.equal(result.changes[0].status, 'missing');
  // The base names trunk in its old folder; the moved candidate cannot pick main instead.
  w = renamedProject(t, {baseSettings: 'acceptance:\n  branch: trunk\n'});
  w.git('switch', '-q', 'main');
  w.commit('unrelated', {'docs/other.md': '# Other\n'});
  w.git('switch', '-q', 'change');
  w.commit('pick main', {'.automa/config.yaml': 'acceptance:\n  branch: main\n'});
  assert.equal(w.run(['decision', 'check'], 1).base, w.base);
});
