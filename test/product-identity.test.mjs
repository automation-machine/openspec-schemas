import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {init} from '../dist/core.js';

const source = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(source, 'dist/cli.js');
const write = (root, file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), text); };
function project(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa identity '));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  write(root, 'openspec/config.yaml', 'schema: spec-driven\n');
  for (const dir of ['openspec/specs', 'openspec/changes']) fs.mkdirSync(path.join(root, dir), {recursive: true});
  write(root, 'node_modules/@fission-ai/openspec/package.json', JSON.stringify({name: '@fission-ai/openspec', version: '2.0.0', main: 'index.cjs', bin: {openspec: 'bin/openspec.cjs'}}));
  write(root, 'node_modules/@fission-ai/openspec/index.cjs', '');
  write(root, 'node_modules/@fission-ai/openspec/bin/openspec.cjs', "console.log('2.0.0')");
  return root;
}
const files = dir => fs.readdirSync(dir, {recursive: true, withFileTypes: true}).filter(e => e.isFile()).map(e => path.join(e.parentPath ?? e.path, e.name));
// Text that explains the move from Cliewen, or names the branch used before the rename, may keep the old name.
const allowed = line => /legacy|before the rename|from Cliewen|cliewen-openspec`|\.cliewen-openspec|cliewen-\*|cliewen-\$\{|Cliewen installation/i.test(line);
export function oldNames(text) { return text.split('\n').filter(line => /cliewen/i.test(line) && !allowed(line)); }
const messages = () => files(path.join(source, 'src')).filter(f => f.endsWith('.ts')).flatMap(f => [...fs.readFileSync(f, 'utf8').matchAll(/(?:Error|console\.(?:log|error)|stderr\.write)\(([`'"])(.*?)\1/g)].map(m => `${path.basename(f)}: ${m[2]}`));

test('a new installation uses the Automa names [IDNT-001] [Test-type: Integration] [Case: new-installation] [Coverage: positive]', t => {
  const pkg = JSON.parse(fs.readFileSync(path.join(source, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@automation-machine/automa');
  assert.deepEqual(pkg.bin, {automa: 'dist/cli.js'});
  const root = project(t);
  const result = spawnSync(process.execPath, [cli, 'init', '--json', '--root', root], {encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  for (const file of ['.automa/config.yaml', '.automa/manifest.json', 'openspec/schemas/automa-delivery/schema.yaml', 'openspec/schemas/automa-discovery/schema.yaml', 'openspec/schemas/automa-all/schema.yaml']) assert.ok(fs.existsSync(path.join(root, file)), file);
});

test('a new installation creates nothing under the old names [IDNT-001] [Test-type: Integration] [Case: no-old-paths] [Coverage: negative]', t => {
  const root = project(t);
  init(root, false, true);
  assert.equal(fs.existsSync(path.join(root, '.cliewen-openspec')), false);
  assert.deepEqual(fs.readdirSync(path.join(root, 'openspec/schemas')).filter(name => name.startsWith('cliewen')), []);
  assert.match(fs.readFileSync(path.join(root, 'openspec/config.yaml'), 'utf8'), /^schema: automa-delivery$/m);
});

test('help, messages and installed instructions name Automa [IDNT-004] [Test-type: Unit] [Case: user-text] [Coverage: positive]', t => {
  const help = spawnSync(process.execPath, [cli, '--help'], {encoding: 'utf8'}).stdout;
  assert.match(help, /^automa\n/);
  assert.deepEqual(oldNames(help), []);
  assert.deepEqual(messages().filter(m => oldNames(m).length), []);
  const root = project(t); init(root, false, true);
  const installed = [...files(path.join(root, 'openspec/schemas')), ...files(path.join(root, '.automa'))];
  assert.deepEqual(installed.flatMap(f => oldNames(fs.readFileSync(f, 'utf8')).map(line => `${path.relative(root, f)}: ${line}`)), []);
});

test('the scan reports the old name in user text [IDNT-004] [Test-type: Unit] [Case: scan-detects] [Coverage: negative]', () => {
  assert.deepEqual(oldNames('Run cliewen-openspec check\nAutoma checks the change'), ['Run cliewen-openspec check']);
  assert.deepEqual(oldNames('Cliewen extends OpenSpec'), ['Cliewen extends OpenSpec']);
});
