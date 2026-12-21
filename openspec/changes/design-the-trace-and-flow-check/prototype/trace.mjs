#!/usr/bin/env node
// Throwaway prototype of the trace model, second version. One record per step of a run, written by a
// command that notes what the repository shows, and a check that replays the records and reconciles
// them with the repository. It is not product code. Unsigned on purpose.
//
// What changed from the first version: a record notes the content of each work path (its Git blob
// hash), not only its name, and the check asks one question of the repository as it is now: is every
// work path that differs from the baseline explained by a record that saw exactly that content? The
// answer does not depend on which commits survive a merge, on the order of integration or on the clone.
//
//   record --change NAME --step HOOK [--by NAME]     a step of a tracked run (HOOK is an OpenSpec hook)
//   direct --why TEXT [--link PATH] [--by NAME]      a direct run: the choice of route and its reason
//   check [--base REV] [--json] [--request FILE]     the range base..HEAD (default base: origin/main)
//   compliance [--json]                              what an existing project lacks
//   baseline                                         mark the commit before Automa was adopted
//   direct --commit REV --why TEXT                   record a direct change after the fact
//   waive --decision ID --why TEXT                   record that a judge lets the findings stand
//   revert --decision ID --why TEXT                  take out what the findings name, and nothing else
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, appendFileSync} from 'node:fs';
import {join} from 'node:path';

const HOOKS = ['change.create.completed', 'change.apply.before', 'change.apply.completed', 'change.archive.before', 'change.archive.completed'];
// TRACE_DIR exists only to test where the trace may live; see run A2 in scripted-runs.sh.
const TRACE = process.env.TRACE_DIR ?? '.automa/trace';
const [command, ...rest] = process.argv.slice(2);
const flags = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[++i];

