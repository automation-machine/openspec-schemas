import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {parse} from 'yaml';
import {check, init, update, lifecycle} from '../dist/core.js';
import {deliveryFiles} from '../dist/delivery.js';
import {discoveryFiles} from '../dist/discovery.js';
import {allFiles} from '../dist/all.js';

const source = relative => fs.readFileSync(new URL(`../schemas/${relative}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const guidance = source('base/instructions/decision-capture.md');

// The phrases an agent needs, grouped by scenario, so a missing phrase names its rule.
const phrases = {
  test: ['shapes architecture, design, security, data, dependencies, interfaces or contracts', 'hard to reverse', 'Choices that can be undone cheaply with little effect', 'process steps are not recorded'],
  sources: ['status accepted only when the user stated, chose or confirmed it, quoting their words', 'status proposed for a choice you made', 'status inferred for a decision you derived from the existing system, naming the evidence'],
  conversation: ['review the conversation since the last record'],
  handoff: ['list each decision record you wrote or updated with its status and path', 'ask the user to accept the proposed and inferred ones'],
  answered: ['in answer to your question', 'not only into the change\'s design or tasks', 'a choice the user makes when you ask about a gap in the plan, which you record before you continue', 'After the plan is approved, do not edit the plan for it: the record names its change instead'],
  quirk: ['record it as a learning note and fill in where it was found', 'tell the user what you found and suggest setting learnings.enabled: true', 'If the product relies on the workaround, it is also a decision'],
};
const flat = text => text.replace(/\s+/g, ' ');
const missing = (text, ...groups) => groups.flatMap(group => phrases[group]).filter(phrase => !flat(text).includes(phrase));
const without = phrase => guidance.replace(phrase, '');

function schemas() {
  return {
    delivery: parse(deliveryFiles()['openspec/schemas/automa-delivery/schema.yaml']),
    discovery: parse(discoveryFiles()['openspec/schemas/automa-discovery/schema.yaml']),
    combined: parse(allFiles()['openspec/schemas/automa-all/schema.yaml']),
  };
}

function project(t, config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-decision-capture-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  for (const dir of ['openspec/specs', 'openspec/changes']) fs.mkdirSync(path.join(root, dir), {recursive: true});
  fs.writeFileSync(path.join(root, 'openspec/config.yaml'), 'schema: spec-driven\n');
  if (config !== undefined) { fs.mkdirSync(path.join(root, '.automa'), {recursive: true}); fs.writeFileSync(path.join(root, '.automa/config.yaml'), config); }
  return root;
}
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');

test('every step and the closure reference carry the decision guidance [DCAP-001] [Test-type: Unit] [Case: every-step] [Coverage: positive]', t => {
  for (const [name, schema] of Object.entries(schemas())) {
    for (const artifact of schema.artifacts) assert.deepEqual(missing(artifact.instruction, 'test', 'sources', 'conversation', 'handoff'), [], `${name} ${artifact.id}`);
    assert.deepEqual(missing(schema.apply.instruction, 'test', 'sources', 'conversation', 'handoff'), [], `${name} apply`);
  }
  const root = project(t);
  init(root, false, false);
  assert.deepEqual(missing(read(root, '.automa/closure.md'), 'test', 'sources', 'conversation', 'handoff'), []);
});

test('guidance without the exclusion or the conversation review is reported [DCAP-001] [Test-type: Unit] [Case: every-step-missing] [Coverage: negative]', () => {
  assert.deepEqual(missing(without('Choices that can be undone cheaply with little effect'), 'test'), ['Choices that can be undone cheaply with little effect']);
  assert.deepEqual(missing(without('review the conversation since the last record'), 'conversation'), ['review the conversation since the last record']);
});

test('an answer to the agent\'s question is recorded as accepted and design links to records [DCAP-002] [Test-type: Unit] [Case: answered] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'answered'), []);
  assert.match(flat(source('delivery/instructions/design.md')), /In Durable Decisions, link each product decision of this change to its decision record/);
  assert.match(flat(schemas().delivery.artifacts.find(artifact => artifact.id === 'design').instruction), /link each product decision of this change to its decision record/);
});

test('guidance that leaves out answered questions is reported [DCAP-002] [Test-type: Unit] [Case: answered-missing] [Coverage: negative]', () => {
  assert.deepEqual(missing(without('in answer to your question'), 'answered'), ['in answer to your question']);
});

const templateRules = ['proposed for a choice an agent made', 'accepted when the user stated, chose or confirmed it', 'inferred when derived from the existing system', 'An inferred record names its evidence and becomes accepted when the user confirms it'];
const templateMissing = text => templateRules.filter(rule => !text.includes(rule));

test('the installed decision template explains inferred records [DCAP-003] [Test-type: Unit] [Case: inferred] [Coverage: positive]', t => {
  const root = project(t);
  init(root, false, false);
  assert.deepEqual(templateMissing(read(root, '.automa/templates/decision.md')), []);
});

test('a template without the inferred rule is reported [DCAP-003] [Test-type: Unit] [Case: inferred-missing] [Coverage: negative]', () => {
  const template = source('base/templates/decision.md').replace('An inferred record names its evidence and becomes accepted when the user confirms it.', '');
  assert.deepEqual(templateMissing(template), ['An inferred record names its evidence and becomes accepted when the user confirms it']);
});

test('the guidance records quirks and offers learnings when they are off [DCAP-004] [Test-type: Unit] [Case: quirk] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'quirk'), []);
});

test('guidance without the learnings offer is reported [DCAP-004] [Test-type: Unit] [Case: quirk-missing] [Coverage: negative]', () => {
  assert.deepEqual(missing(without('tell the user what you found and suggest setting learnings.enabled: true'), 'quirk'), ['tell the user what you found and suggest setting learnings.enabled: true']);
});

test('a new project has learnings on and no learning collection [LEARN-001] [Test-type: Integration] [Case: new-project] [Coverage: positive]', t => {
  const root = project(t);
  init(root, false, false);
  assert.equal(parse(read(root, '.automa/config.yaml')).learnings.enabled, true);
  assert.equal(fs.existsSync(path.join(root, 'docs/learnings')), false);
});

test('init keeps a project\'s own choice of learnings off [LEARN-001] [Test-type: Integration] [Case: existing-choice] [Coverage: negative]', t => {
  const root = project(t, '# Mine\nlearnings:\n  enabled: false\n');
  init(root, false, false);
  assert.equal(read(root, '.automa/config.yaml'), '# Mine\nlearnings:\n  enabled: false\n');
});

// Sets only learnings.enabled; other settings such as readiness.enabled stay.
function setLearnings(text, value) {
  const changed = text.replace(/(learnings:\r?\n\s+enabled: )(true|false)/, `$1${value}`);
  assert.notEqual(changed, text, 'the learnings setting was found and changed');
  return changed;
}

// An installation made by a release before learnings were on by default.
function olderInstallation(t) {
  const root = project(t);
  init(root, false, false);
  const manifestFile = path.join(root, '.automa/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  delete manifest.migrations; manifest.version = '0.8.1';
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
  const settings = path.join(root, '.automa/config.yaml');
  fs.writeFileSync(settings, '# Keep this comment\n' + setLearnings(fs.readFileSync(settings, 'utf8'), false));
  return root;
}

test('update turns learnings on once in an older installation and says so [LEARN-002] [Test-type: Integration] [Case: once] [Coverage: positive]', t => {
  const root = olderInstallation(t);
  const before = read(root, '.automa/config.yaml');
  const result = lifecycle(root, 'update');
  const settings = read(root, '.automa/config.yaml');
  assert.equal(settings, setLearnings(before, true), 'only the learnings value changes');
  assert.equal(parse(settings).learnings.enabled, true);
  assert.match(settings, /^# Keep this comment\n/);
  assert.match(result.notices.join(' '), /update set learnings\.enabled to true/);
  assert.deepEqual(JSON.parse(read(root, '.automa/manifest.json')).migrations, ['learnings-on']);
});

test('a later choice of learnings off stays through update [LEARN-002] [Test-type: Integration] [Case: later-choice] [Coverage: negative]', t => {
  const root = olderInstallation(t);
  update(root);
  const settings = path.join(root, '.automa/config.yaml');
  fs.writeFileSync(settings, setLearnings(fs.readFileSync(settings, 'utf8'), false));
  const before = read(root, '.automa/config.yaml');
  const result = lifecycle(root, 'update');
  assert.equal(read(root, '.automa/config.yaml'), before);
  assert.deepEqual(result.notices, []);
});

const traceRules = ['source: null', 'name the change, plan item or milestone where it was found', 'name the file, command and date', 'not a link to its folder'];
const traceMissing = text => traceRules.filter(rule => !text.includes(rule));

test('the installed learning template asks where a lesson was found [LEARN-003] [Test-type: Unit] [Case: trace] [Coverage: positive]', t => {
  const root = project(t);
  init(root, false, false);
  assert.deepEqual(traceMissing(read(root, '.automa/templates/learning.md')), []);
});

test('a template without the chance-finding form is reported [LEARN-003] [Test-type: Unit] [Case: trace-missing] [Coverage: negative]', () => {
  const template = source('base/templates/learning.md').replace('name the file, command and date', '');
  assert.deepEqual(traceMissing(template), ['name the file, command and date']);
  const linked = source('base/templates/learning.md').replace('name the change, plan item or milestone where it was found, not a link to its folder', 'link the change, plan item or milestone where it was found');
  assert.deepEqual(traceMissing(linked), ['name the change, plan item or milestone where it was found', 'not a link to its folder']);
});

const learningGuidance = source('base/instructions/learnings.md');
const learningRules = {
  index: ["read only the collection's index first, in a separate tool call from note contents", 'Do not batch the index with notes, glob-read the collection'],
  authority: ['retired notes do not guide work', 'Even verified lessons never override current project authorities'],
};
const learningMissing = (text, group) => learningRules[group].filter(rule => !flat(text).includes(rule));

test('the guidance reads a lesson index before selected notes [LEARN-004] [Test-type: Unit] [Case: index-first] [Coverage: positive]', () => {
  assert.deepEqual(learningMissing(learningGuidance, 'index'), []);
  assert.match(flat(learningGuidance), /Read learnings\.enabled \(default true\)/);
});

test('guidance that batches the collection is reported [LEARN-004] [Test-type: Unit] [Case: index-first-missing] [Coverage: negative]', () => {
  assert.deepEqual(learningMissing(learningGuidance.replace('Do not batch the index with notes, glob-read the collection', ''), 'index'), ['Do not batch the index with notes, glob-read the collection']);
});

test('the guidance keeps current authority above lessons [LEARN-005] [Test-type: Unit] [Case: authority] [Coverage: positive]', () => {
  assert.deepEqual(learningMissing(learningGuidance, 'authority'), []);
});

test('guidance that lets lessons override authority is reported [LEARN-005] [Test-type: Unit] [Case: authority-missing] [Coverage: negative]', () => {
  assert.deepEqual(learningMissing(learningGuidance.replace('Even verified lessons never override current project authorities', ''), 'authority'), ['Even verified lessons never override current project authorities']);
});

const frontmatterFields = text => {
  const block = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  return block ? Object.keys(parse(block[1])) : [];
};
// Requests to write a field. "Test-type" and the advice on reading a project's own front matter are not requests.
const fieldRequests = text => flat(text).match(/(?<![\w-])type: [a-z]+|, category and\b|(?<![\w-])category: [a-z]+/g) ?? [];

test('new decisions carry only the fields in use [DCAP-005] [Test-type: Integration] [Case: installed-fields] [Coverage: positive]', t => {
  const root = project(t);
  init(root, false, false);
  assert.deepEqual(frontmatterFields(read(root, '.automa/templates/decision.md')), ['status']);
  assert.deepEqual(frontmatterFields(read(root, 'openspec/schemas/automa-discovery/templates/decision.md')), ['status']);
  assert.deepEqual(frontmatterFields(read(root, 'openspec/schemas/automa-all/templates/decision.md')), ['status', 'outcome']);
  for (const name of ['delivery', 'discovery', 'all']) {
    const schema = parse(read(root, `openspec/schemas/automa-${name}/schema.yaml`));
    for (const step of [...schema.artifacts, {id: 'apply', ...schema.apply}]) assert.deepEqual(fieldRequests(step.instruction), [], `${name} ${step.id}`);
  }
});

test('a request for type or category is reported [DCAP-005] [Test-type: Integration] [Case: requested-fields] [Coverage: negative]', () => {
  assert.deepEqual(fieldRequests('Write records with type: decision, category and proposed status.'), ['type: decision', ', category and']);
  assert.deepEqual(fieldRequests('Declare Test-type: Unit. Use title, status, scope, type and links.'), []);
  assert.deepEqual(frontmatterFields('---\ntype: decision\nstatus: proposed\n---\n# Title\n'), ['type', 'status']);
});

function combined(t, fields) {
  const root = project(t);
  init(root, false, false);
  const folder = path.join(root, 'openspec/changes/choose-format');
  fs.mkdirSync(folder, {recursive: true});
  fs.writeFileSync(path.join(folder, '.openspec.yaml'), 'schema: automa-all\nskip_specs: true\n');
  fs.writeFileSync(path.join(folder, 'decision.md'), `---\n${fields.join('\n')}\n---\n# Decision\n`);
  return check(root, 'choose-format').map(f => f.code);
}

test('a Combined decision is valid with and without a type [DCAP-006] [Test-type: Integration] [Case: optional-type] [Coverage: positive]', t => {
  for (const fields of [['status: proposed', 'outcome: no-change'], ['type: decision', 'status: proposed', 'outcome: no-change']]) {
    const codes = combined(t, fields);
    assert.ok(!codes.includes('all-decision-required') && codes.includes('discovery-review-required'), `${fields}: ${codes}`);
  }
});

test('a Combined decision needs a valid status and outcome [DCAP-006] [Test-type: Integration] [Case: invalid-fields] [Coverage: negative]', t => {
  for (const fields of [['status: proposed'], ['outcome: no-change'], ['status: done', 'outcome: no-change'], ['status: proposed', 'outcome: maybe']]) {
    assert.ok(combined(t, fields).includes('all-decision-required'), `${fields}`);
  }
});

test('the installed learning template has only the fields in use [LEARN-006] [Test-type: Integration] [Case: note-fields] [Coverage: positive]', t => {
  const root = project(t);
  init(root, false, false);
  assert.deepEqual(frontmatterFields(read(root, '.automa/templates/learning.md')), ['status', 'scope', 'lastVerified', 'source']);
});

test('init and update leave an existing note with a type as written [LEARN-006] [Test-type: Integration] [Case: existing-note] [Coverage: negative]', t => {
  const root = project(t), note = '---\ntype: learning\nstatus: verified\nscope: [export]\n---\n# Check bytes\n';
  fs.mkdirSync(path.join(root, 'docs/learnings'), {recursive: true});
  fs.writeFileSync(path.join(root, 'docs/learnings/check-bytes.md'), note);
  init(root, false, false);
  update(root, false);
  assert.equal(read(root, 'docs/learnings/check-bytes.md'), note);
});
