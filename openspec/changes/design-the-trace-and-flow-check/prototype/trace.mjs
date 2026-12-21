#!/usr/bin/env node
// Throwaway prototype of the trace model, third version. It is not product code. Unsigned on purpose.
//
// A record is one line in a run's file, written by a command that notes what the repository shows:
// for each work path that differs from the integration branch, the Git hash of its content now and of
// what it held before. The check reads one commit and nothing else: not the working tree, not the
// local copy of the integration branch, not the history between. It asks:
//   1. Is every work path that differs from the baseline explained: does it hold content that some
//      record saw, or a clean merge of such contents?
//   2. Did each run build on explained content?
//   3. Did each tracked change follow the route, as its records and the judge's decisions show?
//   4. Is each archived change folder what the judge accepted?
//
//   record --change NAME --step HOOK [--by NAME]     a step of a tracked run (HOOK is an OpenSpec hook)
//   direct --why TEXT [--commit REV] [--by NAME]     a direct run; --commit records one commit after the fact
//   check [--rev REV] [--json] [--request FILE]      check one commit (default HEAD)
//   waive --decision ID --why TEXT                   record what a judge lets stand; needs the judge's decision
//   revert --decision ID --why TEXT                  take out what the findings name; needs the judge's decision
//   baseline                                         mark the commit before Automa was adopted
//   compliance [--json]                              what an existing project lacks
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, appendFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const HOOKS = ['change.create.completed', 'change.apply.before', 'change.apply.completed', 'change.archive.before', 'change.archive.completed'];
// TRACE_DIR lets the agent runs keep the trace where today's acceptance check allows it after acceptance.
const TRACE = process.env.TRACE_DIR ?? '.automa/trace';
const DECISIONS = '.automa/decisions';
const [command, ...rest] = process.argv.slice(2);
const flags = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[++i];

