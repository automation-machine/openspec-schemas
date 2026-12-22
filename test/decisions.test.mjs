import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parse, stringify} from 'yaml';
import {validateBody, parseOneDocument, decideAutomatically, requestDecision, contentDigest, decisionSummary} from '../dist/decisions.js';
import {normalizeBookkeeping} from '../dist/openspec-changes.js';
import {decisionSettings, decisionPoints} from '../dist/decision-settings.js';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const change = 'openspec/changes/demo';

const body = {
  title: 'Approve the proposal "Demo"',
  question: 'Approve this proposal for implementation?',
  options: [{id: 'approve', effect: 'Implementation may start.'}, {id: 'request-changes', effect: 'The agent revises the proposal.'}, {id: 'reject', effect: 'The change stops.'}],
  evidence: ['The proposal covers every criterion.'],
  risks: ['The format becomes a contract.'],
  recommendation: {option: 'approve', reason: 'All choices are answered.'},
  requestedBy: 'test-agent',
};

function fixture(t, {settings = 'docsRoot: docs\n'} = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-decisions-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), text); };
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const run = (executable, args, {expected = 0, input} = {}) => {
    const result = spawnSync(executable, args, {cwd: root, encoding: 'utf8', input, timeout: 30000});
    assert.equal(result.status, expected, result.error?.message ?? result.stderr + result.stdout);
    return result;
  };
  const git = (...args) => run('git', args).stdout.trim();
  const automa = (args, options) => run(process.execPath, [cli, ...args], options);
  const json = (args, options) => JSON.parse(automa([...args, '--json'], options).stdout);
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 'Fixture'); git('config', 'user.email', 'fixture@example.invalid'); git('config', 'core.autocrlf', 'false');
  write('.automa/config.yaml', settings);
  write(`${change}/proposal.md`, '# Proposal\n\nDo the thing.\n');
  write(`${change}/decision.md`, '# Decision\n');
  write(`${change}/specs/demo/spec.md`, '# Spec\n');
  write(`${change}/tasks.md`, '- [ ] 1.1 Do it\n');
  write('README.md', 'unrelated\n');
  git('add', '.'); git('commit', '-qm', 'base');
  write('request.yaml', JSON.stringify(body));
  const request = (extra = {}) => json(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo', '--from', 'request.yaml'], extra).decision;
  const answer = (id, extra = [], options) => json(['decision', 'answer', id, '--option', 'approve', '--by', 'A. Maintainer', '--via', 'agent', '--reason', 'Choices answered.', ...extra], options);
  return {root, write, read, run, git, automa, json, request, answer};
}

test('a valid request is written with its bound subject [DESQ-001] [Test-type: Integration] [Case: write] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  assert.equal(decision.id, 'demo-approve-proposal');
  assert.equal(decision.path, '.automa/decisions/demo-approve-proposal.yaml');
  assert.equal(decision.state, 'pending');
  const stored = parse(f.read(decision.path));
  assert.equal(stored.version, 1);
  assert.equal(stored.answer, undefined);
  assert.equal(stored.subject.baseline, f.git('rev-parse', 'HEAD'));
  assert.deepEqual(Object.keys(stored.subject.paths), [`${change}/decision.md`, `${change}/proposal.md`, `${change}/specs/demo/spec.md`, `${change}/tasks.md`]);
  for (const digest of Object.values(stored.subject.paths)) assert.match(digest, /^sha256:[0-9a-f]{64}$/);
  assert.match(f.read(decision.path), /at: "\d{4}-\d\d-\d\dT[^"]+Z"/, 'timestamps are quoted strings');
});

test('a request read from standard input is written [DESQ-001] [Test-type: Integration] [Case: stdin] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.json(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo', '--from', '-'], {input: `title: ${body.title}\nquestion: ${body.question}\noptions:\n  - {id: approve, effect: Start}\n  - {id: request-changes, effect: Revise}\n  - {id: reject, effect: Stop}\nevidence: [e]\nrisks: [r]\nrecommendation: {option: approve, reason: ok}\nrequestedBy: agent\n`}).decision;
  assert.equal(decision.state, 'pending');
});

test('a repeated request gets the next suffix and leaves the first unchanged [DESQ-002] [Test-type: Integration] [Case: repeat] [Coverage: positive]', t => {
  const f = fixture(t);
  const first = f.request();
  const before = f.read(first.path);
  assert.equal(f.request().id, 'demo-approve-proposal-2');
  assert.equal(f.request().id, 'demo-approve-proposal-3');
  assert.equal(f.read(first.path), before);
});

test('a request for a missing change or undefined point writes nothing [DESQ-002] [Test-type: Integration] [Case: bad-subject] [Coverage: negative]', t => {
  const f = fixture(t);
  assert.match(f.automa(['decision', 'request', '--point', 'approve-proposal', '--subject', 'missing', '--from', 'request.yaml'], {expected: 2}).stderr, /No proposal found for change missing/);
  assert.match(f.automa(['decision', 'request', '--point', 'merge-now', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, /Unknown decision point: merge-now/);
  assert.equal(fs.existsSync(path.join(f.root, '.automa/decisions')), false);
});

test('invalid request bodies are refused in plain language [DESQ-003] [Test-type: Unit] [Case: validation] [Coverage: negative]', () => {
  const refuse = (change, pattern) => assert.throws(() => validateBody({...body, ...change}), pattern);
  refuse({title: undefined}, /missing title/);
  refuse({options: [body.options[0]]}, /at least two options/);
  refuse({recommendation: {option: 'merge', reason: 'x'}}, /not one of the listed options/);
  refuse({extra: true}, /Unknown request field: extra/);
  refuse({question: 'REPLACE_WITH_QUESTION'}, /template placeholder/);
  refuse({evidence: ['<REQUIRED>']}, /template placeholder/);
  refuse({options: [body.options[0], body.options[0]]}, /listed twice/);
  refuse({risks: []}, /risks must be a nonempty list/);
  assert.throws(() => parseOneDocument('title: a\n---\ntitle: b\n', 'Request'), /exactly one YAML document/);
});

test('a complete request body is accepted as written [DESQ-003] [Test-type: Unit] [Case: valid-body] [Coverage: positive]', () => {
  const valid = validateBody(body);
  assert.deepEqual(valid.options.map(option => option.id), ['approve', 'request-changes', 'reject']);
  assert.deepEqual(valid.recommendation, body.recommendation);
  assert.equal(valid.requestedBy, 'test-agent');
});

test('the CLI refuses an invalid body and writes nothing [DESQ-003] [Test-type: Integration] [Case: cli-validation] [Coverage: negative]', t => {
  const f = fixture(t);
  f.write('request.yaml', JSON.stringify({...body, recommendation: {option: 'merge', reason: 'x'}}));
  assert.match(f.automa(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, /not one of the listed options/);
  assert.equal(fs.existsSync(path.join(f.root, '.automa/decisions')), false);
});

test('line endings alone do not make an answer stale [DESQ-004] [Test-type: Integration] [Case: crlf] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.answer(decision.id);
  f.write(`${change}/proposal.md`, '# Proposal\r\n\r\nDo the thing.\r\n');
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'answered');
  f.write(`${change}/proposal.md`, '# Proposal\r\n\r\nDo another thing.\r\n');
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'stale');
});

