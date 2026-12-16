import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {init, uninstall, checkReport} from '../dist/core.js';
import {checkDocumentation} from '../dist/documentation.js';

const source = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(source, 'dist/cli.js');
const write = (root, file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), text); };
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (root, file) => fs.existsSync(path.join(root, file));
function snapshot(root) {
  const files = {};
  const visit = dir => { for (const e of fs.readdirSync(dir, {withFileTypes: true})) { const p = path.join(dir, e.name); if (e.isDirectory()) visit(p); else files[path.relative(root, p)] = fs.readFileSync(p).toString('base64'); } };
  visit(root); return files;
}
function project(t, {installed = false} = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cliewen spec export '));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  write(root, 'openspec/config.yaml', 'schema: spec-driven\n');
  fs.mkdirSync(path.join(root, 'openspec/changes'), {recursive: true});
  write(root, 'openspec/specs/billing/spec.md', '# billing Specification\n\n## Purpose\nSee [the pricing decision](../../../docs/decisions/pricing.md#context), [the site](https://example.com) and `[code](kept.md)`.\n');
  write(root, 'openspec/specs/billing/invoices/spec.md', '# billing/invoices Specification\n\n## Purpose\nInvoices follow [billing](../spec.md).\n');
  write(root, 'docs/decisions/pricing.md', '# Pricing\n\n## Context\nText.\n');
  if (installed) {
    write(root, 'node_modules/@fission-ai/openspec/package.json', JSON.stringify({name: '@fission-ai/openspec', version: '2.0.0', main: 'index.cjs', bin: {openspec: 'bin/openspec.cjs'}}));
    write(root, 'node_modules/@fission-ai/openspec/index.cjs', '');
    write(root, 'node_modules/@fission-ai/openspec/bin/openspec.cjs', "console.log('2.0.0')");
    init(root, false, false);
  }
  return root;
}
function run(root, args, env = process.env) {
  const r = spawnSync(process.execPath, [cli, ...args, '--root', root], {encoding: 'utf8', env});
  return {status: r.status, out: r.stdout + r.stderr, json: () => JSON.parse(r.stdout)};
}