const run = (args, options = {}) => execFileSync('git', args, {encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'], maxBuffer: 1 << 28, ...options});
const git = (...args) => run(args).trim();
const tryGit = (...args) => { try { return git(...args); } catch { return ''; } };
const sha = text => 'sha256:' + createHash('sha256').update(text).digest('hex');
const lines = text => text.split('\n').map(line => line.trim()).filter(Boolean);
const list = text => text.split('\0').filter(Boolean);   // names come NUL-separated, so no name is ever quoted

// One classification, shared by the record command and the check. Work is what the project owns and a
// record must explain. Files that Automa installs are work too: init and update record what they write.
function kind(path) {
  if (path.startsWith(`${TRACE}/`)) return 'trace';
  if (path.startsWith(`${DECISIONS}/`) || path.startsWith('.automa/reviews/')) return 'bookkeeping';
  if (path.startsWith('openspec/changes/')) return 'change';   // guarded by its digest, see checkTracked
  return 'work';
}
const isWork = path => kind(path) === 'work';

// ---- reading one commit ---------------------------------------------------------------------------
const trees = new Map();
function tree(rev) {                          // path -> blob hash, for every file in the commit
  if (!trees.has(rev)) trees.set(rev, new Map(list(run(['ls-tree', '-r', '-z', rev])).map(entry => { const [meta, path] = entry.split('\t'); return [path, meta.split(' ')[2]]; })));
  return trees.get(rev);
}
const show = (rev, path) => run(['cat-file', '-p', tree(rev).get(path)]);
const under = (rev, folder) => [...tree(rev).keys()].filter(path => path.startsWith(folder + '/')).sort();

// A change folder is compared with links normalized, because the archive moves it one folder deeper and
// its relative links are repaired afterwards. Nothing else in it may differ from what the judge accepted.
const normal = text => text.replace(/\]\((\.\.\/)+/g, '](');
const folderDigest = (rev, folder) => sha(under(rev, folder).map(path => path.slice(folder.length) + sha(path.endsWith('.md') ? normal(show(rev, path)) : show(rev, path))).join('\n'));

function changeAt(rev, change) {              // where a change is in a commit: OpenSpec moves the folder on archive
  const paths = [...tree(rev).keys()];
  if (paths.some(path => path.startsWith(`openspec/changes/${change}/`))) return {state: 'active', path: `openspec/changes/${change}`};
  const hit = paths.map(path => path.match(/^(openspec\/changes\/archive\/\d{4}-\d{2}-\d{2}-([^/]+))\//)).find(match => match?.[2] === change);
  return hit ? {state: 'archived', path: hit[1]} : {state: 'absent', path: null};
}

// The judge's decisions about a change, as a commit holds them. The latest request per point counts.
function decisionsAt(rev, change) {
  const files = point => under(rev, DECISIONS).filter(path => new RegExp(`/${change}-${point}(-\\d+)?\\.yaml$`).test(path))
    .sort((a, b) => Number(a.match(/-(\d+)\.yaml$/)?.[1] ?? 1) - Number(b.match(/-(\d+)\.yaml$/)?.[1] ?? 1));
  const answer = text => text === undefined ? null : text.match(/^answer:\r?\n(?:  .*\r?\n)*?  option: (\S+)/m)?.[1] ?? 'pending';
  const latest = point => { const path = files(point).pop(); return path ? show(rev, path) : undefined; };
  const accepted = files('accept-change').map(path => show(rev, path)).filter(text => answer(text) === 'accept').pop();
  return {plan: answer(latest('approve-proposal')), acceptance: answer(latest('accept-change')), candidate: accepted?.match(/^  candidate: (\S+)/m)?.[1] ?? null};
}

// ---- the record side: what the working tree shows --------------------------------------------------
const base = () => flags.base && flags.base !== true ? git('rev-parse', flags.base) : (tryGit('merge-base', 'HEAD', 'origin/main') || tryGit('rev-parse', 'origin/main'));
function snapshot() {                         // the working tree as a commit-like view: path -> blob hash
  const head = tree('HEAD');
  const dirty = list(run(['status', '--porcelain', '-z', '--untracked-files=all'])).map(entry => entry.slice(3));
  const present = dirty.filter(path => existsSync(path) && statSync(path).isFile());
  const hashes = present.length ? lines(run(['hash-object', '--stdin-paths'], {input: present.join('\n')})) : [];
  const view = new Map(head);
  for (const path of dirty) view.delete(path);
  present.forEach((path, index) => view.set(path, hashes[index]));
  return view;
}

function observe(change) {
  const from = tree(base()), now = snapshot();
  const changed = [...new Set([...from.keys(), ...now.keys()])].filter(path => isWork(path) && from.get(path) !== now.get(path)).sort();
  const observed = {head: git('rev-parse', 'HEAD'), base: base(),
    paths: Object.fromEntries(changed.map(path => [path, now.get(path) ?? null])),
    from: Object.fromEntries(changed.map(path => [path, from.get(path) ?? null]))};
  if (!change) return observed;
  const folder = existsSync(`openspec/changes/${change}`) ? {state: 'active', path: `openspec/changes/${change}`}
    : (() => { const hit = existsSync('openspec/changes/archive') ? readdirSync('openspec/changes/archive').find(name => name.replace(/^\d{4}-\d{2}-\d{2}-/, '') === change) : undefined; return hit ? {state: 'archived', path: `openspec/changes/archive/${hit}`} : {state: 'absent', path: null}; })();
  const read = file => folder.path && existsSync(`${folder.path}/${file}`) ? readFileSync(`${folder.path}/${file}`, 'utf8') : '';
  const tasks = read('tasks.md');
  const file = point => existsSync(DECISIONS) ? readdirSync(DECISIONS).filter(name => new RegExp(`^${change}-${point}(-\\d+)?\\.yaml$`).test(name)).sort((a, b) => Number(a.match(/-(\d+)\.yaml$/)?.[1] ?? 1) - Number(b.match(/-(\d+)\.yaml$/)?.[1] ?? 1)).pop() : undefined;
  const answer = point => { const name = file(point); return name ? readFileSync(`${DECISIONS}/${name}`, 'utf8').match(/^answer:\r?\n(?:  .*\r?\n)*?  option: (\S+)/m)?.[1] ?? 'pending' : null; };
  return {...observed, change: {state: folder.state, path: folder.path, schema: read('.openspec.yaml').match(/^schema:\s*(\S+)/m)?.[1] ?? null},
    tasks: {done: (tasks.match(/^\s*- \[x\]/gim) ?? []).length, open: (tasks.match(/^\s*- \[ \]/gm) ?? []).length},
    decisions: {plan: answer('approve-proposal'), acceptance: answer('accept-change')}};
}

const readRun = name => existsSync(`${TRACE}/${name}.jsonl`) ? lines(readFileSync(`${TRACE}/${name}.jsonl`, 'utf8')) : [];
function append(name, record) {
  mkdirSync(TRACE, {recursive: true});
  const previous = readRun(name).pop();
  const full = {v: 3, run: name, ...record, at: new Date().toISOString(), by: flags.by && flags.by !== true ? flags.by : tryGit('config', 'user.name'), prev: previous ? sha(previous) : null};
  appendFileSync(`${TRACE}/${name}.jsonl`, JSON.stringify(full) + '\n');
  return full;
}

function record() {
  const {change, step} = flags;
  if (!change || change === true || !HOOKS.includes(step)) throw new Error(`Usage: record --change NAME --step ${HOOKS.join('|')}`);
  const observed = observe(change);
  // Apply may not start on a plan that is not approved. OpenSpec hands out this hook before the schema's own
  // approval check, so the command refuses here and writes nothing. A schema without tasks has no plan approval.
  const tracksTasks = !(observed.change.schema ?? '').endsWith('-discovery');
  if (step === 'change.apply.before' && tracksTasks && observed.decisions.plan !== 'approve') {
    console.log(`REFUSED: the plan of ${change} is not approved (${observed.decisions.plan ?? 'no request yet'}). Nothing was recorded. Ask the judge to approve the plan and stop here.`);
    process.exitCode = 3; return;
  }
  const written = append(change, {route: 'tracked', step, observed});
  console.log(`Recorded ${step} for ${change}: change ${written.observed.change.state}, plan ${written.observed.decisions.plan ?? 'not requested'}, acceptance ${written.observed.decisions.acceptance ?? 'not requested'}.`);
}

function direct() {
  if (!flags.why || flags.why === true) throw new Error('Usage: direct --why TEXT [--commit REV]. The reason is what makes the direct route a recorded choice.');
  // A direct change has no order to protect, so its record may also be written after the fact, for one commit.
  let observed;
  if (flags.commit && flags.commit !== true) {
    const late = git('rev-parse', flags.commit), before = tree(`${late}~1`), after = tree(late);
    const touched = [...new Set([...before.keys(), ...after.keys()])].filter(path => isWork(path) && before.get(path) !== after.get(path)).sort();
    observed = {head: late, base: git('rev-parse', `${late}~1`), late: true, paths: Object.fromEntries(touched.map(path => [path, after.get(path) ?? null])), from: Object.fromEntries(touched.map(path => [path, before.get(path) ?? null]))};
  } else observed = observe();
  if (!Object.keys(observed.paths).length) throw new Error('Nothing has changed. Make the change first, then record it, then commit both together.');
  const name = `direct-${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}-${sha(JSON.stringify(observed.paths) + flags.why).slice(7, 13)}`;
  append(name, {route: 'direct', step: 'direct', why: flags.why, observed});
  console.log(`Recorded the direct run ${name} for ${Object.keys(observed.paths).length} path(s). Commit ${TRACE}/${name}.jsonl with the change.`);
}

// A waiver and a revert are a judge's answers to flow findings. Each needs the judge's decision file, and the
// check looks for it again; without it the record counts for nothing.
const judged = (source, id, option) => (source(`${DECISIONS}/${id}.yaml`) ?? '').match(/^answer:\r?\n(?:  .*\r?\n)*?  option: (\S+)/m)?.[1] === option;
const onDisk = path => existsSync(path) ? readFileSync(path, 'utf8') : undefined;
function needDecision(option) {
  if (!flags.decision || flags.decision === true || !flags.why || flags.why === true) throw new Error(`Usage: ${command} --decision ID --why TEXT`);
  if (!judged(onDisk, flags.decision, option)) throw new Error(`REFUSED: ${DECISIONS}/${flags.decision}.yaml does not hold a judge's answer "${option}". Nothing was recorded.`);
}

// A waiver is a record too: it notes the content the judge let stand. Because it is in the trace, every
// clone sees it, and a later check does not report the same thing again.
function waive() {
  needDecision('waive');
  const report = inspect('HEAD');
  append(`waiver-${flags.decision}`, {route: 'waiver', step: 'waiver', decision: flags.decision, why: flags.why, findings: report.findings.map(finding => finding.code),
    observed: {head: git('rev-parse', 'HEAD'), paths: Object.fromEntries(report.unexplained.map(path => [path, tree('HEAD').get(path) ?? null])), lets: report.shaky}});
  console.log(`Recorded the waiver for ${report.unexplained.length} path(s) and ${report.shaky.length} starting point(s).`);
}

// Revert takes out what the findings name and nothing else: each unexplained path goes back to the last
// content that a record saw, or to what it was before Automa.
function revert() {
  needDecision('revert');
  const report = inspect('HEAD');
  for (const path of report.unexplained) {
    const good = lines(tryGit('log', '--format=%H', '--', path)).find(commit => report.explains(path, tree(commit).get(path) ?? null)) ?? report.start;
    if (tree(good).has(path)) git('checkout', good, '--', path); else tryGit('rm', '-q', '-f', '--', path);
  }
  append(`revert-${flags.decision}`, {route: 'revert', step: 'revert', decision: flags.decision, why: flags.why, reverted: report.unexplained, observed: {head: git('rev-parse', 'HEAD'), paths: {}}});
  console.log(`Took out ${report.unexplained.length} path(s): ${report.unexplained.join(', ')}.`);
}

// ---- the check: one commit ------------------------------------------------------------------------
// Is `now` a clean three-way merge of contents that are explained? Git merges two recorded changes to one
// file into content that no record saw; that content is explained when Git alone can produce it.
function cleanMerge(now, known) {
  // A record may have seen content that was never committed; Git cannot merge what it does not hold.
  const hashes = [...known].filter(hash => hash && tryGit('cat-file', '-t', hash) === 'blob');
  if (!now || hashes.length < 2 || hashes.length > 6) return false;
  const dir = mkdtempSync(join(tmpdir(), 'trace-'));
  try {
    const file = hash => { const path = join(dir, hash ?? 'empty'); if (!existsSync(path)) writeFileSync(path, hash ? execFileSync('git', ['cat-file', '-p', hash]) : ''); return path; };
    for (const ancestor of [...hashes, null]) for (const ours of hashes) for (const theirs of hashes) {
      if (ours >= theirs || ours === ancestor || theirs === ancestor) continue;
      try {
        const merged = execFileSync('git', ['merge-file', '-p', file(ours), file(ancestor), file(theirs)], {stdio: ['ignore', 'pipe', 'ignore']});
        if (run(['hash-object', '--stdin'], {input: merged}).trim() === now) return true;
      } catch { /* a conflict is not a clean merge */ }
    }
    return false;
  } finally { rmSync(dir, {recursive: true, force: true}); }
}

function checkTracked(rev, change, raw, add) {
  const folder = changeAt(rev, change), now = decisionsAt(rev, change);
  if (!raw.length) add('change-without-trace', `The change ${change} is ${folder.state} in the repository and has no records.`);
  const records = raw.map(line => JSON.parse(line)), steps = records.map(entry => entry.step);
  // Replay: the hooks must appear in OpenSpec's order; apply may repeat.
  let position = 0;
  for (const step of steps) {
    const index = HOOKS.indexOf(step);
    if (index < position && !(step === 'change.apply.before' && position === 2)) add('step-out-of-order', `${step} was recorded after ${HOOKS[position]}.`);
    position = index < position ? index : Math.max(position, index);
  }
  for (const hook of folder.state === 'archived' ? HOOKS : HOOKS.slice(0, position + 1)) if (raw.length && !steps.includes(hook)) add('step-missing', `No record of ${hook}.`);
  const starting = records.find(entry => entry.step === 'change.apply.before'), archiving = records.filter(entry => entry.step === 'change.archive.before').pop();
  if (starting && !(starting.observed.change.schema ?? '').endsWith('-discovery') && starting.observed.decisions.plan !== 'approve') add('apply-before-plan-approval', 'Implementation started while the plan was not approved.');
  // Planning may write documentation, such as a decision record for a choice made while planning, and settings.
  // Anything else that had changed when apply started is implementation done before the plan was approved.
  const config = tree(rev).has('.automa/config.yaml') ? show(rev, '.automa/config.yaml') : '';
  const docsRoot = config.match(/^docsRoot:\s*(\S+)/m)?.[1] ?? 'docs';
  const early = Object.keys(starting?.observed.paths ?? {}).filter(path => !path.startsWith('.automa/') && !path.startsWith(`${docsRoot}/`));
  if (early.length) add('work-before-apply', `${early.length} path(s) had changed before implementation was recorded as started: ${early.slice(0, 3).join(', ')}.`);
  if (archiving && archiving.observed.decisions.acceptance !== 'accept') add('archive-before-acceptance', 'The archive started while the result was not accepted.');
  if (archiving && archiving.observed.tasks.open) add('archive-with-open-tasks', `${archiving.observed.tasks.open} task(s) were open when the archive started.`);
  // Reconcile: what the commit shows must agree with the decisions, whatever the records say.
  if (folder.state === 'archived' && now.acceptance !== 'accept') add('archived-without-acceptance', `The change is archived and its acceptance is ${now.acceptance ?? 'not requested'}.`);
  if (folder.state === 'archived' && !(steps.length && (records[0].observed.change.schema ?? '').endsWith('-discovery')) && now.plan !== 'approve') add('archived-without-plan-approval', `The change is archived and its plan approval is ${now.plan ?? 'not requested'}.`);
  if (folder.state === 'active' && steps.includes('change.archive.completed')) add('trace-ahead-of-repository', 'The records say the change was archived, and it is still active.');
  if (folder.path && !tree(rev).has(`${folder.path}/proposal.md`)) add('no-reason', 'The change has no proposal, so nothing says why it happened.');
  // What the judge accepted is the change folder in the accepted commit. From then on it is frozen: the
  // archive merges its spec changes into the accepted specs, so an edit would change them unseen.
  if (now.candidate && folder.path && tryGit('cat-file', '-t', now.candidate) === 'commit') {
    const then = changeAt(now.candidate, change);
    if (then.path && folderDigest(now.candidate, then.path) !== folderDigest(rev, folder.path)) add('change-edited-after-acceptance', 'The change folder is not what the judge accepted. Only its links may be repaired after acceptance.');
  }
  return folder;
}

function inspect(rev) {
  const findings = [], notes = [], files = tree(rev);
  const add = (code, detail, run = null) => findings.push({code, run, detail});
  // The baseline: the commit before Automa was adopted. Its file may not change once it is written.
  const baselinePath = `${TRACE}/baseline`;
  const start = files.has(baselinePath) ? show(rev, baselinePath).trim() : null;
  if (!start) add('no-baseline', `${baselinePath} is missing, so the check cannot tell work from history before Automa.`);
  else {
    const first = lines(tryGit('log', '--diff-filter=A', '--format=%H', rev, '--', baselinePath)).pop();
    if (tryGit('cat-file', '-t', start) !== 'commit') { add('no-baseline', `${baselinePath} names ${start.slice(0, 12)}, which is not a commit here.`); }
    else if (first && tryGit('show', `${first}:${baselinePath}`) !== start) add('baseline-moved', `${baselinePath} was changed after it was written.`);
  }
  const before = start && tryGit('cat-file', '-t', start) === 'commit' ? tree(start) : null;

  // Read every run. A line that cannot be read is a finding, never a crash.
  const runs = new Map();
  for (const path of under(rev, TRACE).filter(name => name.endsWith('.jsonl'))) {
    const name = path.slice(TRACE.length + 1, -6), raw = lines(show(rev, path)), good = [];
    raw.forEach((line, index) => { try { JSON.parse(line); good.push(line); } catch { add('trace-unreadable', `Record ${index + 1} cannot be read.`, name); } });
    good.forEach((line, index) => { if (JSON.parse(line).prev !== (index ? sha(good[index - 1]) : null)) add('trace-edited', `Record ${index + 1} does not follow the record before it.`, name); });
    runs.set(name, good);
  }

  // What is explained: for each path, the contents that some record saw. A waiver or a revert counts only
  // when the judge's decision is in the commit.
  const seen = new Map(), let_ = new Set(), built = [];
  const note = (path, hash) => (seen.get(path) ?? seen.set(path, new Set()).get(path)).add(hash);
  for (const [name, raw] of runs) {
    const records = raw.map(line => JSON.parse(line)), last = records[records.length - 1];
    for (const entry of records) {
      if (entry.step === 'waiver' || entry.step === 'revert') {
        const option = entry.step === 'waiver' ? 'waive' : 'revert';
        if (!judged(path => files.has(path) ? show(rev, path) : undefined, entry.decision, option)) { add(`${entry.step}-without-decision`, `The ${entry.step} names the decision ${entry.decision}, and no judge's answer "${option}" is there.`, name); continue; }
        for (const item of entry.observed?.lets ?? []) let_.add(item);
      }
      if (entry.step === 'direct' && !entry.why?.trim()) add('no-reason', 'The direct run does not say why the change was made.', name);
      for (const [path, hash] of Object.entries(entry.observed?.paths ?? {})) note(path, hash);
    }
    // What a run built on is judged from its latest record, so recording again after an update repairs it.
    for (const [path, hash] of Object.entries(last?.observed?.from ?? {})) built.push({run: name, path, hash});
  }
  const explains = (path, hash) => (seen.get(path)?.has(hash) ?? false) || (before !== null && hash === (before.get(path) ?? null));
  const unexplained = [];
  if (before) for (const path of [...new Set([...before.keys(), ...files.keys()])].filter(isWork).sort()) {
    const now = files.get(path) ?? null;
    if (now === (before.get(path) ?? null) || explains(path, now)) continue;
    if (cleanMerge(now, new Set([...(seen.get(path) ?? []), before.get(path) ?? null]))) continue;
    unexplained.push(path);
  }
  if (unexplained.length) add('unexplained-work', `${unexplained.length} path(s) hold content that no record saw: ${unexplained.slice(0, 6).join(', ')}${unexplained.length > 6 ? ', ...' : ''}.`);
  // A run may only build on content that is itself explained. Otherwise an edit without a record would hide
  // inside the next recorded change to the same path.
  const shaky = [...new Set(built.filter(entry => !explains(entry.path, entry.hash) && !cleanMerge(entry.hash, new Set([...(seen.get(entry.path) ?? []), before?.get(entry.path) ?? null]))).map(entry => `${entry.path}@${entry.hash}`))].filter(item => !let_.has(item));
  if (shaky.length) add('built-on-unexplained', `${shaky.length} recorded change(s) started from content that no record saw: ${shaky.slice(0, 6).map(item => item.split('@')[0]).join(', ')}.`);

  // Every change that came after the baseline is checked, in whichever commit it landed.
  const changes = new Set([...runs.keys()].filter(name => !/^(direct|waiver|revert)-/.test(name)));
  for (const path of files.keys()) {
    const name = path.match(/^openspec\/changes\/(?!archive\/)([^/]+)\//)?.[1] ?? path.match(/^openspec\/changes\/archive\/\d{4}-\d{2}-\d{2}-([^/]+)\//)?.[1];
    if (name && !(before?.has(path))) changes.add(name);
  }
  for (const change of changes) {
    const folder = checkTracked(rev, change, runs.get(change) ?? [], (code, detail) => add(code, detail, change));
    if (folder.state === 'active') notes.push(`${change} is in progress: its run has not reached the archive.`);
  }
  return {rev: git('rev-parse', rev), start, runs: [...runs.keys()], ready: !findings.length, findings, notes, unexplained, shaky, explains};
}

function check() {
  const report = inspect(flags.rev && flags.rev !== true ? flags.rev : 'HEAD');
  if (flags.request && flags.request !== true && report.findings.length) writeFileSync(flags.request, requestBody(report));
  if (flags.json) console.log(JSON.stringify({...report, explains: undefined}, null, 2));
  else {
    console.log(`${report.ready ? 'PASS' : 'FAIL'} flow check of ${report.rev.slice(0, 7)}; ${report.runs.length} run(s) on record`);
    for (const finding of report.findings) console.log(`  ${finding.code}${finding.run ? ` [${finding.run}]` : ''}: ${finding.detail}`);
    for (const line of report.notes) console.log(`  note: ${line}`);
  }
  process.exitCode = report.ready ? 0 : 1;
}

// A judge decides from structured input: the findings become the body of a decision request.
function requestBody(report) {
  const quote = text => JSON.stringify(text);
  return ['title: ' + quote(`Decide on ${report.findings.length} flow finding(s) in ${report.rev.slice(0, 7)}`),
    'question: "The flow check found work that no record explains, or steps that were skipped. What should happen?"',
    'options:',
    '  - {id: waive, effect: "The work stands as it is. Your reason is recorded, and later checks do not report it again."}',
    '  - {id: revert, effect: "What the findings name is taken out, and nothing else."}',
    'evidence:', ...report.findings.map(finding => '  - ' + quote(`${finding.code}${finding.run ? ` [${finding.run}]` : ''}: ${finding.detail}`)),
    'risks:', '  - "The check compares records, decisions and content. It does not judge whether the work is correct."',
    'recommendation: {option: waive, reason: "Set by whoever writes the request."}',
    'requestedBy: flow-check', ''].join('\n');
}

function compliance() {
  const walk = dir => !existsSync(dir) ? [] : readdirSync(dir).sort().flatMap(name => statSync(`${dir}/${name}`).isDirectory() ? walk(`${dir}/${name}`) : [`${dir}/${name}`]);
  const root = (existsSync('.automa/config.yaml') ? readFileSync('.automa/config.yaml', 'utf8').match(/^docsRoot:\s*(\S+)/m)?.[1] : null) ?? 'docs';
  const items = [
    ['openspec', existsSync('openspec/config.yaml'), 'The change engine is installed.'],
    ['automa', existsSync('.automa/manifest.json'), 'Automa is installed.'],
    ['lifecycle', existsSync('openspec/config.yaml') && /^lifecycle:/m.test(readFileSync('openspec/config.yaml', 'utf8')), 'The trace is attached to the lifecycle hooks of the change engine.'],
    ['baseline', existsSync(`${TRACE}/baseline`), 'The commit before Automa was adopted is marked.'],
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
  const action = {record, direct, check, compliance, baseline, waive, revert}[command];
  if (!action) throw new Error('Commands: record, direct, check, compliance, baseline, waive, revert');
  action();
} catch (error) { console.error(error.message); process.exitCode = 64; }