test('decision files are never bound [DESQ-004] [Test-type: Integration] [Case: store-excluded] [Coverage: negative]', t => {
  const f = fixture(t);
  const first = f.request();
  f.answer(first.id);
  const second = f.request();
  assert.equal(Object.keys(second.subject.paths).some(file => file.startsWith('.automa/decisions/')), false);
  assert.throws(() => contentDigest(f.root, first.path), /Decision files cannot be bound/);
});

test('an agent finds exactly the pending requests [DESQ-005] [Test-type: Integration] [Case: pending-list] [Coverage: positive]', t => {
  const f = fixture(t);
  const answered = f.request(), second = f.request(), pending = f.request();
  f.answer(answered.id);
  f.answer(second.id);
  const all = f.json(['decision', 'list']);
  assert.equal(all.version, 1);
  assert.deepEqual(all.decisions.map(d => [d.id, d.state]), [[answered.id, 'answered'], [second.id, 'answered'], [pending.id, 'pending']]);
  const listed = f.json(['decision', 'list', '--pending']).decisions;
  assert.deepEqual(listed[0].changedPaths, []);
  assert.deepEqual(listed.map(d => d.id), [pending.id]);
  for (const key of ['id', 'point', 'title', 'question', 'options', 'evidence', 'risks', 'recommendation', 'state', 'path']) assert.ok(key in listed[0], key);
  assert.match(f.automa(['decision', 'list', '--pending']).stdout, /Approve the proposal "Demo"[\s\S]*approve: Implementation may start\. \(recommended\)/);
});

test('an empty queue reports no pending decisions [DESQ-005] [Test-type: Integration] [Case: empty] [Coverage: boundary]', t => {
  const f = fixture(t);
  assert.deepEqual(f.json(['decision', 'list', '--pending']).decisions, []);
  assert.match(f.automa(['decision', 'list', '--pending']).stdout, /No pending decisions\./);
});

test('bound content changes after the answer make it stale [DESQ-006] [Test-type: Integration] [Case: content-edit] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.answer(decision.id);
  f.write(`${change}/specs/demo/spec.md`, '# Spec\n\nNew requirement.\n');
  const view = f.json(['decision', 'show', decision.id]).decision;
  assert.equal(view.state, 'stale');
  assert.deepEqual(view.changedPaths, [`${change}/specs/demo/spec.md`]);
  fs.rmSync(path.join(f.root, `${change}/decision.md`));
  assert.ok(f.json(['decision', 'show', decision.id]).decision.changedPaths.includes(`${change}/decision.md`));
});

test('editing the answered request makes it stale [DESQ-007] [Test-type: Integration] [Case: tamper] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.answer(decision.id);
  f.write(decision.path, f.read(decision.path).replace('question: Approve this proposal for implementation?', 'question: Approve something else?'));
  const view = f.json(['decision', 'show', decision.id]).decision;
  assert.equal(view.state, 'stale');
  assert.equal(view.requestChanged, true);
  assert.deepEqual(view.changedPaths, []);
});

test('committing the answer, ticking tasks and rebasing keep it answered [DESQ-008] [Test-type: Integration] [Case: history] [Coverage: positive]', t => {
  const f = fixture(t);
  f.git('switch', '-qc', 'change');
  const decision = f.request();
  f.answer(decision.id);
  f.git('add', '.'); f.git('commit', '-qm', 'answer');
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'answered');
  f.write(`${change}/tasks.md`, '- [x] 1.1 Do it\n');
  f.git('commit', '-qam', 'tick');
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'answered');
  f.git('switch', '-q', 'main');
  f.write('other.md', 'moved\n'); f.git('add', '.'); f.git('commit', '-qm', 'main moves');
  f.git('switch', '-q', 'change'); f.git('rebase', '-q', 'main');
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'answered');
});

test('a person\'s answer is recorded through an agent with the trust limit [DESQ-009] [Test-type: Integration] [Case: agent-answer] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  const result = f.answer(decision.id, ['--statement', 'Ja, jeg godkender proposalen']);
  assert.match(result.trustLimit, /declared, not authenticated/);
  assert.equal(result.decision.state, 'answered');
  const stored = parse(f.read(decision.path));
  assert.deepEqual({...stored.answer, at: undefined, request: undefined}, {option: 'approve', by: 'A. Maintainer', via: 'agent', statement: 'Ja, jeg godkender proposalen', reason: 'Choices answered.', at: undefined, request: undefined});
  assert.match(stored.answer.request, /^sha256:[0-9a-f]{64}$/);
  assert.match(f.automa(['decision', 'show', decision.id]).stdout, /answer: approve by A\. Maintainer via agent/);
});

