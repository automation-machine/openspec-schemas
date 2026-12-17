import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {init, lifecycle} from '../dist/core.js';

const write = (root, file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), text); };
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (root, file) => fs.existsSync(path.join(root, file));
function snapshot(root) {
  const files = {};
  const visit = dir => { for (const e of fs.readdirSync(dir, {withFileTypes: true})) { const p = path.join(dir, e.name); if (e.isDirectory()) visit(p); else files[path.relative(root, p)] = fs.readFileSync(p).toString('base64'); } };
  visit(root); return files;
}
// A project as cliewen-openspec left it: installed by the current resources, then put back under the old names.
function cliewenProject(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa rename '));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  write(root, 'node_modules/@fission-ai/openspec/package.json', JSON.stringify({name: '@fission-ai/openspec', version: '2.0.0', main: 'index.cjs', bin: {openspec: 'bin/openspec.cjs'}}));
  write(root, 'node_modules/@fission-ai/openspec/index.cjs', '');
  write(root, 'node_modules/@fission-ai/openspec/bin/openspec.cjs', "console.log('2.0.0')");
  write(root, 'openspec/config.yaml', 'schema: spec-driven\n');
  for (const dir of ['openspec/specs', 'openspec/changes']) fs.mkdirSync(path.join(root, dir), {recursive: true});
  init(root, false, true);
  const manifest = JSON.parse(read(root, '.automa/manifest.json'));
  manifest.files = Object.fromEntries(Object.entries(manifest.files).map(([f, d]) => [f.replace(/^\.automa\//, '.cliewen-openspec/').replace(/^openspec\/schemas\/automa-/, 'openspec/schemas/cliewen-'), d]));
  fs.writeFileSync(path.join(root, '.automa/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  fs.renameSync(path.join(root, '.automa'), path.join(root, '.cliewen-openspec'));
  // Cliewen wrote its default report path into the project's config.
  const settings = read(root, '.cliewen-openspec/config.yaml');
  assert.match(settings, /report: \.automa\/evidence\.json/);
  write(root, '.cliewen-openspec/config.yaml', settings.replace('report: .automa/evidence.json', 'report: .cliewen-openspec/evidence.json'));
  for (const w of ['delivery', 'discovery', 'all']) fs.renameSync(path.join(root, `openspec/schemas/automa-${w}`), path.join(root, `openspec/schemas/cliewen-${w}`));
  write(root, 'openspec/config.yaml', '# Team default\nschema: cliewen-delivery # chosen in 2026\noperations:\n  archive:\n    guidance:\n      - "Team: keep the changelog"\n      - "Cliewen: old pointer"\n');
  write(root, '.cliewen-openspec/decisions/demo-approve-proposal.yaml', 'version: 1\n');
  write(root, 'openspec/changes/demo/.openspec.yaml', 'schema: cliewen-all\ncreated: 2026-12-01\n');
  write(root, 'openspec/changes/demo/proposal.md', '# Demo by Cliewen\n');
  write(root, 'openspec/changes/archive/2026-11-01-old/.openspec.yaml', 'schema: cliewen-discovery\n');
  write(root, 'openspec/changes/archive/2026-11-01-old/proposal.md', '# Old proposal with cliewen-discovery\n');
  return root;
}

test('update moves a Cliewen installation to Automa in one previewed step [INST-007] [Test-type: Integration] [Case: move] [Coverage: positive]', t => {
  const root = cliewenProject(t), before = snapshot(root);
  const preview = lifecycle(root, 'update', true);
  assert.deepEqual(snapshot(root), before);
  assert.ok(preview.creates.includes('.automa/decisions/demo-approve-proposal.yaml') && preview.deletes.includes('.cliewen-openspec/manifest.json'));
  assert.match(preview.notices[0], /Moved \.cliewen-openspec\/ to \.automa\//);
  const result = lifecycle(root, 'update');
  assert.deepEqual(result.writes, preview.writes);
  assert.equal(exists(root, '.cliewen-openspec'), false);
  assert.equal(read(root, '.automa/decisions/demo-approve-proposal.yaml'), 'version: 1\n');
  for (const w of ['delivery', 'discovery', 'all']) { assert.ok(exists(root, `openspec/schemas/automa-${w}/schema.yaml`)); assert.equal(exists(root, `openspec/schemas/cliewen-${w}/schema.yaml`), false); }
  assert.equal(read(root, 'openspec/config.yaml'), '# Team default\nschema: automa-delivery # chosen in 2026\noperations:\n  archive:\n    guidance:\n      - "Team: keep the changelog"\n      - ' + JSON.stringify(read(root, 'openspec/config.yaml').match(/"(Automa: [^\n]*)"/)[1]) + '\n');
  assert.equal(read(root, 'openspec/changes/demo/.openspec.yaml'), 'schema: automa-all\ncreated: 2026-12-01\n');
  assert.equal(read(root, 'openspec/changes/archive/2026-11-01-old/.openspec.yaml'), 'schema: cliewen-discovery\n');
  assert.equal(read(root, 'openspec/changes/demo/proposal.md'), '# Demo by Cliewen\n');
  assert.match(read(root, '.automa/config.yaml'), /^  report: \.automa\/evidence\.json$/m);
  assert.equal(read(root, 'openspec/changes/archive/2026-11-01-old/proposal.md'), '# Old proposal with cliewen-discovery\n');
  assert.deepEqual(lifecycle(root, 'update', true).writes, []);
});

test('an Automa installation is updated without a move [INST-007] [Test-type: Integration] [Case: already-moved] [Coverage: negative]', t => {
  const root = cliewenProject(t);
  lifecycle(root, 'update');
  write(root, 'openspec/changes/later/.openspec.yaml', 'schema: automa-delivery\n');
  const again = lifecycle(root, 'update', true);
  assert.deepEqual(again.notices, []);
  assert.deepEqual(again.deletes.filter(file => file.includes('cliewen')), []);
});

test('both folders stop the update [INST-008] [Test-type: Integration] [Case: both-folders] [Coverage: positive]', t => {
  const root = cliewenProject(t);
  write(root, '.automa/config.yaml', 'docsRoot: docs\n');
  const before = snapshot(root);
  for (const dry of [true, false]) assert.throws(() => lifecycle(root, 'update', dry), /Both \.cliewen-openspec\/ and \.automa\/ exist/);
  assert.deepEqual(snapshot(root), before);
});

test('only the old folder is moved without a conflict [INST-008] [Test-type: Integration] [Case: old-folder-only] [Coverage: negative]', t => {
  const root = cliewenProject(t);
  assert.doesNotThrow(() => lifecycle(root, 'update', true));
});

test('a local edit to an old schema stops the move [INST-009] [Test-type: Integration] [Case: edited-schema] [Coverage: positive]', t => {
  const root = cliewenProject(t);
  fs.appendFileSync(path.join(root, 'openspec/schemas/cliewen-delivery/schema.yaml'), '# local edit\n');
  const before = snapshot(root);
  assert.throws(() => lifecycle(root, 'update'), /Conflict: openspec\/schemas\/cliewen-delivery\/schema\.yaml has local edits/);
  assert.deepEqual(snapshot(root), before);
});

test('an edited project file in the old folder moves with only its report path changed [INST-009] [Test-type: Integration] [Case: edited-config] [Coverage: negative]', t => {
  const root = cliewenProject(t);
  fs.appendFileSync(path.join(root, '.cliewen-openspec/config.yaml'), '# our note about .cliewen-openspec/evidence.json\n');
  const expected = read(root, '.cliewen-openspec/config.yaml').replace('  report: .cliewen-openspec/', '  report: .automa/');
  lifecycle(root, 'update');
  assert.equal(read(root, '.automa/config.yaml'), expected);
});
