import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {parse} from 'yaml';
import {init, update, uninstall} from '../dist/core.js';

const guidance = fs.readFileSync(new URL('../schemas/base/instructions/product-context.md', import.meta.url), 'utf8');

// The phrases each acceptance criterion needs in the installed guidance.
const required = {
  places: ['`vision.md`', '`goals/<slug>.md` under docsRoot', 'Before proposing or scoping work, read them when they exist', 'Both are optional'],
  content: ['what the product is, whom it serves, the problem it solves, what is in and out of scope, and constraints on direction', 'who wants it, why, and what success looks like', 'short slug, with no number and no status', 'agreed direction only'],
  unlinked: ['Specs and goals are not linked', 'do not add goal links to a spec or lists of specs to a goal', 'may name the goal a change serves in plain text'],
  goal: ['A goal is an overall goal for the product, project or repository', 'Features, plan items and process steps are not goals; they serve goals'],
  owner: ['ask the owner what the product should ultimately do and whom it serves', 'propose sharper wording', 'Do not derive a vision or goals from the README, plans, decisions or code', 'a suggestion the owner has not confirmed', 'Only the owner\'s confirmation removes the note; never remove it yourself'],
  shift: ['change rarely', 'point out the possible shift, propose a concrete change to the vision or goals, and ask whether the owner wants it', 'Leave them unchanged until the owner answers', 'do not record the shift'],
  conflict: ['say so and follow the judge\'s answer', 'Do not refuse the work', 'do not record the conflict or the choice'],
};
const missing = (text, key) => required[key].filter(phrase => !text.includes(phrase));
// Guidance with one phrase taken out, as a change that drops the rule would leave it.
const without = phrase => guidance.replace(phrase, '');

test('the guidance names the vision and goal places and the reading step [PCTX-001] [Test-type: Unit] [Case: places] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'places'), []);
});

test('guidance without the reading step is reported [PCTX-001] [Test-type: Unit] [Case: places-missing] [Coverage: negative]', () => {
  const phrase = 'Before proposing or scoping work, read them when they exist';
  assert.deepEqual(missing(without(phrase), 'places'), [phrase]);
});

test('the guidance gives the vision and goal sections and slug names [PCTX-003] [Test-type: Unit] [Case: content] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'content'), []);
});

test('guidance that allows numbered goals is reported [PCTX-003] [Test-type: Unit] [Case: content-missing] [Coverage: negative]', () => {
  const phrase = 'short slug, with no number and no status';
  assert.deepEqual(missing(without(phrase), 'content'), [phrase]);
});

test('the guidance keeps specs and goals unlinked [PCTX-004] [Test-type: Unit] [Case: unlinked] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'unlinked'), []);
  assert.doesNotMatch(guidance, /link (each|every) (spec|goal) to/i);
});

test('guidance without the no-link rule is reported [PCTX-004] [Test-type: Unit] [Case: unlinked-missing] [Coverage: negative]', () => {
  const phrase = 'do not add goal links to a spec or lists of specs to a goal';
  assert.deepEqual(missing(without(phrase), 'unlinked'), [phrase]);
});

test('the guidance says a goal is an overall goal and plan items serve it [PCTX-007] [Test-type: Unit] [Case: goal-level] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'goal'), []);
});

test('guidance that lets plan items be goals is reported [PCTX-007] [Test-type: Unit] [Case: goal-level-missing] [Coverage: negative]', () => {
  const phrase = 'Features, plan items and process steps are not goals; they serve goals';
  assert.deepEqual(missing(without(phrase), 'goal'), [phrase]);
});

test('the guidance has the agent ask the owner instead of deriving the vision [PCTX-008] [Test-type: Unit] [Case: ask-owner] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'owner'), []);
  assert.doesNotMatch(guidance, /draft (a|the) vision[^.]* from (the|existing)/i);
});

test('guidance that lets the agent derive the vision is reported [PCTX-008] [Test-type: Unit] [Case: ask-owner-missing] [Coverage: negative]', () => {
  const phrase = 'Do not derive a vision or goals from the README, plans, decisions or code';
  assert.deepEqual(missing(without(phrase), 'owner'), [phrase]);
});

test('the guidance has the agent point out a shift, propose and ask [PCTX-009] [Test-type: Unit] [Case: shift] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'shift'), []);
});

test('guidance that changes the vision without an answer is reported [PCTX-009] [Test-type: Unit] [Case: shift-missing] [Coverage: negative]', () => {
  const phrase = 'Leave them unchanged until the owner answers';
  assert.deepEqual(missing(without(phrase), 'shift'), [phrase]);
});

test('the guidance leaves a conflict with the vision to the judge [PCTX-006] [Test-type: Unit] [Case: conflict] [Coverage: positive]', () => {
  assert.deepEqual(missing(guidance, 'conflict'), []);
});

test('guidance that records the conflict is reported [PCTX-006] [Test-type: Unit] [Case: conflict-missing] [Coverage: negative]', () => {
  const phrase = 'do not record the conflict or the choice';
  assert.deepEqual(missing(without(phrase), 'conflict'), [phrase]);
});

function project(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cliewen-vision-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  for (const dir of ['openspec/specs', 'openspec/changes']) fs.mkdirSync(path.join(root, dir), {recursive: true});
  fs.writeFileSync(path.join(root, 'openspec/config.yaml'), 'schema: spec-driven\n');
  return root;
}

test('installation creates no vision, no goals and no artifact for them [PCTX-002] [Test-type: Integration] [Case: none-created] [Coverage: positive]', t => {
  const root = project(t);
  init(root, false, false);
  assert.equal(fs.existsSync(path.join(root, 'docs/vision.md')), false);
  assert.equal(fs.existsSync(path.join(root, 'docs/goals')), false);
  for (const workflow of ['delivery', 'discovery', 'all']) {
    const schema = parse(fs.readFileSync(path.join(root, `openspec/schemas/cliewen-${workflow}/schema.yaml`), 'utf8'));
    assert.ok(!schema.artifacts.some(artifact => /vision|goal/.test(artifact.id)), workflow);
  }
});

test('an existing vision and goals survive install, update and uninstall [PCTX-002] [Test-type: Integration] [Case: authored-kept] [Coverage: negative]', t => {
  const root = project(t);
  const authored = {'docs/vision.md': '# Our vision\n', 'docs/goals/fast-feedback.md': '# Fast feedback\n'};
  for (const [file, text] of Object.entries(authored)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true});
    fs.writeFileSync(path.join(root, file), text);
  }
  init(root, false, false);
  update(root);
  uninstall(root);
  for (const [file, text] of Object.entries(authored)) assert.equal(fs.readFileSync(path.join(root, file), 'utf8'), text, file);
});