test('invalid answers change nothing and explain why [DESQ-010] [Test-type: Integration] [Case: refusals] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  const before = f.read(decision.path);
  const refuse = (args, pattern) => assert.match(f.automa(['decision', 'answer', decision.id, ...args], {expected: 2}).stderr, pattern);
  refuse(['--option', 'merge', '--by', 'A', '--via', 'agent', '--reason', 'r'], /Option merge is not listed; choose one of approve, request-changes, reject/);
  refuse(['--option', 'approve', '--by', 'A', '--via', 'email', '--reason', 'r'], /--via must be one of terminal, agent, factory/);
  refuse(['--option', 'approve', '--via', 'agent', '--reason', 'r'], /requires --by/);
  refuse(['--option', 'approve', '--by', 'A', '--via', 'policy', '--reason', 'r'], /--via must be one of/);
  assert.equal(f.read(decision.path), before);
  f.write(`${change}/proposal.md`, 'changed\n');
  refuse(['--option', 'approve', '--by', 'A', '--via', 'agent', '--reason', 'r'], /stale: bound content changed[\s\S]*write a new request/);
  f.write(`${change}/proposal.md`, '# Proposal\n\nDo the thing.\n');
  f.answer(decision.id);
  refuse(['--option', 'request-changes', '--by', 'A', '--via', 'agent', '--reason', 'r'], /already answered[\s\S]*write a new request/);
  assert.match(f.automa(['decision', 'answer', 'nothing-here', '--option', 'approve', '--by', 'A', '--via', 'agent', '--reason', 'r'], {expected: 2}).stderr, /Unknown decision: nothing-here/);
});

test('every defined point uses ask without configuration [DESQ-011] [Test-type: Unit] [Case: defaults] [Coverage: positive]', () => {
  const allAsk = {'approve-proposal': {policy: 'ask'}, 'accept-change': {policy: 'ask'}};
  assert.deepEqual(decisionSettings(undefined), allAsk);
  assert.deepEqual(decisionSettings({'approve-proposal': {policy: 'ask'}}), allAsk);
  assert.deepEqual(decisionSettings({'approve-proposal': {}}), allAsk);
});

test('auto, unknown points and unknown values are refused [DESQ-012] [Test-type: Unit] [Case: invalid-policy] [Coverage: negative]', () => {
  assert.throws(() => decisionSettings({'approve-proposal': {policy: 'auto'}}), /cannot be auto[\s\S]*Points that support auto: none\./);
  assert.throws(() => decisionSettings({'merge-now': {policy: 'ask'}}), /Unknown decision point: merge-now/);
  assert.throws(() => decisionSettings({'approve-proposal': {policy: 'sometimes'}}), /must be ask or auto/);
  assert.throws(() => decisionSettings({'approve-proposal': {policy: 'ask', when: 'x'}}), /Unknown decisionPoints\.approve-proposal key: when/);
});

test('decision commands refuse a configuration with auto [DESQ-012] [Test-type: Integration] [Case: cli-policy] [Coverage: negative]', t => {
  const f = fixture(t, {settings: 'decisionPoints:\n  approve-proposal:\n    policy: auto\n'});
  assert.match(f.automa(['decision', 'list'], {expected: 2}).stderr, /cannot be auto/);
});

test('the automatic path records a policy decision only where a point allows it [DESQ-012] [Test-type: Unit] [Case: auto-path] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = requestDecision(f.root, 'approve-proposal', 'demo', JSON.stringify(body));
  assert.throws(() => decideAutomatically(f.root, decision.id, 'approve', 'conditions hold'), /cannot be decided automatically/);
});

test('an automatic decision writes the same record with via policy [DESQ-012] [Test-type: Unit] [Case: auto-record] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = requestDecision(f.root, 'approve-proposal', 'demo', JSON.stringify(body));
  // No shipped point defines conditions yet; give one temporarily to exercise the record path.
  decisionPoints['approve-proposal'].autoConditions = 'test-only condition';
  t.after(() => { decisionPoints['approve-proposal'].autoConditions = null; });
  const view = decideAutomatically(f.root, decision.id, 'approve', 'conditions hold');
  assert.equal(view.state, 'answered');
  assert.deepEqual([view.answer.by, view.answer.via, view.answer.reason], ['policy', 'policy', 'conditions hold']);
});

test('proposal approval binds the change planning files only [DESQ-013] [Test-type: Integration] [Case: subject] [Coverage: positive]', t => {
  const f = fixture(t);
  f.write(`${change}/design.md`, '# Design\n');
  f.write(`${change}/notes/scratch.md`, 'not bound\n');
  f.write('openspec/changes/other/proposal.md', '# Other\n');
  const paths = Object.keys(f.request().subject.paths);
  assert.deepEqual(paths, [`${change}/decision.md`, `${change}/design.md`, `${change}/proposal.md`, `${change}/specs/demo/spec.md`, `${change}/tasks.md`]);
});

test('a change without optional files binds its proposal alone [DESQ-013] [Test-type: Integration] [Case: minimal] [Coverage: boundary]', t => {
  const f = fixture(t);
  for (const file of ['decision.md', 'tasks.md', 'specs']) fs.rmSync(path.join(f.root, change, file), {recursive: true});
  assert.deepEqual(Object.keys(f.request().subject.paths), [`${change}/proposal.md`]);
});

test('installed Delivery and Combined guidance asks for a decision request [DESQ-014] [Test-type: Integration] [Case: installed-guidance] [Coverage: positive]', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-decision-guidance-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'openspec/specs'), {recursive: true});
  fs.mkdirSync(path.join(root, 'openspec/changes'), {recursive: true});
  fs.writeFileSync(path.join(root, 'openspec/config.yaml'), 'schema: spec-driven\n');
  assert.equal(spawnSync('git', ['init', '-q'], {cwd: root}).status, 0);
  const installed = spawnSync(process.execPath, [cli, 'init'], {cwd: root, encoding: 'utf8', timeout: 30000});
  assert.equal(installed.status, 0, installed.stderr);
  const schema = name => parse(fs.readFileSync(path.join(root, `openspec/schemas/${name}/schema.yaml`), 'utf8'));
  const delivery = schema('automa-delivery'), combined = schema('automa-all');
  const guidance = [
    /decision request --point approve-proposal --subject <change>/,
    /stop until they answer/,
    /decision answer <id> --option <option> --by <their name> --via agent --reason <reason> --statement "<their own words>"/,
    /say that the answer was not recorded/,
  ];
  const instructions = {
    'Delivery tasks': delivery.artifacts.find(artifact => artifact.id === 'tasks').instruction,
    'Combined tasks': combined.artifacts.find(artifact => artifact.id === 'tasks').instruction,
  };
  for (const [name, text] of Object.entries(instructions)) for (const pattern of guidance) assert.match(text, pattern, name);
  // The proposal step comes before approval, so it carries no request guidance.
  assert.doesNotMatch(delivery.artifacts.find(artifact => artifact.id === 'proposal').instruction, /decision request --point/);
});