const git = (...args) => execFileSync('git', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim();
const tryGit = (...args) => { try { return git(...args); } catch { return ''; } };
const sha = text => 'sha256:' + createHash('sha256').update(text).digest('hex');
const lines = text => text.split('\n').map(line => line.trim()).filter(Boolean);
const unquote = path => path.replace(/^"|"$/g, '');

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap(name => {
    const path = `${dir}/${name}`;
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

// Where a change is now: OpenSpec moves the folder on archive, which is the only trace OpenSpec leaves.
function changeFolder(change) {
  if (existsSync(`openspec/changes/${change}`)) return {state: 'active', path: `openspec/changes/${change}`};
  const archive = 'openspec/changes/archive';
  const hit = existsSync(archive) ? readdirSync(archive).find(name => name.replace(/^\d{4}-\d{2}-\d{2}-/, '') === change) : undefined;
  return hit ? {state: 'archived', path: `${archive}/${hit}`} : {state: 'absent', path: null};
}

// The judge steps are Automa's existing decision records; the latest request per point counts.
function decisions(change) {
  const dir = '.automa/decisions';
  const answer = point => {
    if (!existsSync(dir)) return null;
    const files = readdirSync(dir).filter(name => new RegExp(`^${change}-${point}(-\\d+)?\\.yaml$`).test(name));
    const latest = files.sort((a, b) => (Number(a.match(/-(\d+)\.yaml$/)?.[1] ?? 1)) - (Number(b.match(/-(\d+)\.yaml$/)?.[1] ?? 1))).pop();
    if (!latest) return null;
    return readFileSync(`${dir}/${latest}`, 'utf8').match(/^answer:\r?\n(?:  .*\r?\n)*?  option: (\S+)/m)?.[1] ?? 'pending';
  };
  const candidate = () => { if (!existsSync(dir)) return null; const files = readdirSync(dir).filter(name => new RegExp(`^${change}-accept-change(-\\d+)?\\.yaml$`).test(name)).sort(); const text = files.length ? readFileSync(`${dir}/${files.pop()}`, 'utf8') : ''; return text.match(/^  candidate: (\S+)/m)?.[1] ?? null; };
  return {plan: answer('approve-proposal'), acceptance: answer('accept-change'), candidate: candidate()};
}

const base = () => flags.base && flags.base !== true ? flags.base : (tryGit('merge-base', 'HEAD', 'origin/main') || tryGit('rev-parse', 'origin/main'));
const outside = path => !path.startsWith(`${TRACE}/`);
// One classification, used by the record and by the check. Work is what the project owns. The rest is
// the trace, Automa's bookkeeping, files Automa installed (named in its manifest) and change folders.
// A file Automa installed is managed only while its content is what the manifest says; edited by hand it is work.
const managed = () => { try { return JSON.parse(readFileSync('.automa/manifest.json', 'utf8')).files ?? {}; } catch { return {}; } };
let managedFiles;
function kind(path) {
  if (path.startsWith(`${TRACE}/`)) return 'trace';
  if (path.startsWith('.automa/decisions/') || path.startsWith('.automa/reviews/')) return 'bookkeeping';
  if (path === '.automa/manifest.json') return 'managed';
  const digest = (managedFiles ??= managed())[path];
  if (digest && (!existsSync(path) || createHash('sha256').update(readFileSync(path)).digest('hex') === digest)) return 'managed';
  if (path.startsWith('openspec/changes/')) return 'change';
  return 'work';
}
const isWork = path => kind(path) === 'work';
const blob = path => existsSync(path) ? git('hash-object', '--', path) : null;
const at = (commit, path) => tryGit('rev-parse', '--verify', '--quiet', `${commit}:${path}`) || null;

// What the command sees, never what the actor says: committed changes since the integration branch plus the working tree.
function observe(change) {
  const committed = lines(tryGit('diff', '--name-only', '--no-renames', `${base()}..HEAD`));
  const working = lines(tryGit('status', '--porcelain', '--untracked-files=all')).map(line => unquote(line.slice(line.indexOf(' ', 1) + 1).split(' -> ').pop().trim()));
  // For each work path that differs from the integration branch: the content it has right now, or null when it is gone.
  // `from` is what the path held on the integration branch, so the check can tell what this run built on.
  const changed = [...new Set([...committed, ...working])].filter(isWork).sort();
  const observed = {head: tryGit('rev-parse', 'HEAD'), base: base(), paths: Object.fromEntries(changed.map(path => [path, blob(path)])), from: Object.fromEntries(changed.map(path => [path, at(base(), path)]))};
  if (!change) return observed;
  const folder = changeFolder(change);
  const files = folder.path ? walk(folder.path) : [];
  const tasks = folder.path && existsSync(`${folder.path}/tasks.md`) ? readFileSync(`${folder.path}/tasks.md`, 'utf8') : '';
  return {...observed,
    change: {state: folder.state, path: folder.path, digest: sha(files.map(file => file.slice(folder.path.length) + sha(readFileSync(file))).join('\n')), proposal: files.some(file => file.endsWith('/proposal.md'))},
    tasks: {done: (tasks.match(/^\s*- \[x\]/gim) ?? []).length, open: (tasks.match(/^\s*- \[ \]/gm) ?? []).length},
    decisions: decisions(change)};
}

// The digest of a change folder as it is in a commit: the same rule as for the working tree, so the two compare.
function digestAt(commit, folder) {
  const files = lines(tryGit('ls-tree', '-r', '--name-only', commit, '--', folder)).sort();
  return sha(files.map(file => file.slice(folder.length) + sha(execFileSync('git', ['show', `${commit}:${file}`]))).join('\n'));
}

const read = run => existsSync(`${TRACE}/${run}.jsonl`) ? lines(readFileSync(`${TRACE}/${run}.jsonl`, 'utf8')) : [];

function append(run, record) {
  mkdirSync(TRACE, {recursive: true});
  const previous = read(run).pop();
  const full = {v: 1, run, ...record, at: new Date().toISOString(), by: flags.by && flags.by !== true ? flags.by : tryGit('config', 'user.name'), prev: previous ? sha(previous) : null};
  appendFileSync(`${TRACE}/${run}.jsonl`, JSON.stringify(full) + '\n');
  return full;
}

function record() {
  const {change, step} = flags;
  if (!change || change === true || !HOOKS.includes(step)) throw new Error(`Usage: record --change NAME --step ${HOOKS.join('|')}`);
  const observed = observe(change);
  // Apply may not start on a plan that is not approved. OpenSpec hands out this hook before the schema's own
  // approval check, so the command refuses here and writes nothing.
  if (step === 'change.apply.before' && observed.change.path && existsSync(`${observed.change.path}/tasks.md`) && observed.decisions.plan !== 'approve') {
    console.log(`The plan of ${change} is not approved (${observed.decisions.plan ?? 'no request yet'}). Ask the judge to approve it and stop; nothing was recorded.`);
    process.exitCode = 3; return;
  }
  const written = append(change, {route: 'tracked', step, observed});
  console.log(`Recorded ${step} for ${change}: change ${written.observed.change.state}, plan ${written.observed.decisions.plan ?? 'not requested'}, acceptance ${written.observed.decisions.acceptance ?? 'not requested'}.`);
}

function direct() {
  if (!flags.why || flags.why === true) throw new Error('Usage: direct --why TEXT [--link PATH]. The reason is what makes the direct route a recorded choice.');
  // A direct change has no order to protect, so its record may also be written after the fact, for one commit.
  const late = flags.commit && flags.commit !== true ? git('rev-parse', flags.commit) : null;
  const touched = late ? lines(git('diff', '--name-only', '--no-renames', `${late}~1`, late)).filter(isWork).sort() : [];
  const observed = late ? {head: late, base: git('rev-parse', `${late}~1`), late: true, paths: Object.fromEntries(touched.map(path => [path, at(late, path)])), from: Object.fromEntries(touched.map(path => [path, at(`${late}~1`, path)]))} : observe();
  if (!Object.keys(observed.paths).length) throw new Error('Nothing has changed. Make the change first, then record it, then commit both together.');
  const run = `direct-${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}-${sha(JSON.stringify(observed.paths) + flags.why).slice(7, 13)}`;
  append(run, {route: 'direct', step: 'direct', why: flags.why, links: flags.link && flags.link !== true ? [flags.link] : [], observed});
  console.log(`Recorded the direct run ${run} for ${Object.keys(observed.paths).length} path(s). Commit ${TRACE}/${run}.jsonl with the change.`);
}

// A waiver is a record too: it notes the content the judge let stand and the decision that did. Because it is
// in the trace, every clone sees it, and a later check does not report the same paths again.
function waive() {
  if (!flags.decision || flags.decision === true || !flags.why || flags.why === true) throw new Error('Usage: waive --decision ID --why TEXT');
  const report = inspect();
  const paths = Object.fromEntries(report.unexplained.map(path => [path, tryGit('rev-parse', '--verify', '--quiet', `HEAD:${path}`) || null]));
  append(`waiver-${flags.decision}`, {route: 'waiver', step: 'waiver', decision: flags.decision, why: flags.why, findings: report.findings.map(f => f.code), observed: {head: tryGit('rev-parse', 'HEAD'), paths}});
  console.log(`Recorded the waiver for ${Object.keys(paths).length} path(s) and ${report.findings.length} finding(s).`);
}

// Revert takes out what the findings name and nothing else: each unexplained path goes back to the last content
// that a record saw, or to what it was before Automa. The decision is noted as a record without paths.
function revert() {
  if (!flags.decision || flags.decision === true || !flags.why || flags.why === true) throw new Error('Usage: revert --decision ID --why TEXT');
  const report = inspect();
  for (const path of report.unexplained) {
    const history = lines(tryGit('log', '--format=%H', '--', path));
    const good = history.find(commit => report.explains(path, at(commit, path))) ?? report.start;
    if (at(good, path)) git('checkout', good, '--', path); else tryGit('rm', '-q', '-f', '--', path);
  }
  append(`revert-${flags.decision}`, {route: 'revert', step: 'revert', decision: flags.decision, why: flags.why, reverted: report.unexplained, observed: {head: tryGit('rev-parse', 'HEAD'), paths: {}}});
  console.log(`Took out ${report.unexplained.length} path(s): ${report.unexplained.join(', ')}.`);
}

function chainFindings(run, raw) {
  return raw.flatMap((line, index) => {
    const expected = index ? sha(raw[index - 1]) : null;
    return JSON.parse(line).prev === expected ? [] : [{code: 'trace-edited', run, detail: `Record ${index + 1} does not follow the record before it.`}];
  });
}

function checkTracked(change, findings) {
  const raw = read(change);
  const folder = changeFolder(change);
  const now = decisions(change);
  const add = (code, detail) => findings.push({code, run: change, detail});
  if (!raw.length) add('change-without-trace', `The change ${change} is ${folder.state} in the repository and has no trace.`);
  findings.push(...chainFindings(change, raw));
  const records = raw.map(line => JSON.parse(line));
  const steps = records.map(entry => entry.step);
  // Replay: the hooks must appear in OpenSpec's order; apply may repeat.
  let position = 0;
  for (const step of steps) {
    const index = HOOKS.indexOf(step);
    if (index < position && !(step === 'change.apply.before' && position === 2)) add('step-out-of-order', `${step} was recorded after ${HOOKS[position]}.`);
    position = index < position ? index : Math.max(position, index);
  }
  const required = folder.state === 'archived' ? HOOKS : HOOKS.slice(0, position + 1);
  for (const hook of required) if (raw.length && !steps.includes(hook)) add('step-missing', `No record of ${hook}.`);
  const first = step => records.find(entry => entry.step === step);
  const last = step => records.filter(entry => entry.step === step).pop();
  const starting = first('change.apply.before');
  if (starting && starting.observed.decisions.plan !== 'approve') add('apply-before-plan-approval', 'Implementation started while the plan was not approved.');
  // A record written late would hide work done before the judge answered, so the first apply record must see no work yet.
  // Planning may write documentation, such as a decision record for a choice made while planning, and settings.
  // Anything else that changed before apply started is implementation done before the plan was approved.
  const docsRoot = (existsSync('.automa/config.yaml') ? readFileSync('.automa/config.yaml', 'utf8').match(/^docsRoot:\s*(\S+)/m)?.[1] : null) ?? 'docs';
  const early = Object.keys(starting?.observed.paths ?? {}).filter(path => !path.startsWith('.automa/') && !path.startsWith(`${docsRoot}/`));
  if (early.length) add('work-before-apply', `${early.length} path(s) had changed before implementation was recorded as started: ${early.slice(0, 3).join(', ')}.`);
  const archiving = last('change.archive.before');
  if (archiving && archiving.observed.decisions.acceptance !== 'accept') add('archive-before-acceptance', 'The archive started while the result was not accepted.');
  if (archiving && archiving.observed.tasks.open) add('archive-with-open-tasks', `${archiving.observed.tasks.open} task(s) were open when the archive started.`);
  // What the judge accepted is the change folder in the accepted commit. The archive merges its spec changes,
  // so the folder must still be what was accepted when the archive starts.
  const accepted = archiving?.observed.decisions.candidate;
  if (archiving && accepted && archiving.observed.change.state === 'active' && digestAt(accepted, archiving.observed.change.path) !== archiving.observed.change.digest)
    add('change-edited-after-acceptance', 'The change folder was edited after the judge accepted it and before the archive.');
  // Reconcile: what the repository shows must have its record, whatever the trace says.
  if (folder.state === 'archived' && now.acceptance !== 'accept') add('archived-without-acceptance', `The change is archived and its acceptance is ${now.acceptance ?? 'not requested'}.`);
  if (folder.state === 'archived' && now.plan !== 'approve') add('archived-without-plan-approval', `The change is archived and its plan approval is ${now.plan ?? 'not requested'}.`);
  if (folder.state === 'active' && steps.includes('change.archive.completed')) add('trace-ahead-of-repository', 'The trace records an archive and the change is still active.');
  if (folder.path && !existsSync(`${folder.path}/proposal.md`)) add('no-reason', 'The change has no proposal, so nothing says why it happened.');
  if (folder.state !== 'archived') add('run-incomplete', `The change is ${folder.state}; the run has not reached the archive.`);
  return records;
}

function check() {
  const report = inspect();
  if (flags.request && flags.request !== true && report.findings.length) writeFileSync(flags.request, requestBody(report));
  if (flags.json) console.log(JSON.stringify({...report, explains: undefined}, null, 2));
  else {
    console.log(`${report.ready ? 'PASS' : 'FAIL'} flow check ${report.base.slice(0, 7)}..${report.candidate.slice(0, 7)}; runs: ${report.runs.join(', ') || 'none'}`);
    for (const finding of report.findings) console.log(`  ${finding.code}${finding.run ? ` [${finding.run}]` : ''}: ${finding.detail}`);
  }
  process.exitCode = report.findings.some(finding => finding.code !== 'run-incomplete') ? 1 : report.ready ? 0 : 2;
}

function inspect() {
  const from = base();
  if (!from || !tryGit('rev-parse', '--verify', `${from}^{commit}`)) throw new Error('The base revision does not exist. Pass --base REV.');
  const changed = lines(tryGit('diff', '--name-only', '--no-renames', `${from}..HEAD`));
  const findings = [];
  const runs = new Map();
  const changes = new Set();
  const recorded = new Set();
  for (const path of changed) {
    const trace = path.startsWith(`${TRACE}/`) ? path.slice(TRACE.length + 1).match(/^(.+)\.jsonl$/)?.[1] : undefined;
    const active = path.match(/^openspec\/changes\/(?!archive\/)([^/]+)\//)?.[1];
    const archived = path.match(/^openspec\/changes\/archive\/\d{4}-\d{2}-\d{2}-([^/]+)\//)?.[1];
    if (trace) recorded.add(trace);
    if (trace && !/^(direct|waiver|revert)-/.test(trace)) changes.add(trace);
    if (trace?.startsWith('direct-')) runs.set(trace, null);
    if (active ?? archived) changes.add(active ?? archived);
  }
  for (const change of changes) {
    // Records from before the range say nothing about work in the range.
    if (recorded.has(change)) runs.set(change, checkTracked(change, findings));
    else {
      if (read(change).length) findings.push({code: 'change-edited-outside-run', run: change, detail: `Files of the change ${change} changed in this range and its trace did not.`});
      checkTracked(change, findings); // still reconcile the repository; its old records explain no work here
    }
  }
  for (const [run, records] of runs) {
    if (records) continue;
    const raw = read(run);
    findings.push(...chainFindings(run, raw));
    const entries = raw.map(line => JSON.parse(line));
    runs.set(run, entries);
    if (!entries[0]?.why?.trim()) findings.push({code: 'no-reason', run, detail: 'The direct run does not say why the change was made.'});
  }
  // The state of the repository: every work path that differs from the baseline must have the content
  // that some record saw. This reads all records, not only those in the range.
  const start = existsSync(`${TRACE}/baseline`) ? readFileSync(`${TRACE}/baseline`, 'utf8').trim() : null;
  if (!start) findings.push({code: 'no-baseline', run: null, detail: `${TRACE}/baseline is missing, so the check cannot tell work from history before Automa.`});
  const seen = new Map(), built = [], unexplained = [];
  for (const file of existsSync(TRACE) ? readdirSync(TRACE).filter(name => name.endsWith('.jsonl')) : [])
    for (const line of lines(readFileSync(`${TRACE}/${file}`, 'utf8'))) { let entry; try { entry = JSON.parse(line); } catch { continue; }
      for (const [path, hash] of Object.entries(entry.observed?.paths ?? {})) (seen.get(path) ?? seen.set(path, new Set()).get(path)).add(hash);
      for (const [path, hash] of Object.entries(entry.observed?.from ?? {})) built.push({run: entry.run, path, hash}); }
  const explains = (path, hash) => (seen.get(path)?.has(hash) ?? false) || (start !== null && hash === at(start, path));
  for (const path of start ? lines(tryGit('diff', '--name-only', '--no-renames', `${start}..HEAD`)).filter(isWork) : [])
    if (!explains(path, at('HEAD', path))) unexplained.push(path);
  if (unexplained.length) findings.push({code: 'unexplained-work', run: null, detail: `${unexplained.length} path(s) hold content that no record saw: ${unexplained.slice(0, 6).join(', ')}${unexplained.length > 6 ? ', ...' : ''}.`});
  // A run may only build on content that is itself explained. Otherwise an edit without a record would hide
  // inside the next recorded change to the same path.
  const shaky = [...new Set(built.filter(entry => !explains(entry.path, entry.hash)).map(entry => `${entry.path} (${entry.run})`))];
  if (shaky.length) findings.push({code: 'built-on-unexplained', run: null, detail: `${shaky.length} recorded change(s) started from content that no record saw: ${shaky.slice(0, 6).join(', ')}.`});
  return {base: from, start, candidate: tryGit('rev-parse', 'HEAD'), runs: [...runs.keys()], ready: !findings.length, findings, unexplained, explains};
}

// A judge decides from structured input: the findings become the body of a decision request.
function requestBody(report) {
  const quote = text => JSON.stringify(text);
  return ['title: ' + quote(`Decide on ${report.findings.length} flow finding(s) in ${report.base.slice(0, 7)}..${report.candidate.slice(0, 7)}`),
    'question: "The flow check found steps that were skipped or work that no run recorded. What should happen?"',
    'options:',
    '  - {id: repair, effect: "The actor completes the missing steps or records, and the check runs again."}',
    '  - {id: waive, effect: "The work stands as it is. Your reason is recorded with the findings."}',
    '  - {id: revert, effect: "The actor removes the work from the integration branch."}',
    'evidence:', ...report.findings.map(finding => '  - ' + quote(`${finding.code}${finding.run ? ` [${finding.run}]` : ''}: ${finding.detail}`)),
    'risks:', '  - "The check compares records, decisions and paths. It does not judge whether the work is correct."',
    'recommendation: {option: repair, reason: "A repaired run keeps the record of why the change happened."}',
    'requestedBy: flow-check', ''].join('\n');
}

function compliance() {
  const root = (existsSync('.automa/config.yaml') ? readFileSync('.automa/config.yaml', 'utf8').match(/^docsRoot:\s*(\S+)/m)?.[1] : null) ?? 'docs';
  const items = [
    ['openspec', existsSync('openspec/config.yaml'), 'The change engine is installed.'],
    ['automa', existsSync('.automa/manifest.json'), 'Automa is installed.'],
    ['lifecycle', existsSync('openspec/config.yaml') && /^lifecycle:/m.test(readFileSync('openspec/config.yaml', 'utf8')), 'The trace is attached to the lifecycle hooks of the change engine.'],
    ['vision', existsSync(`${root}/vision.md`), `${root}/vision.md states what the product is for.`],
    ['goals', walk(`${root}/goals`).length > 0, `${root}/goals/ holds at least one goal.`],
    ['decisions', existsSync(`${root}/decisions`), `${root}/decisions/ holds the decision records.`],
    ['specs', [...walk(`${root}/specs`), ...walk('openspec/specs')].some(file => file.endsWith('.md')), 'At least one accepted spec describes current behavior.'],
  ].map(([id, present, meaning]) => ({id, present, meaning}));
  const missing = items.filter(item => !item.present);
  if (flags.json) console.log(JSON.stringify({docsRoot: root, compliant: !missing.length, items}, null, 2));
  else { console.log(missing.length ? `Missing ${missing.length} of ${items.length}:` : `All ${items.length} present.`); for (const item of missing) console.log(`  ${item.id}: ${item.meaning}`); }
  process.exitCode = missing.length ? 1 : 0;
}

try {
  const baseline = () => { mkdirSync(TRACE, {recursive: true}); writeFileSync(`${TRACE}/baseline`, git('rev-parse', 'HEAD') + '\n'); console.log(`Baseline: ${git('rev-parse', '--short', 'HEAD')}. Work before it needs no record.`); };
  const run = {record, direct, check, compliance, baseline, waive, revert}[command];
  if (!run) throw new Error('Commands: record, direct, check, compliance, baseline, waive, revert');
  run();
} catch (error) { console.error(error.message); process.exitCode = 64; }
