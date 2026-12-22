import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {compatibility} from '../dist/compatibility.js';
import {version, requirements, meetsMinimum, supportsInstallation} from '../dist/release.js';
import {init, update, lifecycle, recover} from '../dist/core.js';

const source = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(source, 'dist/cli.js');
const write = (root, file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive:true}); fs.writeFileSync(path.join(root,file),text); };
function fixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'automa upgrade space '));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  write(root,'openspec/config.yaml','schema: spec-driven\n');
  for(const d of ['openspec/specs','openspec/changes'])fs.mkdirSync(path.join(root,d),{recursive:true});
  return root;
}
function localTool(root, script="console.log('2.0.0')") {
  write(root,'node_modules/@fission-ai/openspec/package.json',JSON.stringify({name:'@fission-ai/openspec',version:'2.0.0',main:'index.cjs',bin:{openspec:'bin/openspec.cjs'}}));
  write(root,'node_modules/@fission-ai/openspec/index.cjs','');
  write(root,'node_modules/@fission-ai/openspec/bin/openspec.cjs',script);
}
function snapshot(root) {
  const files={};
  const visit=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())visit(p);else files[path.relative(root,p)]=fs.readFileSync(p).toString('base64');}};
  visit(root);return files;
}
function withPath(value,fn) { const previous=process.env.PATH;process.env.PATH=value;try{return fn();}finally{if(previous===undefined)delete process.env.PATH;else process.env.PATH=previous;} }

test('store layouts and malformed config fail before recovery while local precedence remains usable',t=>{
  for(const layout of ['store-only','store-yml','partial','standalone','malformed']){
    const root=fixture(t);localTool(root);init(root,false,false);
    if(layout==='store-only'||layout==='store-yml'||layout==='partial'){
      fs.rmdirSync(path.join(root,'openspec/specs'));
      if(layout!=='partial')fs.rmdirSync(path.join(root,'openspec/changes'));
      write(root,'openspec/config.yaml','store: team-plans\n');
      if(layout==='store-yml')fs.renameSync(path.join(root,'openspec/config.yaml'),path.join(root,'openspec/config.yml'));
    }
    if(layout==='standalone')write(root,'.openspec-store/store.yaml','id: team-plans\n');
    if(layout==='malformed')write(root,'openspec/config.yaml','store: [\n');
    write(root,'.automa/transaction.json',JSON.stringify({files:{'docs/authored.md':'must not recover'}}));
    const before=snapshot(root);
    for(const operation of ['init','update'])for(const dry of [true,false]){
      assert.throws(()=>lifecycle(root,operation,dry),/External OpenSpec stores|Invalid OpenSpec config/);
      assert.deepEqual(snapshot(root),before);
    }
  }
  const root=fixture(t);localTool(root);const config='schema: spec-driven\nstore: team-plans\n';write(root,'openspec/config.yaml',config);
  init(root,false,false);assert.deepEqual(update(root).writes,[]);assert.equal(fs.readFileSync(path.join(root,'openspec/config.yaml'),'utf8'),config);
});

test('release minimums use numerical stable-version comparisons and declared source routes',()=>{
  assert.deepEqual(requirements,{node:'22.12.0',openspec:'2.0.0'});
  assert.equal(JSON.parse(fs.readFileSync(path.join(source,'package.json'),'utf8')).engines.node,`>=${requirements.node}`);
  for(const [v,min,expected] of [['1.15.0','1.15.0',true],['1.9.0','1.15.0',false],['1.100.0','1.15.0',true],['20.18.99','20.19.0',false],['20.19.0','20.19.0',true],['1.15.0+build.7','1.15.0',true],['1.15.0-beta.1','1.15.0',false],['01.15.0','1.15.0',false],['garbage','1.15.0',false],['1.15','1.15.0',false]])assert.equal(meetsMinimum(v,min),expected,v);
  assert.equal(supportsInstallation('0.1.0'),true);
  assert.equal(supportsInstallation(version),true);
  assert.equal(supportsInstallation('0.2.0'),true);
  assert.equal(supportsInstallation('0.3.0'),true);
  const [major, minor] = version.split('.').map(Number);
  for(const v of ['0.1.0-alpha.1',`${major}.${minor + 1}.0`,'9.0.0',null])assert.equal(supportsInstallation(v),false);
});