test('the decision flow page names its decision point and setting [DESQ-015] [Test-type: Integration] [Case: flow-page] [Coverage: positive]', async t => {
  // Windows checkouts with core.autocrlf give the page CRLF line endings.
  const page = fs.readFileSync(fileURLToPath(new URL('../docs/guide/decisions.md', import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
  const diagrams = [...page.matchAll(/```mermaid\n([\s\S]*?)```/g)].map(match => match[1]);
  assert.equal(diagrams.length, 1, 'one flow diagram');
  assert.match(diagrams[0], /approve-proposal/);
  assert.match(diagrams[0], /decisionPoints\.approve-proposal\.policy/);
  // Run the real Mermaid syntax check on the page in an isolated documentation root.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-decision-flow-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, '.automa'), {recursive: true});
  fs.mkdirSync(path.join(root, 'docs'), {recursive: true});
  fs.writeFileSync(path.join(root, '.automa/config.yaml'), 'documentationChecks:\n  mermaid: enforce\n  links: off\n  metadata: off\n');
  fs.writeFileSync(path.join(root, 'docs/decisions.md'), page);
  const result = spawnSync(process.execPath, [cli, 'docs', 'check', '--json'], {cwd: root, encoding: 'utf8', timeout: 60000});
  const report = JSON.parse(result.stdout);
  assert.equal(report.categories.mermaid.status, 'passed', JSON.stringify(report.findings));
  assert.equal(report.categories.mermaid.checked, 1);
});

test('a request without a body source writes nothing [DESQ-001] [Test-type: Integration] [Case: missing-from] [Coverage: negative]', t => {
  const f = fixture(t);
  assert.match(f.automa(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo'], {expected: 2}).stderr, /requires --from/);
  assert.match(f.automa(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo', '--from', 'request.yaml', '--option', 'approve'], {expected: 2}).stderr, /--option not supported by decision request/);
  assert.equal(fs.existsSync(path.join(f.root, '.automa/decisions')), false);
});

test('a malformed decision file stops the listing and names the file [DESQ-005] [Test-type: Integration] [Case: malformed-record] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.write(decision.path, f.read(decision.path) + 'surprise: true\n');
  assert.match(f.automa(['decision', 'list', '--pending'], {expected: 2}).stderr, /Unknown \.automa\/decisions\/demo-approve-proposal\.yaml field: surprise/);
});

test('a copied decision file is refused instead of listed twice [DESQ-005] [Test-type: Integration] [Case: copied-record] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.write('.automa/decisions/demo-approve-proposal-copy.yaml', f.read(decision.path));
  assert.match(f.automa(['decision', 'list'], {expected: 2}).stderr, /demo-approve-proposal-copy\.yaml declares id demo-approve-proposal; the id must match the file name/);
});

test('an answer stays answered while bound content is unchanged [DESQ-006] [Test-type: Integration] [Case: unchanged] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.answer(decision.id);
  f.write('README.md', 'unbound files may change\n');
  const view = f.json(['decision', 'show', decision.id]).decision;
  assert.equal(view.state, 'answered');
  assert.deepEqual(view.changedPaths, []);
});

test('an unedited answered request keeps its request digest [DESQ-007] [Test-type: Integration] [Case: untouched] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.answer(decision.id);
  f.git('add', '.'); f.git('commit', '-qm', 'answer');
  const view = f.json(['decision', 'show', decision.id]).decision;
  assert.equal(view.requestChanged, false);
  assert.equal(view.state, 'answered');
});

test('a rebase that changes bound content makes the answer stale [DESQ-008] [Test-type: Integration] [Case: rebase-change] [Coverage: negative]', t => {
  const f = fixture(t);
  f.git('switch', '-qc', 'change');
  const decision = f.request();
  f.answer(decision.id);
  f.git('add', '.'); f.git('commit', '-qm', 'answer');
  f.git('switch', '-q', 'main');
  f.write(`${change}/tasks.md`, '- [ ] 1.1 Do it\n- [ ] 1.2 Do more\n'); f.git('commit', '-qam', 'main edits tasks');
  f.git('switch', '-q', 'change'); f.git('rebase', '-q', 'main');
  const view = f.json(['decision', 'show', decision.id]).decision;
  assert.equal(view.state, 'stale');
  assert.deepEqual(view.changedPaths, [`${change}/tasks.md`]);
});

test('an answer with a placeholder statement is refused [DESQ-009] [Test-type: Integration] [Case: placeholder-statement] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  assert.match(f.automa(['decision', 'answer', decision.id, '--option', 'approve', '--by', 'A', '--via', 'agent', '--reason', 'r', '--statement', '<REQUIRED>'], {expected: 2}).stderr, /--statement still holds a template placeholder/);
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'pending');
});

test('a refused answer can be corrected and recorded [DESQ-010] [Test-type: Integration] [Case: corrected] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.automa(['decision', 'answer', decision.id, '--option', 'merge', '--by', 'A', '--via', 'agent', '--reason', 'r'], {expected: 2});
  const result = f.json(['decision', 'answer', decision.id, '--option', 'request-changes', '--by', 'A', '--via', 'terminal', '--reason', 'Needs a smaller scope.']);
  assert.equal(result.decision.answer.option, 'request-changes');
  assert.equal(result.decision.state, 'answered');
});

