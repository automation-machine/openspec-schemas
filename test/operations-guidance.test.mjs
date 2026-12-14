import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {parse} from 'yaml';
import {init, update, uninstall} from '../dist/core.js';
import {archiveEntry} from '../dist/operations-guidance.js';

const configFile = 'openspec/config.yaml';

function project(t, config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cliewen-operations-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  for (const dir of ['openspec/specs', 'openspec/changes']) fs.mkdirSync(path.join(root, dir), {recursive: true});
  fs.writeFileSync(path.join(root, configFile), config);
  return root;
}
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');
const guidance = root => parse(read(root, configFile))?.operations?.archive?.guidance;

const own = '# Keep this comment\nschema: spec-driven # default\noperations:\n  archive:\n    guidance:\n      - Summarize the archive outcome\n';

test('init adds the entry beside the project\'s own and keeps comments [OPSG-001] [Test-type: Integration] [Case: install] [Coverage: positive]', t => {
  const root = project(t, own);
  init(root, false, false);
  assert.deepEqual(guidance(root), ['Summarize the archive outcome', archiveEntry()]);
  assert.match(read(root, configFile), /^# Keep this comment\nschema: spec-driven # default\n/);
  const bare = project(t, 'schema: spec-driven\n');
  init(bare, false, false);
  assert.deepEqual(guidance(bare), [archiveEntry()]);
  assert.ok(archiveEntry().startsWith('Cliewen:'));
});

test('init changes nothing when the entry is already current [OPSG-001] [Test-type: Integration] [Case: already-present] [Coverage: negative]', t => {
  const root = project(t, own);
  init(root, false, false);
  const installed = read(root, configFile);
  init(root, false, false);
  assert.equal(read(root, configFile), installed);
  const blank = project(t, '');
  init(blank, false, false);
  assert.deepEqual(guidance(blank), [archiveEntry()]);
  assert.match(read(blank, configFile), /^operations:/);
  const emptyKey = project(t, 'schema: spec-driven\noperations:\n');
  init(emptyKey, false, false);
  assert.deepEqual(guidance(emptyKey), [archiveEntry()]);
});

test('a config whose operations cannot be edited safely is refused with nothing written [OPSG-002] [Test-type: Integration] [Case: bad-shape] [Coverage: positive]', t => {
  const cases = [
    ['operations:\n  - archive\n', /operations in openspec\/config\.yaml must be a mapping/],
    ['operations:\n  archive: later\n', /operations\.archive in openspec\/config\.yaml must be a mapping/],
    ['operations:\n  archive:\n    guidance: Summarize\n', /operations\.archive\.guidance in openspec\/config\.yaml must be a list/],
  ];
  for (const [config, message] of cases) {
    const root = project(t, `schema: spec-driven\n${config}`);
    assert.throws(() => init(root, false, false), message);
    assert.equal(read(root, configFile), `schema: spec-driven\n${config}`);
    assert.equal(fs.existsSync(path.join(root, '.cliewen-openspec')), false, config);
  }
});

test('a config that is not a mapping is refused and a valid one is not [OPSG-002] [Test-type: Integration] [Case: not-mapping] [Coverage: negative]', t => {
  const list = project(t, '- schema\n');
  assert.throws(() => init(list, false, false), /OpenSpec config must be a YAML mapping/);
  assert.equal(read(list, configFile), '- schema\n');
  const valid = project(t, 'schema: spec-driven\noperations:\n  apply:\n    guidance:\n      - Keep summaries short\n');
  init(valid, false, false);
  assert.deepEqual(parse(read(valid, configFile)).operations.apply.guidance, ['Keep summaries short']);
  assert.deepEqual(guidance(valid), [archiveEntry()]);
});

test('update replaces an older entry in place and leaves the project\'s [OPSG-003] [Test-type: Integration] [Case: replace] [Coverage: positive]', t => {
  const root = project(t, own);
  init(root, false, false);
  const older = read(root, configFile).replace(archiveEntry().split(' ').slice(0, 6).join(' '), 'Cliewen: Old wording');
  fs.writeFileSync(path.join(root, configFile), older.replace(/"Cliewen: Old wording[\s\S]*?"\n/, '"Cliewen: Old wording"\n'));
  assert.equal(guidance(root)[1], 'Cliewen: Old wording');
  fs.writeFileSync(path.join(root, configFile), read(root, configFile) + '      - Mention the release\n');
  const preview = update(root, true);
  assert.ok(preview.writes.includes(configFile));
  update(root);
  assert.deepEqual(guidance(root), ['Summarize the archive outcome', archiveEntry(), 'Mention the release']);
});

test('update reports no config write when the entry is current [OPSG-003] [Test-type: Integration] [Case: current] [Coverage: negative]', t => {
  const root = project(t, own);
  init(root, false, false);
  const before = read(root, configFile);
  assert.deepEqual(update(root, true), {writes: [], deletes: []});
  update(root);
  assert.equal(read(root, configFile), before);
});

test('uninstall removes only the Cliewen entry [OPSG-004] [Test-type: Integration] [Case: remove] [Coverage: positive]', t => {
  const root = project(t, own);
  init(root, false, false);
  uninstall(root);
  assert.deepEqual(guidance(root), ['Summarize the archive outcome']);
  assert.match(read(root, configFile), /^# Keep this comment\nschema: spec-driven # default\n/);
});

test('uninstall drops the emptied operations key and leaves other keys [OPSG-004] [Test-type: Integration] [Case: empty-parents] [Coverage: negative]', t => {
  const root = project(t, 'schema: spec-driven\ncontext: Keep my context\n');
  init(root, false, false);
  assert.deepEqual(guidance(root), [archiveEntry()]);
  uninstall(root);
  assert.deepEqual(parse(read(root, configFile)), {schema: 'spec-driven', context: 'Keep my context'});
  const apply = project(t, 'schema: spec-driven\noperations:\n  apply:\n    guidance:\n      - Keep summaries short\n');
  init(apply, false, false);
  uninstall(apply);
  assert.deepEqual(parse(read(apply, configFile)).operations, {apply: {guidance: ['Keep summaries short']}});
});

// What the archive entry and closure.md must tell an agent that starts from OpenSpec's archive skill.
function archiveProblems(entry, closure) {
  const problems = [];
  if (!/archive only a result the judge accepted/.test(entry)) problems.push('accepted result is not the condition');
  if (!/no accept-change decision answered accept, request acceptance as it describes and stop before you sync specs or move the change/.test(entry)) problems.push('request and stop are missing');
  if (!/\.cliewen-openspec\/closure\.md/.test(entry)) problems.push('closure file is not named');
  if (!/cliewen-delivery, cliewen-discovery or cliewen-all/.test(entry)) problems.push('Cliewen schemas are not named');
  if (!/including integration/.test(entry)) problems.push('integration is missing');
  if (!/decision request --point accept-change/.test(closure)) problems.push('closure.md lacks the acceptance request');
  if (!/acceptance\.integration/.test(closure)) problems.push('closure.md lacks the integration setting');
  return problems;
}

test('the entry and closure.md carry the archive rules [OPSG-005] [Test-type: Unit] [Case: text] [Coverage: positive]', t => {
  const root = project(t, 'schema: spec-driven\n');
  init(root, false, false);
  assert.deepEqual(archiveProblems(archiveEntry(), read(root, '.cliewen-openspec/closure.md')), []);
});

test('an entry without the stop rule or closure.md without acceptance is reported [OPSG-005] [Test-type: Unit] [Case: text-missing] [Coverage: negative]', () => {
  const closure = 'decision request --point accept-change; acceptance.integration';
  assert.deepEqual(archiveProblems(archiveEntry().replace('and stop before you sync specs or move the change', ''), closure), ['request and stop are missing']);
  assert.deepEqual(archiveProblems(archiveEntry(), 'Close the change.'), ['closure.md lacks the acceptance request', 'closure.md lacks the integration setting']);
});

const authored = '# Project policy\nschema: spec-driven\nrules:\n  proposal: [Keep project rules]\noperations:\n  apply:\n    guidance: [Keep apply guidance]\n';

test('init and update keep a config that selects a store byte for byte [OPSG-006] [Test-type: Integration] [Case: store] [Coverage: positive]', t => {
  const config = 'schema: spec-driven\nstore: team-plans\n';
  const root = project(t, config);
  init(root, false, false);
  assert.equal(read(root, configFile), config);
  assert.deepEqual(update(root), {writes: [], deletes: []});
  assert.equal(read(root, configFile), config);
});

test('the rest of a config without a store is untouched, flow lists included [OPSG-006] [Test-type: Integration] [Case: byte-for-byte] [Coverage: negative]', t => {
  const root = project(t, authored);
  init(root, false, false);
  const written = read(root, configFile);
  assert.ok(written.startsWith(authored), 'the authored text stays as the start of the file');
  assert.deepEqual(guidance(root), [archiveEntry()]);
  uninstall(root);
  assert.equal(read(root, configFile), authored);
  const crlf = project(t, 'schema: spec-driven\r\nrules:\r\n  proposal: [a]\r\n');
  init(crlf, false, false);
  assert.match(read(crlf, configFile), /^schema: spec-driven\r\nrules:\r\n  proposal: \[a\]\r\noperations:\r\n  archive:/);
  assert.ok(!/[^\r]\n/.test(read(crlf, configFile)));
});