test('incompatible local tool wins over PATH and blocks writing, preview and recovery [INST-003] [Test-type: Integration] [Case: unsupported-local-tool] [Coverage: positive]',t=>{
  const root=fixture(t);localTool(root);
  init(root,false,false);
  write(root,'.automa/transaction.json',JSON.stringify({files:{'docs/authored.md':'restore me'}}));
  for(const script of ["console.log('1.17.0')","console.log('2.0.0-beta.1')","console.log('not a version')","process.exit(1)"]){
    localTool(root,script);const before=snapshot(root);
    for(const dry of [true,false])for(const operation of ['init','update']){
      assert.throws(()=>lifecycle(root,operation,dry),/OpenSpec.*(unsupported|probe failed)/);
      assert.deepEqual(snapshot(root),before);
    }
  }
  localTool(root);
  assert.throws(()=>update(root,true),/run recover/);
  const result=lifecycle(root,'update');assert.equal(result.recoveredTransaction,true);assert.equal(fs.readFileSync(path.join(root,'docs/authored.md'),'utf8'),'restore me');
  localTool(root,"console.log('1.17.0')");assert.throws(()=>update(root,true),/unsupported/);
  // Explicit recovery remains available even when the selected tool is unusable.
  write(root,'.automa/transaction.json',JSON.stringify({files:{'docs/authored.md':'explicit recovery'}}));recover(root);
  assert.equal(fs.readFileSync(path.join(root,'docs/authored.md'),'utf8'),'explicit recovery');
});

test('local tool probing is bounded and rejects broken selected packages',t=>{
  const root=fixture(t);localTool(root,'setInterval(()=>{},1000)');const before=snapshot(root);
  assert.throws(()=>init(root,true,false),/exceeded 5 seconds/);assert.deepEqual(snapshot(root),before);
  localTool(root);fs.unlinkSync(path.join(root,'node_modules/@fission-ai/openspec/bin/openspec.cjs'));
  assert.throws(()=>compatibility(root),/probe failed/);
  const broken=fixture(t);localTool(broken);fs.unlinkSync(path.join(broken,'node_modules/@fission-ai/openspec/index.cjs'));
  assert.throws(()=>compatibility(broken),/cannot be resolved/);
});

test('empty version output retries with a regular file and still validates the result [INST-003] [Test-type: Integration] [Case: retried-probe] [Coverage: negative]', t => {
  const root = fixture(t);
  const versionOnlyToFile = body => `if (require('node:fs').fstatSync(1).isFile()) { ${body} }`;
  localTool(root, versionOnlyToFile("console.log('2.0.0')"));
  const before = snapshot(root);
  assert.equal(lifecycle(root, 'init', true).compatibility.openspec.version, '2.0.0');
  assert.deepEqual(snapshot(root), before);

  for (const [script, expected] of [
    ['', /unsupported/],
    [versionOnlyToFile("console.log('1.17.0')"), /unsupported/],
    [versionOnlyToFile("console.log('2.0.0'); process.exitCode = 1;"), /probe failed/],
    [versionOnlyToFile("console.log(' '.repeat(65536) + '2.0.0')"), /probe failed/],
    [`${versionOnlyToFile("console.log('2.0.0')")} else { console.log('invalid'); }`, /"invalid" is unsupported/],
  ]) {
    localTool(root, script);
    const unchanged = snapshot(root);
    assert.throws(() => lifecycle(root, 'init', false), expected);
    assert.deepEqual(snapshot(root), unchanged);
  }
});

test('missing PATH tool is actionable and does not initialize the project',t=>{
  const root=fixture(t),before=snapshot(root);
  withPath('',()=>assert.throws(()=>init(root,false,false),/OpenSpec not found.*2.0.0/));assert.deepEqual(snapshot(root),before);
});

test('an unsupported running Node stops before probing tools or changing project state [INST-005] [Test-type: Integration] [Case: old-node-pending-journal] [Coverage: positive]',t=>{
  const root=fixture(t),before=snapshot(root),descriptor=Object.getOwnPropertyDescriptor(process.versions,'node');
  try {
    write(root,'.automa/transaction.json',JSON.stringify({files:{'docs/authored.md':'must not recover'}}));
    const pending=snapshot(root);
    for(const value of ['20.19.0','22.11.0','22.12.0-beta.1']){
      Object.defineProperty(process.versions,'node',{...descriptor,value});
      for(const operation of ['init','update'])for(const dry of [true,false])withPath('',()=>assert.throws(()=>lifecycle(root,operation,dry),/requires Node 22.12.0/));
      assert.deepEqual(snapshot(root),pending);
    }
  } finally { Object.defineProperty(process.versions,'node',descriptor); }
});