test('a decisionPoints value that is not a mapping is refused [DESQ-011] [Test-type: Unit] [Case: not-mapping] [Coverage: negative]', () => {
  assert.throws(() => decisionSettings(['approve-proposal']), /decisionPoints must be a mapping/);
  assert.throws(() => decisionSettings({'approve-proposal': 'ask'}), /decisionPoints\.approve-proposal must be a mapping/);
});

test('a change directory without a proposal cannot be approved [DESQ-013] [Test-type: Integration] [Case: no-proposal] [Coverage: negative]', t => {
  const f = fixture(t);
  fs.rmSync(path.join(f.root, change, 'proposal.md'));
  assert.match(f.automa(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, /No proposal found for change demo/);
});

async function schemas() {
  const {deliveryFiles} = await import('../dist/delivery.js');
  const {allFiles} = await import('../dist/all.js');
  return {
    delivery: parse(deliveryFiles()['openspec/schemas/automa-delivery/schema.yaml']),
    combined: parse(allFiles()['openspec/schemas/automa-all/schema.yaml']),
  };
}
const requestGuidance = /decision request --point approve-proposal/;

test('artifact steps before approval carry no request guidance [DESQ-014] [Test-type: Integration] [Case: earlier-steps] [Coverage: negative]', async () => {
  const {delivery, combined} = await schemas();
  for (const artifact of [...delivery.artifacts, ...combined.artifacts].filter(artifact => artifact.id !== 'tasks')) {
    assert.doesNotMatch(artifact.instruction, requestGuidance, artifact.id);
  }
});

test('plan approval is asked after tasks in both schemas [DESQ-019] [Test-type: Integration] [Case: tasks-step] [Coverage: positive]', async () => {
  const {delivery, combined} = await schemas();
  for (const [name, schema] of Object.entries({delivery, combined})) {
    assert.match(schema.artifacts.find(artifact => artifact.id === 'tasks').instruction, requestGuidance, name);
    assert.match(schema.artifacts.find(artifact => artifact.id === 'tasks').instruction, /after tasks\.md, ask for approval of the plan once/, name);
  }
});

test('plan approval is no longer asked at the decision or apply step [DESQ-019] [Test-type: Integration] [Case: old-steps] [Coverage: negative]', async () => {
  const {delivery, combined} = await schemas();
  assert.doesNotMatch(combined.artifacts.find(artifact => artifact.id === 'decision').instruction, requestGuidance);
  assert.doesNotMatch(combined.apply.instruction, requestGuidance);
  assert.doesNotMatch(delivery.apply.instruction, requestGuidance);
});

const decisionText = (status, outcome, after = '') => `---\ntype: decision\nstatus: ${status}\noutcome: ${outcome}\n---\n# Decision\n${after}`;

test('recording approval as decision status keeps it answered [DESQ-020] [Test-type: Integration] [Case: status-line] [Coverage: positive]', t => {
  const f = fixture(t);
  f.write(`${change}/decision.md`, decisionText('proposed', 'delivery'));
  const decision = f.request();
  f.answer(decision.id);
  f.write(`${change}/decision.md`, decisionText('accepted', 'delivery'));
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'answered');
});

test('other edits to decision.md still make the approval stale [DESQ-020] [Test-type: Integration] [Case: other-edits] [Coverage: negative]', t => {
  const f = fixture(t);
  f.write(`${change}/decision.md`, decisionText('proposed', 'delivery'));
  const decision = f.request();
  f.answer(decision.id);
  f.write(`${change}/decision.md`, decisionText('proposed', 'no-change'));
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'stale');
  f.write(`${change}/decision.md`, decisionText('proposed', 'delivery', '\n---\nstatus: accepted\n'));
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'stale', 'a status line outside the frontmatter counts');
});

test('a pending request whose files changed is outdated [DESQ-021] [Test-type: Integration] [Case: outdated] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.write(`${change}/specs/demo/spec.md`, '# Spec\n\nNew requirement.\n');
  const view = f.json(['decision', 'show', decision.id]).decision;
  assert.deepEqual([view.state, view.changedPaths], ['outdated', [`${change}/specs/demo/spec.md`]]);
  assert.deepEqual(f.json(['decision', 'list']).decisions.map(d => d.state), ['outdated']);
  assert.deepEqual(f.json(['decision', 'list', '--pending']).decisions, []);
  assert.match(f.automa(['decision', 'show', decision.id]).stdout, /state: outdated[\s\S]*changed since request: openspec\/changes\/demo\/specs\/demo\/spec\.md/);
});

test('a pending request with unchanged files stays pending [DESQ-021] [Test-type: Integration] [Case: unchanged] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.write('README.md', 'unbound edit\n');
  assert.equal(f.json(['decision', 'show', decision.id]).decision.state, 'pending');
  assert.deepEqual(f.json(['decision', 'list', '--pending']).decisions.map(d => d.id), [decision.id]);
});

test('pending and outdated requests are withdrawn [DESQ-022] [Test-type: Integration] [Case: withdraw] [Coverage: positive]', t => {
  const f = fixture(t);
  const pending = f.request(), outdated = f.request();
  const withdrawn = f.json(['decision', 'withdraw', pending.id, '--reason', 'Asked too early.']).withdrawn;
  assert.deepEqual(withdrawn, {id: pending.id, path: pending.path, reason: 'Asked too early.'});
  assert.equal(fs.existsSync(path.join(f.root, pending.path)), false);
  f.write(`${change}/proposal.md`, '# Proposal\n\nRevised.\n');
  assert.match(f.automa(['decision', 'withdraw', outdated.id, '--reason', 'Plan revised.']).stdout, /Withdrew demo-approve-proposal-2: removed .*\. Reason: Plan revised\./);
  assert.deepEqual(f.json(['decision', 'list']).decisions, []);
});

test('an answered decision cannot be withdrawn [DESQ-022] [Test-type: Integration] [Case: answered] [Coverage: negative]', t => {
  const f = fixture(t);
  const decision = f.request();
  f.answer(decision.id);
  const before = f.read(decision.path);
  assert.match(f.automa(['decision', 'withdraw', decision.id, '--reason', 'Changed my mind.'], {expected: 2}).stderr, /is answered and cannot be withdrawn/);
  assert.match(f.automa(['decision', 'withdraw', decision.id], {expected: 2}).stderr, /requires --reason/);
  assert.equal(f.read(decision.path), before);
});