test('the first export copies nested specs with their source and working links [SPEX-001] [Test-type: Integration] [Case: first-export] [Coverage: positive]', async t => {
  const root = project(t, {installed: true});
  const result = run(root, ['specs', 'export', '--json']);
  assert.equal(result.status, 0, result.out);
  assert.deepEqual(result.json().writes, ['docs/specs/billing/invoices/spec.md', 'docs/specs/billing/spec.md']);
  const copy = read(root, 'docs/specs/billing/spec.md');
  assert.ok(copy.startsWith('---\ntype: spec\nexportedFrom: openspec/specs/billing/spec.md\n---\n# billing Specification\n\n> Exported from `openspec/specs/billing/spec.md`.'));
  assert.match(copy, /\[the pricing decision\]\(\.\.\/\.\.\/decisions\/pricing\.md#context\)/);
  assert.match(read(root, 'docs/specs/billing/invoices/spec.md'), /\[billing\]\(\.\.\/spec\.md\)/);
  const docs = await checkDocumentation(root, false);
  assert.deepEqual(docs.findings.filter(f => f.path.startsWith('docs/specs/')), []);
});

test('external links, anchors and code keep their text in the copy [SPEX-001] [Test-type: Integration] [Case: untouched-links] [Coverage: negative]', t => {
  const root = project(t);
  write(root, 'openspec/specs/billing/spec.md', '# billing\n[site](https://example.com) [here](#purpose) `[code](kept.md)`\n```\n[fenced](kept.md)\n```\n');
  assert.equal(run(root, ['specs', 'export']).status, 0);
  const copy = read(root, 'docs/specs/billing/spec.md');
  for (const text of ['[site](https://example.com)', '[here](#purpose)', '`[code](kept.md)`', '[fenced](kept.md)']) assert.ok(copy.includes(text), text);
});

test('the export works without OpenSpec or a Cliewen installation [SPEX-002] [Test-type: Integration] [Case: no-tools] [Coverage: positive]', t => {
  const root = project(t);
  // Keep only Git on PATH, so no OpenSpec CLI can be found; the project has no node_modules.
  const git = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['git'], {encoding: 'utf8'}).stdout.split(/\r?\n/)[0];
  const result = run(root, ['specs', 'export', '--json'], {...process.env, PATH: path.dirname(git)});
  assert.equal(result.status, 0, result.out);
  assert.equal(result.json().writes.length, 2);
  assert.ok(exists(root, 'docs/specs/billing/spec.md'));
});

test('a project without specs exports nothing [SPEX-002] [Test-type: Integration] [Case: no-specs] [Coverage: negative]', t => {
  const root = project(t);
  fs.rmSync(path.join(root, 'openspec/specs'), {recursive: true});
  const result = run(root, ['specs', 'export', '--json']);
  assert.equal(result.status, 0, result.out);
  assert.deepEqual(result.json(), {dryRun: false, writes: [], deletes: []});
  assert.equal(exists(root, 'docs/specs'), false);
});

test('a preview lists the copies and changes nothing [SPEX-003] [Test-type: Integration] [Case: preview] [Coverage: positive]', t => {
  const root = project(t), before = snapshot(root);
  const result = run(root, ['specs', 'export', '--dry-run', '--json']);
  assert.equal(result.status, 0, result.out);
  assert.deepEqual(result.json(), {dryRun: true, writes: ['docs/specs/billing/invoices/spec.md', 'docs/specs/billing/spec.md'], deletes: []});
  assert.deepEqual(snapshot(root), before);
});

test('a preview reports a conflict like the real run [SPEX-003] [Test-type: Integration] [Case: preview-conflict] [Coverage: negative]', t => {
  const root = project(t);
  write(root, 'docs/specs/billing/spec.md', '# Our own billing notes\n');
  const before = snapshot(root), result = run(root, ['specs', 'export', '--dry-run', '--json']);
  assert.equal(result.status, 2, result.out);
  assert.match(result.out, /Conflict: docs\/specs\/billing\/spec\.md was not written by an export/);
  assert.deepEqual(snapshot(root), before);
});

test('a new export replaces changed copies, deletes removed ones and then writes nothing [SPEX-004] [Test-type: Integration] [Case: again] [Coverage: positive]', t => {
  const root = project(t);
  assert.equal(run(root, ['specs', 'export']).status, 0);
  write(root, 'openspec/specs/billing/spec.md', '# billing Specification\n\nChanged.\n');
  fs.rmSync(path.join(root, 'openspec/specs/billing/invoices'), {recursive: true});
  assert.deepEqual(run(root, ['specs', 'export', '--json']).json(), {dryRun: false, writes: ['docs/specs/billing/spec.md'], deletes: ['docs/specs/billing/invoices/spec.md']});
  assert.match(read(root, 'docs/specs/billing/spec.md'), /Changed\./);
  assert.equal(exists(root, 'docs/specs/billing/invoices/spec.md'), false);
  assert.deepEqual(run(root, ['specs', 'export', '--json']).json(), {dryRun: false, writes: [], deletes: []});
});

test('authored files elsewhere in the export folder stay [SPEX-004] [Test-type: Integration] [Case: authored-neighbor] [Coverage: negative]', t => {
  const root = project(t);
  write(root, 'docs/specs/README.md', '# Our index of specs\n');
  assert.equal(run(root, ['specs', 'export']).status, 0);
  fs.rmSync(path.join(root, 'openspec/specs/billing/invoices'), {recursive: true});
  assert.equal(run(root, ['specs', 'export']).status, 0);
  assert.equal(read(root, 'docs/specs/README.md'), '# Our index of specs\n');
});

test('a file the export did not write stops the export [SPEX-005] [Test-type: Integration] [Case: conflict] [Coverage: positive]', t => {
  const root = project(t);
  write(root, 'docs/specs/billing/invoices/spec.md', '# Hand-written invoices spec\n');
  const before = snapshot(root), result = run(root, ['specs', 'export']);
  assert.equal(result.status, 2, result.out);
  assert.match(result.out, /docs\/specs\/billing\/invoices\/spec\.md was not written by an export.*No files changed/);
  assert.deepEqual(snapshot(root), before);
});

test('an earlier export at the same path is replaced [SPEX-005] [Test-type: Integration] [Case: own-copy] [Coverage: negative]', t => {
  const root = project(t);
  write(root, 'docs/specs/billing/spec.md', '---\ntype: spec\nexportedFrom: openspec/specs/billing/spec.md\n---\n# Old copy\n');
  assert.equal(run(root, ['specs', 'export']).status, 0);
  assert.match(read(root, 'docs/specs/billing/spec.md'), /# billing Specification/);
});

test('uninstall previews and writes the copies while removing the resources [SPEX-006] [Test-type: Integration] [Case: uninstall-exports] [Coverage: positive]', t => {
  const root = project(t, {installed: true}), before = snapshot(root);
  const preview = uninstall(root, true);
  assert.ok(preview.writes.includes('docs/specs/billing/spec.md') && preview.writes.includes('docs/specs/billing/invoices/spec.md'));
  assert.ok(preview.deletes.includes('.cliewen-openspec/manifest.json'));
  assert.deepEqual(snapshot(root), before);
  uninstall(root);
  assert.match(read(root, 'docs/specs/billing/spec.md'), /exportedFrom: openspec\/specs\/billing\/spec\.md/);
  assert.equal(exists(root, '.cliewen-openspec/manifest.json'), false);
  assert.equal(exists(root, 'openspec/schemas/cliewen-delivery/schema.yaml'), false);
});

test('uninstall without specs writes no copies [SPEX-006] [Test-type: Integration] [Case: uninstall-no-specs] [Coverage: negative]', t => {
  const root = project(t, {installed: true});
  fs.rmSync(path.join(root, 'openspec/specs'), {recursive: true});
  const result = uninstall(root);
  assert.equal(result.writes.some(file => file.startsWith('docs/specs/')), false);
  assert.equal(exists(root, 'docs/specs'), false);
});

test('an export conflict stops uninstall with no change [SPEX-007] [Test-type: Integration] [Case: uninstall-conflict] [Coverage: positive]', t => {
  const root = project(t, {installed: true});
  write(root, 'docs/specs/billing/spec.md', '# Hand-written billing spec\n');
  const before = snapshot(root);
  assert.throws(() => uninstall(root), /Conflict: docs\/specs\/billing\/spec\.md was not written by an export/);
  assert.deepEqual(snapshot(root), before);
});

test('an earlier export does not stop uninstall [SPEX-007] [Test-type: Integration] [Case: uninstall-after-export] [Coverage: negative]', t => {
  const root = project(t, {installed: true});
  assert.equal(run(root, ['specs', 'export']).status, 0);
  uninstall(root);
  assert.equal(exists(root, '.cliewen-openspec/manifest.json'), false);
  assert.ok(exists(root, 'docs/specs/billing/spec.md'));
});

test('check warns while specs have no export [SPEX-008] [Test-type: Integration] [Case: warning] [Coverage: positive]', t => {
  const root = project(t, {installed: true});
  const report = checkReport(root);
  const warning = report.findings.find(f => f.code === 'specs-not-exported');
  assert.equal(warning?.severity, 'warning');
  assert.match(warning.message, /cliewen-openspec specs export/);
});

test('check is quiet after an export or without specs, with the same ok value [SPEX-008] [Test-type: Integration] [Case: quiet] [Coverage: negative]', t => {
  const root = project(t, {installed: true}), ok = checkReport(root).ok;
  assert.equal(run(root, ['specs', 'export']).status, 0);
  const exported = checkReport(root);
  assert.equal(exported.findings.some(f => f.code === 'specs-not-exported'), false);
  assert.equal(exported.ok, ok);
  const empty = project(t, {installed: true});
  fs.rmSync(path.join(empty, 'openspec/specs'), {recursive: true});
  fs.mkdirSync(path.join(empty, 'openspec/specs'));
  assert.equal(checkReport(empty).findings.some(f => f.code === 'specs-not-exported'), false);
});

test('the export follows a custom documentation root [SPEX-001] [Test-type: Integration] [Case: custom-docs-root] [Coverage: positive]', t => {
  const root = project(t, {installed: true});
  const configFile = '.cliewen-openspec/config.yaml';
  write(root, configFile, read(root, configFile).replace(/^docsRoot: .*$/m, 'docsRoot: handbook'));
  assert.match(read(root, configFile), /^docsRoot: handbook$/m);
  write(root, 'handbook/decisions/pricing.md', '# Pricing\n');
  assert.equal(run(root, ['specs', 'export']).status, 0);
  assert.ok(exists(root, 'handbook/specs/billing/spec.md'));
  assert.equal(exists(root, 'docs/specs'), false);
});
