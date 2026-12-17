import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const source=fileURLToPath(new URL('../',import.meta.url));
const publishedPackages={
  '0.1.0':'sha512-yYKexy2evtIm+QILxJYjepGUdgSRGK9vRJ6qZddjXgwuu0VCGj9043vuVHilyTILqTvc4Tan6gT2FicSOpliBw==',
  '0.2.0':'sha512-Gf74vXeqlycLNeh+zitfYa1YCcbPIew+A1wY8mj8eDohN5ifYwNy2ovUR/58AnKckbNgpRyxrYrIddxp1kS65A==',
  '0.3.0':'sha512-KCRGbnpA6G3xhQbUOglGmnidtzWYaK4a4dxUYZ/SVaP3+B//6oOeSPSsyJxhrAJ1prmZth6PVpdfeaVeTVMFtg=='
};
const write=(root,file,text)=>{fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});fs.writeFileSync(path.join(root,file),text);};
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');

// Supported routes use the OpenSpec minimum; the 1.17 route shows that update refuses an OpenSpec 1.x project.
const routes=[['0.1.0','2.0.0','positive'],['0.2.0','2.0.0','positive'],['0.3.0','2.0.0','positive'],['0.1.0','1.17.0','negative']];
for(const [publishedVersion,openspecVersion,coverage] of routes)test(`published ${publishedVersion} resources ${coverage==='positive'?'upgrade':'are not upgraded'} with OpenSpec ${openspecVersion} [INST-006] [Test-type: Integration] [Case: published-${publishedVersion.replaceAll('.','')}-openspec-${openspecVersion.replaceAll('.','')}] [Coverage: ${coverage}]`,{timeout:180000},t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'automa-upgrade-consumer-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const npm=process.env.npm_execpath;assert.ok(npm,'Run through npm test');
  const env={...process.env,OPENSPEC_TELEMETRY:'0',CI:'1'};delete env.NODE_TEST_CONTEXT;
  const run=(args,cwd=root)=>{const r=spawnSync(process.execPath,args,{cwd,env,encoding:'utf8',timeout:90000});assert.equal(r.status,0,`${args.join(' ')}\n${r.stdout}\n${r.stderr}`);return r.stdout.trim();};
  const published=path.join(root,'published'),candidate=path.join(root,'candidate'),project=path.join(root,'project');
  for(const p of [published,candidate,project])fs.mkdirSync(p);
  const publishedIntegrity=publishedPackages[publishedVersion];
  const oldPack=JSON.parse(run([npm,'pack',`cliewen-openspec@${publishedVersion}`,'--json','--pack-destination',published]))[0];
  assert.equal(oldPack.integrity,publishedIntegrity,'Published artifact identity must remain immutable');
  const newPack=JSON.parse(run([npm,'pack','--ignore-scripts','--json','--pack-destination',candidate],source))[0];
  write(project,'package.json','{"private":true}');
  run([npm,'install','--ignore-scripts','--no-audit','--no-fund',path.join(published,oldPack.filename),`@fission-ai/openspec@${openspecVersion}`],project);
  const osCli=path.join(project,'node_modules/@fission-ai/openspec/bin/openspec.js'),cliewen=path.join(project,'node_modules/cliewen-openspec/dist/cli.js'),automa=path.join(project,'node_modules/@automation-machine/automa/dist/cli.js');
  const ospec=(...args)=>run([osCli,...args],project),cw=(...args)=>JSON.parse(run([cliewen,...args,'--json'],project)),am=(...args)=>JSON.parse(run([automa,...args,'--json'],project));
  ospec('init','--tools','codex','--no-animation');
  write(project,'openspec/config.yaml','# Preserve this policy\nschema: cliewen-delivery\ncontext: Existing product\n');
  write(project,'docs/README.md','# Original project documentation\n');
  write(project,'docs/decisions/ADR-059-storage.md','# Existing external address\n');
  write(project,'AGENTS.md','Preserve project instructions.\n');
  cw('init');
  write(project,'.cliewen-openspec/config.yaml','# Preserve choices exactly\nfeatures: {planning: false, documentation: false, evidence: false}\nlearnings: {enabled: false}\nac: {capabilities: {sample: EXP}}\n');
  assert.equal(run([cliewen,'ac','next','--capability','sample'],project),'EXP-001');
  for(const workflow of ['delivery','discovery','all']){
    ospec('new','change',`existing-${workflow}`,'--schema',`cliewen-${workflow}`);
    write(project,`openspec/changes/existing-${workflow}/proposal.md`,'# Existing proposal\nPreserve the agreed product scope.\n');
  }
  write(project,'openspec/specs/sample/spec.md','## Purpose\nExisting product behavior.\n\n#### Scenario: Existing identity [EXP-001]\n');
  write(project,'openspec/changes/archive/original-name/decision.md','# Existing historical decision\n');
  write(project,'openspec/changes/archive/original-name/.openspec.yaml','schema: cliewen-delivery\ncreated: 2026-01-01\n');
  const authored=['AGENTS.md','.cliewen-openspec/ac-registry.json','docs/README.md','docs/decisions/ADR-059-storage.md','openspec/specs/sample/spec.md','openspec/changes/archive/original-name/decision.md'];
  for(const workflow of ['delivery','discovery','all'])authored.push(`openspec/changes/existing-${workflow}/proposal.md`);
  const skills=path.join(project,'.agents/skills');
  for(const dir of fs.readdirSync(skills,{withFileTypes:true}))if(dir.isDirectory()&&fs.existsSync(path.join(skills,dir.name,'SKILL.md')))authored.push(`.agents/skills/${dir.name}/SKILL.md`);
  const before=Object.fromEntries(authored.map(f=>[f,hash(path.join(project,f))]));
  run([npm,'install','--ignore-scripts','--no-audit','--no-fund',path.join(candidate,newPack.filename)],project);
  if(coverage==='negative'){
    const refused=spawnSync(process.execPath,[automa,'update','--dry-run','--json'],{cwd:project,env,encoding:'utf8'});
    assert.equal(refused.status,2);assert.match(refused.stdout+refused.stderr,/requires stable OpenSpec 2\.0\.0\+\. Upgrade OpenSpec first/);
    for(const [file,digest]of Object.entries(before))assert.equal(hash(path.join(project,file)),digest,file);
    return;
  }
  const preview=am('update','--dry-run');assert.equal(preview.installedVersion,publishedVersion);assert.equal(preview.targetVersion,newPack.version);
  assert.equal(preview.compatibility.openspec.version,openspecVersion);
  // The update moves the Cliewen installation to Automa in the same transaction.
  assert.ok(preview.creates.includes('.automa/config.yaml')&&preview.creates.includes('.automa/ac-registry.json')&&preview.creates.includes('.automa/ci-inspection.md'));
  assert.ok(preview.deletes.includes('.cliewen-openspec/manifest.json')&&preview.deletes.includes('openspec/schemas/cliewen-delivery/schema.yaml'));
  assert.deepEqual(am('update'),{...preview,dryRun:false});
  assert.equal(fs.existsSync(path.join(project,'.cliewen-openspec')),false);
  const moved=authored.map(file=>file.replace('.cliewen-openspec/','.automa/'));
  for(const [file,digest]of Object.entries(before))assert.equal(hash(path.join(project,file.replace('.cliewen-openspec/','.automa/'))),digest,file);
  for(const workflow of ['delivery','discovery','all'])assert.match(fs.readFileSync(path.join(project,`openspec/changes/existing-${workflow}/.openspec.yaml`),'utf8'),new RegExp(`^schema: automa-${workflow}$`,'m'));
  assert.equal(fs.readFileSync(path.join(project,'openspec/changes/archive/original-name/.openspec.yaml'),'utf8'),'schema: cliewen-delivery\ncreated: 2026-01-01\n');
  // Learning notes became on by default: update turns them on once, changing only that word.
  assert.equal(fs.readFileSync(path.join(project,'.automa/config.yaml'),'utf8'),'# Preserve choices exactly\nfeatures: {planning: false, documentation: false, evidence: false}\nlearnings: {enabled: true}\nac: {capabilities: {sample: EXP}}\n');
  // Update renames the default schema and replaces Cliewen's archive guidance with Automa's; the project's own lines stay as written.
  const openspecConfig=fs.readFileSync(path.join(project,'openspec/config.yaml'),'utf8');
  assert.ok(openspecConfig.startsWith('# Preserve this policy\nschema: automa-delivery\ncontext: Existing product\n'));
  assert.match(openspecConfig,/operations:\n  archive:\n    guidance:\n      - "Automa: /);
  assert.doesNotMatch(openspecConfig,/Cliewen:/);
  assert.deepEqual(am('update','--dry-run').writes,[]);assert.equal(am('check').ok,true);
  for(const workflow of ['delivery','discovery','all']){
    ospec('schema','validate',`automa-${workflow}`);
    const next=JSON.parse(ospec('instructions',workflow==='delivery'?'design':'investigation','--change',`existing-${workflow}`,'--json'));
    assert.ok(next.instruction.length>0);
  }
  assert.equal(run([automa,'ac','next','--capability','sample'],project),'EXP-002');
  // Simulate an older CLI against resources installed by the actual candidate.
  const releaseFile=path.join(project,'node_modules/@automation-machine/automa/dist/release.js');
  const candidateRelease=fs.readFileSync(releaseFile,'utf8');
  assert.ok(candidateRelease.includes(`version = '${newPack.version}'`));
  fs.writeFileSync(releaseFile,candidateRelease.replace(`version = '${newPack.version}'`,"version = '0.1.0'"));
  const downgrade=spawnSync(process.execPath,[automa,'update','--json'],{cwd:project,env,encoding:'utf8'});assert.equal(downgrade.status,2);assert.match(downgrade.stdout,/Unsupported installed version/);
  t.diagnostic(JSON.stringify({node:process.version,platform:process.platform,openspecVersion,publishedIntegrity,publishedSha256:hash(path.join(published,oldPack.filename)),candidateSha256:hash(path.join(candidate,newPack.filename)),preservedFiles:moved.length,actualCandidateVersion:newPack.version,upgradeRoute:`${publishedVersion} -> ${newPack.version}; older CLI rejects candidate resources`}));
});