const acceptBody = {...body, title: 'Accept the result of "Demo"', question: 'Accept this result?',
  options: [{id: 'accept', effect: 'Archive and integrate.'}, {id: 'request-changes', effect: 'Revise.'}, {id: 'reject', effect: 'Stop.'}],
  recommendation: {option: 'accept', reason: 'Verified.'}};

// Approve the plan on main, implement on a branch so the approved files change,
// then answer acceptance of the result with the given option.
function implemented(t, option) {
  const f = fixture(t);
  f.write('.gitignore', 'request.yaml\naccept.yaml\n');
  const approval = f.request();
  f.answer(approval.id);
  f.git('add', '.'); f.git('commit', '-qm', 'approve');
  f.git('switch', '-qc', 'work');
  f.write(`${change}/tasks.md`, '- [x] 1.1 Do it\n\nNotes added during implementation.\n');
  f.git('add', '.'); f.git('commit', '-qm', 'implement');
  if (option) {
    f.write('accept.yaml', JSON.stringify(acceptBody));
    const request = f.json(['decision', 'request', '--point', 'accept-change', '--subject', 'demo', '--from', 'accept.yaml']).decision;
    f.json(['decision', 'answer', request.id, '--option', option, '--by', 'Judge', '--via', 'agent', '--reason', 'Checked.']);
  }
  return {f, approval};
}

// Archives the change as OpenSpec does: the folder moves and the active one is gone.
const archive = (f, date) => { fs.mkdirSync(path.join(f.root, 'openspec/changes/archive'), {recursive: true}); fs.renameSync(path.join(f.root, change), path.join(f.root, `openspec/changes/archive/${date}-demo`)); };
const stateOf = (f, id) => f.json(['decision', 'show', id]).decision.state;

test('an accepted result covers its changed plan approval [DESQ-023] [Test-type: Integration] [Case: covered] [Coverage: positive]', t => {
  const {f, approval} = implemented(t, 'accept');
  archive(f, '2026-12-22');
  const view = f.json(['decision', 'show', approval.id]).decision;
  assert.equal(view.state, 'answered');
  assert.ok(view.changedPaths.length);
  assert.deepEqual(f.json(['decision', 'list']).decisions.map(d => [d.point, d.state]), [['accept-change', 'answered'], ['approve-proposal', 'answered']]);
});

test('a changed approval without an accepted result stays stale [DESQ-023] [Test-type: Integration] [Case: not-covered] [Coverage: negative]', t => {
  for (const option of [undefined, 'request-changes']) {
    const {f, approval} = implemented(t, option);
    assert.equal(f.json(['decision', 'show', approval.id]).decision.state, 'stale', String(option));
  }
});

test('an approval of a changed plan is stale until the accepted change is archived [DESQ-031] [Test-type: Integration] [Case: before-archive] [Coverage: negative]', t => {
  const {f, approval} = implemented(t, 'accept');
  assert.equal(stateOf(f, approval.id), 'stale');
  archive(f, '2026-12-22');
  assert.equal(stateOf(f, approval.id), 'answered');
  // An ignored file can keep the change's old folder in place.
  f.write(`${change}/specs/.DS_Store`, 'x');
  assert.equal(stateOf(f, approval.id), 'answered');
});

test('the acceptance of an earlier change does not cover a new change with its name [DESQ-031] [Test-type: Integration] [Case: reused-name] [Coverage: negative]', t => {
  const {f, approval} = implemented(t, 'accept');
  archive(f, '2026-12-22');
  f.write(`${change}/proposal.md`, '# Another change\n');
  const second = f.request();
  f.answer(second.id);
  assert.equal(stateOf(f, second.id), 'answered');
  f.write(`${change}/proposal.md`, '# Another change, edited\n');
  assert.equal(stateOf(f, second.id), 'stale');
  archive(f, '2026-12-23');
  assert.equal(stateOf(f, second.id), 'stale');
  assert.equal(stateOf(f, approval.id), 'answered');
});

test('a file added to the plan makes the approval stale and names the file [DESQ-030] [Test-type: Integration] [Case: added-file] [Coverage: positive]', t => {
  for (const file of [`${change}/specs/tax/spec.md`, `${change}/specs/notes.md`, `${change}/design.md`]) {
    const f = fixture(t);
    const approval = f.request();
    f.answer(approval.id);
    f.write(file, '# Added\n');
    const view = f.json(['decision', 'show', approval.id]).decision;
    assert.equal(view.state, 'stale', file);
    assert.deepEqual(view.changedPaths, [file]);
    assert.equal(f.json(['decision', 'list']).decisions[0].state, 'stale', file);
    fs.rmSync(path.join(f.root, file));
    assert.equal(stateOf(f, approval.id), 'answered', file);
  }
});

test('a file added before the answer makes the request outdated [DESQ-030] [Test-type: Integration] [Case: added-before-answer] [Coverage: negative]', t => {
  const f = fixture(t);
  const pending = f.request();
  f.write(`${change}/design.md`, '# Added\n');
  const view = f.json(['decision', 'show', pending.id]).decision;
  assert.equal(view.state, 'outdated');
  assert.deepEqual(view.changedPaths, [`${change}/design.md`]);
  assert.match(f.automa(['decision', 'answer', pending.id, '--option', 'approve', '--by', 'A', '--via', 'agent', '--reason', 'r'], {expected: 2}).stderr, /design\.md/);
});

test('a file that is not part of the plan changes nothing [DESQ-030] [Test-type: Integration] [Case: stray-file] [Coverage: boundary]', t => {
  const f = fixture(t);
  f.write(`${change}/specs/.DS_Store`, 'x');
  const approval = f.request();
  assert.ok(!Object.keys(approval.subject.paths).some(file => file.endsWith('.DS_Store')));
  f.answer(approval.id);
  f.write(`${change}/specs/demo/.spec.md.swp`, 'x'); f.write(`${change}/verification.md`, '# Results\n');
  assert.equal(stateOf(f, approval.id), 'answered');
});