test('explicit default selection preserves unrelated YAML values or refuses shared aliases',t=>{
  const root=fixture(t);localTool(root);
  write(root,'openspec/config.yaml','# Keep comment\nschema: &selected spec-driven\nother: *selected\n');
  const before=snapshot(root);assert.throws(()=>init(root,false,true),/shared anchors/);assert.deepEqual(snapshot(root),before);
  write(root,'openspec/config.yaml','# Keep comment\nschema: spec-driven\nother: keep this\n');
  init(root,false,true);
  const text=fs.readFileSync(path.join(root,'openspec/config.yaml'),'utf8');assert.match(text,/# Keep comment/);assert.match(text,/schema: automa-delivery/);assert.match(text,/other: keep this/);
});

test('PATH shim or executable in a path with spaces is probed without shell interpolation',t=>{
  const root=fixture(t),bin=path.join(root,'tool bin');fs.mkdirSync(bin);
  if(process.platform==='win32'){
    write(bin,'tool.cjs',"console.log('2.1.0')");
    write(bin,'openspec.cmd','@echo off\r\n"%_prog%" "%dp0%\\tool.cjs" %*\r\n');
  }else{
    write(bin,'openspec',`#!${process.execPath}\nconsole.log('2.1.0')\n`);fs.chmodSync(path.join(bin,'openspec'),0o755);
  }
  withPath(bin,()=>{const result=compatibility(root);assert.equal(result.openspec.version,'2.1.0');assert.match(result.openspec.source,/PATH/);});
  if(process.platform==='win32'){
    write(bin,'openspec.cmd','@echo off\r\necho 2.0.0\r\n');
    withPath(bin,()=>assert.throws(()=>compatibility(root),/Cannot safely resolve/));
  }
});

test('Windows standalone executable works without npm metadata',t=>{
  if(process.platform!=='win32'){t.skip('Windows executable probe; POSIX executable is covered separately');return;}
  const compiler=path.join(process.env.WINDIR??'C:/Windows','Microsoft.NET/Framework64/v4.0.30319/csc.exe');
  if(!fs.existsSync(compiler)){t.skip('C# fixture compiler unavailable');return;}
  const root=fixture(t),bin=path.join(root,'standalone space');fs.mkdirSync(bin);
  write(bin,'fixture.cs','class Fixture { static void Main() { System.Console.WriteLine("2.0.0"); } }');
  const r=spawnSync(compiler,['/nologo',`/out:${path.join(bin,'openspec.exe')}`,path.join(bin,'fixture.cs')],{encoding:'utf8',timeout:30000});assert.equal(r.status,0,r.stdout+r.stderr);
  withPath(bin,()=>assert.equal(compatibility(root).openspec.version,'2.0.0'));
});

test('preview metadata agrees with apply, preserves authored state and rechecks intervening edits',t=>{
  const root=fixture(t);localTool(root);
  write(root,'docs/README.md','# Existing address\n');write(root,'AGENTS.md','Project rules\n');
  const before=snapshot(root),preview=lifecycle(root,'init',true);
  assert.equal(preview.installedVersion,null);assert.equal(preview.targetVersion,version);assert.deepEqual(preview.creates,preview.writes.filter(file=>file!=='openspec/config.yaml'));assert.deepEqual(preview.replaces,['openspec/config.yaml']);assert.deepEqual(snapshot(root),before);
  assert.deepEqual(lifecycle(root,'init'),preview);
  assert.equal(fs.readFileSync(path.join(root,'docs/README.md'),'utf8'),'# Existing address\n');assert.equal(fs.readFileSync(path.join(root,'AGENTS.md'),'utf8'),'Project rules\n');
  const quiet=lifecycle(root,'update',true);assert.equal(quiet.installedVersion,version);assert.deepEqual(quiet.writes,[]);
  const owned='openspec/schemas/automa-delivery/templates/tasks.md';
  fs.unlinkSync(path.join(root,owned));assert.ok(lifecycle(root,'update',true).creates.includes(owned));
  write(root,owned,'a new unapproved local edit');const changed=snapshot(root);assert.throws(()=>lifecycle(root,'update'),/Conflict/);assert.deepEqual(snapshot(root),changed);
  const run=spawnSync(process.execPath,[cli,'update','--root',root,'--json'],{encoding:'utf8'});assert.equal(run.status,2);assert.equal(JSON.parse(run.stdout).ok,false);
});

test('exact minimums proceed to planning and report the checked versions [INST-001] [Test-type: Integration] [Case: exact-minimums] [Coverage: positive]',t=>{
  const root=fixture(t),descriptor=Object.getOwnPropertyDescriptor(process.versions,'node');localTool(root);
  try {
    Object.defineProperty(process.versions,'node',{...descriptor,value:'22.12.0'});
    for(const operation of ['init','update']){
      if(operation==='update')init(root,false,false);
      const result=lifecycle(root,operation,true);
      assert.deepEqual(result.compatibility.node,{version:'22.12.0',minimum:'22.12.0'});
      assert.equal(result.compatibility.openspec.version,'2.0.0');assert.equal(result.compatibility.openspec.minimum,'2.0.0');
    }
  } finally { Object.defineProperty(process.versions,'node',descriptor); }
});

test('versions just below the minimums are refused [INST-001] [Test-type: Integration] [Case: below-minimums] [Coverage: negative]',t=>{
  const root=fixture(t);localTool(root,"console.log('1.99.99')");const before=snapshot(root);
  for(const operation of ['init','update'])assert.throws(()=>lifecycle(root,operation,true),/"1\.99\.99" is unsupported.*requires stable OpenSpec 2\.0\.0\+/);
  assert.deepEqual(snapshot(root),before);
});

test('OpenSpec 1.17 is refused with advice to upgrade OpenSpec first [INST-002] [Test-type: Integration] [Case: openspec-1] [Coverage: positive]',t=>{
  const root=fixture(t);localTool(root);init(root,false,false);
  localTool(root,"console.log('1.17.0')");const before=snapshot(root);
  for(const operation of ['init','update'])for(const dry of [true,false])assert.throws(()=>lifecycle(root,operation,dry),/"1\.17\.0" is unsupported.*requires stable OpenSpec 2\.0\.0\+\. Upgrade OpenSpec first/);
  assert.deepEqual(snapshot(root),before);
});

test('a later OpenSpec 2 release is accepted [INST-002] [Test-type: Integration] [Case: openspec-2-later] [Coverage: negative]',t=>{
  const root=fixture(t);localTool(root,"console.log('2.4.1')");
  assert.equal(lifecycle(root,'init',false).compatibility.openspec.version,'2.4.1');
});

test('a changed tool is checked again after an earlier success [INST-004] [Test-type: Integration] [Case: rechecked] [Coverage: positive]',t=>{
  const root=fixture(t);localTool(root);init(root,false,false);
  localTool(root,"console.log('1.17.0')");assert.throws(()=>update(root,true),/unsupported/);
});

test('an unchanged supported tool keeps passing on later runs [INST-004] [Test-type: Integration] [Case: unchanged] [Coverage: negative]',t=>{
  const root=fixture(t);localTool(root);init(root,false,false);
  localTool(root,"console.log('2.4.1')");assert.equal(lifecycle(root,'update',true).compatibility.openspec.version,'2.4.1');
  assert.equal(lifecycle(root,'update',true).compatibility.openspec.version,'2.4.1');
});

test('a supported runtime with a pending journal recovers it [INST-005] [Test-type: Integration] [Case: supported-node-pending-journal] [Coverage: negative]',t=>{
  const root=fixture(t);localTool(root);init(root,false,false);
  write(root,'.automa/transaction.json',JSON.stringify({files:{'docs/authored.md':'recovered'}}));
  assert.equal(lifecycle(root,'update').recoveredTransaction,true);
  assert.equal(fs.readFileSync(path.join(root,'docs/authored.md'),'utf8'),'recovered');
});

test('init writes a documentation README without front matter [INST-010] [Test-type: Integration] [Case: new-readme] [Coverage: positive]',t=>{
  const root=fixture(t);localTool(root);init(root,false,false);
  assert.ok(fs.readFileSync(path.join(root,'docs/README.md'),'utf8').startsWith('# Project documentation\n'));
});

test('init keeps an existing documentation README with a type [INST-010] [Test-type: Integration] [Case: existing-readme] [Coverage: negative]',t=>{
  const root=fixture(t),readme='---\ntype: overview\n---\n# Our docs\n';localTool(root);write(root,'docs/README.md',readme);
  init(root,false,false);
  assert.equal(fs.readFileSync(path.join(root,'docs/README.md'),'utf8'),readme);
});