test('a link added under specs does not stop decisions from being listed [DESQ-030] [Test-type: Integration] [Case: link] [Coverage: boundary]', t => {
  const f = fixture(t);
  const approval = f.request();
  f.answer(approval.id);
  const link = name => fs.symlinkSync('nowhere', path.join(f.root, change, 'specs/demo', name));
  try { link('.lock'); } catch { return t.skip('this machine cannot create symbolic links'); }
  assert.equal(stateOf(f, approval.id), 'answered');
  link('other.md');
  const [view] = f.json(['decision', 'list']).decisions;
  assert.equal(view.state, 'stale');
  assert.deepEqual(view.changedPaths, [`${change}/specs/demo/other.md`]);
  fs.unlinkSync(path.join(f.root, change, 'specs/demo/other.md'));
  fs.mkdirSync(path.join(f.root, 'elsewhere')); f.write('elsewhere/spec.md', '# Tax\n');
  fs.symlinkSync(path.join(f.root, 'elsewhere'), path.join(f.root, change, 'specs/tax'), 'dir');
  assert.deepEqual(f.json(['decision', 'show', approval.id]).decision.changedPaths, [`${change}/specs/tax`]);
});

test('every form of task can be ticked without making the approval stale [DESQ-008] [Test-type: Integration] [Case: task-forms] [Coverage: positive]', t => {
  const f = fixture(t);
  const forms = ['- [ ] a', '* [ ] b', '+ [ ] c', '1. [ ] d', '2) [ ] e', '  - [ ] f', '- [] g', '- [  ] h'];
  f.write(`${change}/tasks.md`, forms.join('\n') + '\n');
  const approval = f.request();
  f.answer(approval.id);
  for (const mark of ['x', 'X', '~']) {
    f.write(`${change}/tasks.md`, forms.map(line => line.replace(/\[\s*\]/, `[${mark}]`)).join('\n') + '\n');
    assert.equal(stateOf(f, approval.id), 'answered', mark);
  }
  f.write(`${change}/tasks.md`, forms.join('\n').replace(' d', ' another task') + '\n');
  assert.equal(stateOf(f, approval.id), 'stale');
});

test('the digest of ordinary task files is the one earlier versions wrote [DESQ-008] [Test-type: Unit] [Case: same-digest] [Coverage: boundary]', () => {
  const text = '# Tasks\n\n- [ ] 1.1 A\n- [x] 1.2 B\n  * [X] C\n\nSee [x](y) and [ ].\n';
  assert.equal(normalizeBookkeeping('tasks.md', text), '# Tasks\n\n- [ ] 1.1 A\n- [ ] 1.2 B\n  * [ ] C\n\nSee [x](y) and [ ].\n');
});

test('a withdrawn number is not used again [DESQ-033] [Test-type: Integration] [Case: gap] [Coverage: positive]', t => {
  const f = fixture(t);
  f.request(); const second = f.request(); f.request();
  f.automa(['decision', 'withdraw', second.id, '--reason', 'Not needed.']);
  assert.equal(f.request().id, 'demo-approve-proposal-4');
  assert.equal(f.request().id, 'demo-approve-proposal-5');
});

const sentences = {version: 1, id: 'demo-approve-proposal', point: 'approve-proposal', state: 'pending', changedPaths: [], requestChanged: false,
  ...body, evidence: ['The proposal covers every criterion.', 'Tests pass.'], risks: ['The format becomes a contract.', 'Docs may lag.'],
  recommendation: {option: 'approve', reason: 'The plan is complete.'}};

test('a summary prints evidence and risks one per line [DESQ-024] [Test-type: Unit] [Case: readable] [Coverage: positive]', () => {
  const lines = decisionSummary(sentences).split('\n');
  for (const item of [...sentences.evidence, ...sentences.risks]) assert.ok(lines.includes(`    - ${item}`), item);
  assert.ok(lines.includes('  recommendation: approve. The plan is complete.'));
});

test('a summary joins no sentences and adds no "because" [DESQ-024] [Test-type: Unit] [Case: no-joins] [Coverage: negative]', () => {
  const summary = decisionSummary(sentences);
  assert.doesNotMatch(summary, /because/);
  assert.doesNotMatch(summary, /\.; /);
});

const applyCheck = /decision list --json[\s\S]*latest approve-proposal decision[\s\S]*state answered and the option approve[\s\S]*do not implement anything, not even the parts that did not change[\s\S]*openspec instructions tasks --change[\s\S]*stop until the judge answers/;
const timing = /Plan approval is asked once, after tasks\.md/;

test('the apply instruction checks plan approval before implementation [DESQ-025] [Test-type: Unit] [Case: apply-check] [Coverage: positive]', async () => {
  const {delivery, combined} = await schemas();
  for (const [name, schema] of Object.entries({delivery, combined})) {
    assert.match(schema.apply.instruction, applyCheck, name);
    // An agent trial missed the check when it came after the general guidance.
    assert.match(schema.apply.instruction, /^First, before you implement or resume/, name);
  }
});

test('the check sits only in the apply instruction and holds no request steps [DESQ-025] [Test-type: Unit] [Case: apply-only] [Coverage: negative]', async () => {
  const {delivery, combined} = await schemas();
  for (const [name, schema] of Object.entries({delivery, combined})) {
    for (const artifact of schema.artifacts) assert.doesNotMatch(artifact.instruction, applyCheck, `${name} ${artifact.id}`);
    assert.doesNotMatch(schema.apply.instruction, requestGuidance, name);
  }
});

// Texts that would have an agent write in a file the approval binds.
const notesInPlan = /task notes?\b|result notes|record execution outcomes|existing change artifact|approval source|record actual human agreement/i;
// A sentence that has the agent write a note or a result in a planning file.
const writesInPlan = text => text.split(/(?<=[.;:!?])\s+/).filter(sentence => /\b(note|notes|record|write|keep|add)\b/i.test(sentence) && /\b(result|results|outcome|outcomes|observations?|notes?)\b/i.test(sentence) && /\b(tasks|proposal|design|decision)\.md\b/.test(sentence) && !/verification\.md[^.]*, not in tasks\.md/.test(sentence));
const guidanceTexts = () => ['base', 'delivery', 'all'].flatMap(folder => fs.readdirSync(`schemas/${folder}`, {recursive: true}).filter(name => name.endsWith('.md')).map(name => `schemas/${folder}/${name.replaceAll('\\', '/')}`));

test('the apply guidance names a file for notes and when to ask again [DESQ-032] [Test-type: Unit] [Case: place-for-notes] [Coverage: positive]', async () => {
  const {delivery, combined} = await schemas();
  for (const [name, schema] of Object.entries({delivery, combined})) {
    assert.match(schema.apply.instruction, /only tick tasks[\s\S]*verification\.md in the change's folder[\s\S]*ask for approval of the plan again/, name);
  }
  assert.match(delivery.artifacts.find(artifact => artifact.id === 'tasks').instruction, /verification\.md/);
  assert.match(fs.readFileSync('schemas/base/instructions/planning.md', 'utf8'), /Record the disposition once in verification\.md/);
  assert.match(fs.readFileSync('schemas/delivery/templates/tasks.md', 'utf8'), /results in verification\.md/);
});

test('no guidance asks for notes, results or the approval in a planning file [DESQ-032] [Test-type: Unit] [Case: no-notes-in-plan] [Coverage: negative]', () => {
  const texts = guidanceTexts();
  assert.ok(texts.length > 30);
  for (const file of texts) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), notesInPlan, file);
    assert.deepEqual(writesInPlan(fs.readFileSync(file, 'utf8')), [], file);
  }
  assert.equal(writesInPlan('Run it. Note the test result under each task in tasks.md.').length, 1);
});

test('the proposal step says approval comes after tasks [DESQ-026] [Test-type: Unit] [Case: proposal-timing] [Coverage: positive]', async () => {
  const {delivery, combined} = await schemas();
  for (const [name, schema] of Object.entries({delivery, combined})) assert.match(schema.artifacts.find(artifact => artifact.id === 'proposal').instruction, timing, name);
});

test('only the proposal step carries the approval timing [DESQ-026] [Test-type: Unit] [Case: proposal-only] [Coverage: negative]', async () => {
  const {delivery, combined} = await schemas();
  for (const [name, schema] of Object.entries({delivery, combined})) {
    for (const artifact of schema.artifacts.filter(artifact => artifact.id !== 'proposal')) assert.doesNotMatch(artifact.instruction, timing, `${name} ${artifact.id}`);
    assert.doesNotMatch(schema.apply.instruction, timing, name);
  }
});

test('a plan approval request with other options is refused [DESQ-027] [Test-type: Integration] [Case: other-options] [Coverage: negative]', t => {
  const f = fixture(t);
  const refused = options => {
    f.write('request.yaml', JSON.stringify({...body, options, recommendation: {option: options[0].id, reason: 'x'}}));
    assert.match(f.automa(['decision', 'request', '--point', 'approve-proposal', '--subject', 'demo', '--from', 'request.yaml'], {expected: 2}).stderr, /approve-proposal options must be exactly approve, request-changes, reject/);
    assert.equal(fs.existsSync(path.join(f.root, '.automa/decisions')), false);
  };
  refused([{id: 'go-ahead', effect: 'Start.'}, {id: 'stop', effect: 'Stop.'}]);
  refused([{id: 'approve', effect: 'Start.'}, {id: 'revise', effect: 'Revise.'}]);
  refused([{id: 'approve', effect: 'Start.'}, {id: 'reject', effect: 'Stop.'}]);
  // Three options with one other name: the count alone must not pass.
  refused([{id: 'approve', effect: 'Start.'}, {id: 'revise', effect: 'Revise.'}, {id: 'reject', effect: 'Stop.'}]);
  refused([{id: 'go-ahead', effect: 'Start.'}, {id: 'request-changes', effect: 'Revise.'}, {id: 'reject', effect: 'Stop.'}]);
  refused([{id: 'approve', effect: 'Start.'}, {id: 'request-changes', effect: 'Revise.'}, {id: 'reject', effect: 'Stop.'}, {id: 'later', effect: 'Wait.'}]);
});

test('a request written before the options were fixed still loads and can be answered [DESQ-029] [Test-type: Integration] [Case: earlier-options] [Coverage: positive]', t => {
  const f = fixture(t);
  const decision = f.request();
  // Rewrite the stored options to the earlier habit, as files from before this rule have them.
  const stored = parse(f.read(decision.path));
  stored.options = [{id: 'approve', effect: 'Implementation may start.'}, {id: 'revise', effect: 'The agent revises the proposal.'}];
  f.write(decision.path, stringify(stored));
  assert.deepEqual(f.json(['decision', 'list']).decisions.map(item => [item.id, item.state]), [[decision.id, 'pending']]);
  const answered = f.json(['decision', 'answer', decision.id, '--option', 'revise', '--by', 'A', '--via', 'terminal', '--reason', 'Needs a smaller scope.']);
  assert.equal(answered.decision.answer.option, 'revise');
});

test('installed guidance names the plan approval options [DESQ-028] [Test-type: Integration] [Case: installed-options] [Coverage: positive]', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-decision-options-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'openspec/specs'), {recursive: true});
  fs.mkdirSync(path.join(root, 'openspec/changes'), {recursive: true});
  fs.writeFileSync(path.join(root, 'openspec/config.yaml'), 'schema: spec-driven\n');
  assert.equal(spawnSync('git', ['init', '-q'], {cwd: root}).status, 0);
  const installed = spawnSync(process.execPath, [cli, 'init'], {cwd: root, encoding: 'utf8', timeout: 30000});
  assert.equal(installed.status, 0, installed.stderr);
  for (const name of ['automa-delivery', 'automa-all']) {
    const tasks = parse(fs.readFileSync(path.join(root, `openspec/schemas/${name}/schema.yaml`), 'utf8')).artifacts.find(artifact => artifact.id === 'tasks').instruction;
    assert.match(tasks, /options must be exactly approve, request-changes and reject/, name);
  }
});
