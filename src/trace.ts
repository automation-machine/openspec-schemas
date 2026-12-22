// The record side of the trace (Decision 062). A record is one line in a run's
// file, written by this command, which notes what the repository shows and does
// not take the actor's word: for each work path that differs from the commit
// the run started from, the Git hash of its content now and before.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {parse} from 'yaml';
import {settingsAt, settingsTextAt} from './committed-settings.js';
import {config, local} from './core.js';
import {currentView, requestNumber} from './decisions.js';
import {commitOf, fileAt, treeDigest} from './git-objects.js';
import {changeFolderAmong, taskBox, type ChangeFolder} from './openspec-changes.js';
import {withStateLock} from './state-lock.js';
import {baselineFile, isWork, reservedRun, traceDirectory} from './trace-paths.js';

export const hooks = ['change.create.completed', 'change.apply.before', 'change.apply.completed', 'change.archive.before', 'change.archive.completed'];
export const acceptanceRequested = 'acceptance.requested';
export const steps = [...hooks, acceptanceRequested];

const decisionsDirectory = '.automa/decisions';
const sha = (text: string) => 'sha256:' + createHash('sha256').update(text).digest('hex');

type Hashes = Record<string, string | null>;
type ChangeState = ChangeFolder & {schema: string | null; tracksTasks: boolean; docsRoot: string; digest?: string | null};
export type Observed = {head: string; base: string; paths: Hashes; from: Hashes; change?: ChangeState; tasks?: {done: number; open: number}; decisions?: {plan: string | null; acceptance: string | null}; candidate?: string; late?: true};
export type TraceRecord = {version: 1; run: string; route: 'tracked' | 'direct'; step: string; why?: string; observed: Observed; at: string; by: string; prev: string | null};
export type RecordResult = {recorded: true; record: TraceRecord; path: string; message: string} | {recorded: false; message: string};

function gitBytes(root: string, args: string[], options: {input?: string; env?: Record<string, string>} = {}): Buffer {
  const result = spawnSync('git', args, {cwd: root, input: options.input, maxBuffer: 1024 * 1024 * 1024, windowsHide: true, env: {...process.env, GIT_TERMINAL_PROMPT: '0', ...options.env}});
  if (result.error) throw Error(`Git could not run: ${result.error.message}`);
  if (result.status !== 0) throw Error(`git ${args[0]} failed: ${result.stderr.toString('utf8').trim()}`);
  return result.stdout;
}
const git = (root: string, args: string[], options?: {input?: string; env?: Record<string, string>}): string => gitBytes(root, args, options).toString('utf8');

// Every path in a record is relative to the repository's top folder, so the
// command works from there wherever it was started.
function topOf(root: string): string {
  // Git's own reason is kept: the folder may be outside a repository, or Git
  // may refuse a checkout that another user owns.
  try { return path.resolve(git(root, ['rev-parse', '--show-toplevel']).trim()); }
  catch (error) { throw Error(`Cannot find the Git repository of ${root}, so there is nothing to record. ${(error as Error).message}`); }
}
const tryGit = (root: string, args: string[]): string => { try { return git(root, args).trim(); } catch { return ''; } };
// Names come NUL-separated, so Git never quotes one.
const list = (text: string) => text.split('\0').filter(Boolean);

// path -> blob hash, for every file in a commit.
function tree(root: string, commit: string, env?: Record<string, string>): Map<string, string> {
  return new Map(list(git(root, ['ls-tree', '-r', '-z', commit], {env})).map(entry => { const tab = entry.indexOf('\t'); return [entry.slice(tab + 1), entry.slice(0, tab).split(' ')[2]]; }));
}

// The working tree as the tree Git would commit if everything were added: a
// copy of the index, with every change and new file added to it. Git itself
// then decides each entry, so a symbolic link, a submodule, a file name with
// any character and a content filter are noted exactly as a commit holds them.
// Ignored files are not seen, as in a commit. The objects this makes go to a
// folder of their own that reads the repository's as alternates: two Git
// processes that write the same object at once can fail on Windows, and the
// repository gets nothing that no commit uses.
function snapshot(root: string): Map<string, string> {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-trace-'));
  try {
    const index = path.join(folder, 'index'), real = path.resolve(root, tryGit(root, ['rev-parse', '--git-path', 'index']));
    if (fs.existsSync(real)) {
      // Git reads a file again when it is not older than the index. A copy is
      // newer than the original, which would hide an edit made just after the
      // index was written, so it keeps the original's time, rounded down.
      const written = Math.floor(fs.statSync(real).mtimeMs / 1000);
      fs.copyFileSync(real, index);
      fs.utimesSync(index, written, written);
    }
    const objects = path.join(folder, 'objects');
    fs.mkdirSync(path.join(objects, 'info'), {recursive: true});
    fs.writeFileSync(path.join(objects, 'info', 'alternates'), path.resolve(root, git(root, ['rev-parse', '--git-path', 'objects']).trim()).replaceAll('\\', '/') + '\n');
    const env = {GIT_INDEX_FILE: index, GIT_OBJECT_DIRECTORY: objects};
    git(root, ['add', '-A', '--', '.'], {env});
    return tree(root, git(root, ['write-tree'], {env}).trim(), env);
  } finally { fs.rmSync(folder, {recursive: true, force: true}); }
}

// The integration branch as the remote holds it, so that a commit on the local
// branch that is not pushed still shows as work; the local branch when the
// clone has no such remote branch. The working tree only suggests the branch
// name: the branch's own committed settings decide, as in the acceptance check,
// so an uncommitted edit cannot pick its own starting point.
function integrationTip(root: string): string {
  const tipOf = (name: string) => commitOf(root, `refs/remotes/origin/${name}`) ?? commitOf(root, `refs/heads/${name}`);
  const missing = (name: string) => Error(`The integration branch ${name} is not in this clone: neither origin/${name} nor ${name} exists, so there is nothing to compare the work with. Fetch it, or set acceptance.branch.`);
  let suggested = 'main';
  try { suggested = config(root).acceptance.branch; } catch { /* use main */ }
  const tip = tipOf(suggested);
  if (!tip) throw missing(suggested);
  let configured = suggested;
  try { configured = settingsAt(root, tip).acceptance.branch; } catch { /* settings the branch broke do not move it */ }
  if (configured === suggested) return tip;
  const configuredTip = tipOf(configured);
  if (!configuredTip) throw missing(configured);
  return configuredTip;
}

// The newest commit both histories hold, or null when they share none. Git
// says that with exit code 1; any other failure is reported as it is. Older
// versions, such as 2.43, also exit 1 when a commit is missing, so the answer
// counts only when both histories can be read to the end.
function mergeBase(root: string, tip: string): string | null {
  const run = (...args: string[]) => spawnSync('git', args, {cwd: root, encoding: 'utf8', windowsHide: true});
  let result = run('merge-base', 'HEAD', tip);
  if (result.status === 0) return result.stdout.trim();
  if (result.status === 1) {
    result = run('rev-list', '--count', 'HEAD', tip);
    if (result.status === 0) return null;
  }
  throw Error(`Cannot compare HEAD with the integration branch: ${result.error?.message ?? result.stderr.trim()}`);
}

// The commit a run started from: where the work left the integration branch.
function startOf(root: string): string {
  const tip = integrationTip(root);
  const shared = mergeBase(root, tip);
  if (shared) return shared;
  // Without a shared commit the tip stands in, which is right for unrelated
  // histories. In a shallow clone the shared commit is only missing, and the
  // tip would make the run look as if it undid what the branch gained since.
  if (tryGit(root, ['rev-parse', '--is-shallow-repository']) === 'true') throw Error('This clone is shallow and does not hold the commit where the work left the integration branch. Fetch the full history, for example with git fetch --unshallow, and record again.');
  return tip;
}

// Whether a schema has tasks to implement is read from the schema itself,
// never from its name. A schema that is not in the project, or that cannot be
// read, is taken to have them.
function tracksTasks(text: string | null): boolean {
  if (text === null) return true;
  try {
    const tracks = (parse(text) as {apply?: {tracks?: unknown}} | null)?.apply?.tracks;
    return typeof tracks === 'string' && tracks.trim() !== '';
  } catch { return true; }
}

// A change folder is compared with relative link prefixes normalized, because
// the archive moves it one folder deeper and its links are repaired afterwards.
// Nothing else in it may differ from what the judge accepted.
export function folderDigest(root: string, commit: string, folder: string): string {
  const files = [...tree(root, commit)].filter(([file]) => file.startsWith(folder + '/')).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  const contents = blobs(root, files.map(([, blob]) => blob));
  // Each file is a pair in one JSON list, so no file name can stand for two files.
  return sha(JSON.stringify(files.map(([file], index) => {
    const content = contents[index];
    // Links are written inline, `](../x)`, or as a reference, `[x]: ../x`.
    // Read as latin1, where each byte is one character, so no byte is lost.
    const compared = file.endsWith('.md') ? Buffer.from(content.toString('latin1').replace(/\]\((\.\.\/)+/g, '](').replace(/^(\s*\[[^\]]+\]:\s*)(\.\.\/)+/gm, '$1'), 'latin1') : content;
    return [file.slice(folder.length + 1), createHash('sha256').update(compared).digest('hex')];
  })));
}

// The content of many blobs in one Git process, as bytes, so a binary file is compared exactly.
function blobs(root: string, ids: string[]): Buffer[] {
  if (!ids.length) return [];
  const out = gitBytes(root, ['cat-file', '--batch'], {input: ids.join('\n') + '\n'});
  const contents: Buffer[] = [];
  for (let at = 0; contents.length < ids.length;) {
    const end = out.indexOf(10, at), size = Number(out.subarray(at, end).toString('utf8').split(' ')[2]);
    if (!Number.isInteger(size)) throw Error(`Cannot read ${ids[contents.length]} from Git`);
    contents.push(out.subarray(end + 1, end + 1 + size));
    at = end + 1 + size + 1;
  }
  return contents;
}

// A setting in one of OpenSpec's or Automa's own YAML files, or null when the text cannot be read.
function yamlText(text: string, key: string): string | null {
  try { const value = (parse(text) as Record<string, unknown> | null)?.[key]; return typeof value === 'string' && value ? value : null; } catch { return null; }
}

// Only this setting is read, so another one that is invalid, or that a newer
// Automa knows, does not change where the documentation is.
function docsRootAt(root: string, commit: string): string {
  return yamlText(settingsTextAt(root, commit), 'docsRoot') ?? 'docs';
}

// The id of the request with the highest number at a point, in the working tree.
function latestRequestId(root: string, change: string, point: string): string | null {
  const directory = path.join(root, decisionsDirectory), stem = `${change}-${point}`;
  if (!fs.existsSync(directory)) return null;
  const ids = fs.readdirSync(directory).filter(name => name.endsWith('.yaml')).map(name => name.slice(0, -5)).filter(id => requestNumber(id, stem));
  return ids.sort((a, b) => requestNumber(a, stem) - requestNumber(b, stem)).pop() ?? null;
}

function latestRequest(root: string, change: string, point: string): string | null {
  const id = latestRequestId(root, change, point);
  return id && fs.readFileSync(path.join(root, decisionsDirectory, `${id}.yaml`), 'utf8');
}

function latestAnswer(root: string, change: string, point: string): string | null {
  const request = latestRequest(root, change, point);
  if (request === null) return null;
  return request.match(/^answer:\r?\n(?:  .*\r?\n)*?  option: ["']?([^\s"']+)/m)?.[1] ?? 'pending';
}

function countTasks(text: string): {done: number; open: number} {
  let done = 0, open = 0;
  for (const line of text.split(/\r?\n/)) {
    const task = line.match(taskBox);
    if (task) { if (task[2]) done++; else open++; }
  }
  return {done, open};
}

// The work paths that differ between two trees, with the content of each after and before.
function difference(from: Map<string, string>, now: Map<string, string>): {paths: Hashes; from: Hashes} {
  const changed = [...new Set([...from.keys(), ...now.keys()])].filter(file => isWork(file) && from.get(file) !== now.get(file)).sort();
  return {paths: Object.fromEntries(changed.map(file => [file, now.get(file) ?? null])), from: Object.fromEntries(changed.map(file => [file, from.get(file) ?? null]))};
}

// What every record of current work notes, with the working tree it was read
// from. With `committed`, only what the current commit holds is listed.
function observeWork(root: string, committed = false): {observed: Observed; now: Map<string, string>} {
  const head = commitOf(root, 'HEAD');
  if (!head) throw Error('This repository has no commit yet, so there is nothing to record against.');
  const base = startOf(root), now = snapshot(root);
  return {observed: {head, base, ...difference(tree(root, base), committed ? tree(root, head) : now)}, now};
}

// One commit against its first parent, which for a merge is what it changed on
// the branch it landed on. The working tree is not read.
function observeCommit(root: string, revision: string): Observed {
  const head = commitOf(root, revision);
  if (!head) throw Error(`${revision} is not a commit, so there is nothing to record.`);
  const base = commitOf(root, `${head}^1`);
  // The commit itself still names a parent that a shallow clone does not hold.
  if (!base && /^parent /m.test(git(root, ['cat-file', 'commit', head]).split('\n\n')[0])) throw Error(`This clone is shallow and does not hold the parent of ${revision}. Fetch the full history, for example with git fetch --unshallow, and record again.`);
  if (!base) throw Error(`${revision} is the first commit and has no parent to compare it with. Work before the baseline needs no record; trace baseline marks it.`);
  return {head, base, ...difference(tree(root, base), tree(root, head)), late: true};
}

function observe(root: string, change: string, step: string): Observed {
  // The judge is asked about the commit, so local files are left out of that record.
  const {observed, now} = observeWork(root, step === acceptanceRequested);
  const folder = changeFolderAmong(now.keys(), change);
  const read = (file: string) => { const full = folder.path && path.join(root, folder.path, file); return full && fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : ''; };
  const tasks = read('tasks.md');
  // The rules a change is judged by are those in force when it started, so they
  // are read from the commit the run started from and noted with the record.
  const schema = yamlText(read('.openspec.yaml'), 'schema');
  return {
    ...observed,
    change: {
      state: folder.state, path: folder.path, schema,
      tracksTasks: tracksTasks(schema === null ? null : fileAt(root, observed.base, `openspec/schemas/${schema}/schema.yaml`)),
      docsRoot: docsRootAt(root, observed.base),
    },
    tasks: countTasks(tasks),
    decisions: {plan: latestAnswer(root, change, 'approve-proposal'), acceptance: latestAnswer(root, change, 'accept-change')},
  };
}

const runPath = (run: string) => `${traceDirectory}/${run}.jsonl`;
// A link in the trace folder is refused, as it is for decision files, so a
// record is never written somewhere else.
const runFile = (root: string, run: string) => local(root, runPath(run));
function earlier(root: string, run: string): string[] {
  const file = runFile(root, run);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').map(line => line.trim()).filter(Boolean) : [];
}

// Each record holds the digest of the line before it, so an edit to an earlier
// record shows. The lock keeps two records written at once from sharing one.
function append(root: string, run: string, noted: Pick<TraceRecord, 'route' | 'step' | 'why' | 'observed'>, by: string | undefined, at = new Date()): TraceRecord {
  return withStateLock(root, () => {
    const file = runFile(root, run);
    if (noted.route === 'direct' && fs.existsSync(file)) throw Error(`The record ${runPath(run)} already exists: the same change was recorded with the same reason in this second. Nothing was written.`);
    const previous = earlier(root, run).pop();
    const record: TraceRecord = {version: 1, run, ...noted, at: at.toISOString(), by: by ?? (tryGit(root, ['config', 'user.name']) || 'unknown'), prev: previous ? sha(previous) : null};
    fs.mkdirSync(path.dirname(file), {recursive: true});
    const unfinished = fs.existsSync(file) && fs.statSync(file).size > 0 && !fs.readFileSync(file, 'utf8').endsWith('\n');
    fs.appendFileSync(file, (unfinished ? '\n' : '') + JSON.stringify(record) + '\n');
    return record;
  });
}

// A record that is never committed explains nothing, so an ignored file is
// named. Git answers no for a file it already tracks.
const ignoredNote = (root: string, file: string): string => spawnSync('git', ['check-ignore', '-q', '--', file], {cwd: root, windowsHide: true}).status === 0
  ? `\nGit ignores ${file}, so it will not be committed. The rule is ${tryGit(root, ['check-ignore', '-v', '--', file]).split('\t')[0]}. Remove or narrow that rule.` : '';

export const usage = `Use trace record --change NAME --step STEP [--by NAME], where NAME is the change's kebab-case name and STEP is one of ${steps.join(', ')}`;

// The commit the judge was asked about. A record written later than its request
// may stand on a newer commit, which must then hold the same content.
function requestedCandidate(root: string, change: string, head: string): string {
  const request = latestRequest(root, change, 'accept-change');
  let subject: {candidate?: unknown; tree?: unknown} | undefined;
  try { subject = (parse(request ?? '') as {subject?: typeof subject} | null)?.subject; } catch { /* noted as without a request */ }
  if (typeof subject?.tree !== 'string' || typeof subject.candidate !== 'string') return head;
  // After acceptance the archive changes the content, which `decision check`
  // allows, so the judge must not be asked again for the sake of a record.
  if (treeDigest(root, head) !== subject.tree && latestAnswer(root, change, 'accept-change') === 'accept') throw Error(`The content changed after the judge accepted ${change}, so the acceptance request can no longer be recorded from the current commit. Nothing was recorded. The acceptance itself is not affected: automa decision check tells whether it still holds.`);
  if (treeDigest(root, head) !== subject.tree) throw Error(`The current commit is not what the judge was asked about: the content changed after the latest acceptance request for ${change}. Nothing was recorded. Withdraw that request if it is unanswered, and request acceptance again; that also writes the record.`);
  return subject.candidate;
}

export function recordStep(root: string, change: string, step: string, by?: string): RecordResult {
  if (!steps.includes(step) || change === 'archive') throw Error(usage);
  if (reservedRun(change)) throw Error(`The name ${change} is reserved: run files that start with direct-, waiver- or revert- are not the runs of a tracked change. Nothing was recorded. Rename the change, and ask for plan approval and acceptance under the new name.`);
  root = topOf(root);
  const observed = observe(root, change, step);
  const state = observed.change as ChangeState, decisions = observed.decisions as {plan: string | null; acceptance: string | null};
  // When the judge is asked to accept, the content of the change folder in that
  // commit is noted, so a later check can tell that the folder is still what
  // was accepted without needing the commit.
  if (step === acceptanceRequested) {
    observed.candidate = requestedCandidate(root, change, observed.head);
    const committed = changeFolderAmong(tree(root, observed.head).keys(), change).path;
    state.digest = committed ? folderDigest(root, observed.head, committed) : null;
  }
  // Apply may not start on a plan that is not approved. OpenSpec hands out this
  // hook before the schema's own approval check, so the command refuses here
  // and writes nothing. A schema without tasks has no plan to approve.
  // The schema is read from the change's own folder, so the rule also holds
  // when an earlier record of the run noted a schema with tasks: changing the
  // schema afterwards does not lift it.
  const hadTasks = earlier(root, change).some(line => { try { return JSON.parse(line).observed?.change?.tracksTasks === true; } catch { return false; } });
  const needsPlan = step === 'change.apply.before' && (state.tracksTasks || hadTasks);
  if (needsPlan && decisions.plan !== 'approve') {
    const why = decisions.plan === null ? 'no approval was requested' : decisions.plan === 'pending' ? 'the judge has not answered' : `the judge answered "${decisions.plan}", and only the option "approve" approves a plan`;
    return {recorded: false, message: `REFUSED: the plan of ${change} is not approved: ${why}. Nothing was recorded. Ask the judge to approve the plan, with a request whose options are approve, request-changes and reject, and stop here.`};
  }
  // An approval covers the plan it was given for. `decision show` tells whether
  // that is still the plan, so the two never disagree.
  if (needsPlan) {
    const approval = currentView(root, latestRequestId(root, change, 'approve-proposal')!);
    if (approval.state !== 'answered') {
      const why = [approval.changedPaths.length ? `these files changed since the approval was requested: ${approval.changedPaths.join(', ')}` : '', approval.requestChanged ? 'the request was edited after it was answered' : ''].filter(Boolean).join('; ');
      return {recorded: false, message: `REFUSED: the approval of ${change} does not cover the plan as it is now: ${why}. Nothing was recorded. Ask the judge to approve the plan again, with a new request, and stop here.`};
    }
  }
  const record = append(root, change, {route: 'tracked', step, observed}, by);
  return {recorded: true, record, path: runPath(change), message: `Recorded ${step} for ${change}: change ${state.state}, plan ${decisions.plan ?? 'not requested'}, acceptance ${decisions.acceptance ?? 'not requested'}, ${Object.keys(observed.paths).length} changed file(s).${ignoredNote(root, runPath(change))}`};
}

// The request for acceptance is written before this is called, and stays when
// the record cannot be written: the judge may already have seen it.
export function recordRequest(root: string, change: string): {recorded: boolean; path?: string; message: string} {
  // The name must change, and with it the candidate, so this request cannot be used.
  if (reservedRun(change)) return {recorded: false, message: `The request is written, but it cannot be recorded in the trace: names that start with direct-, waiver- or revert- are reserved for other kinds of runs. Withdraw the request, rename the change ${change}, commit, and ask for plan approval and acceptance again under the new name.`};
  try {
    const result = recordStep(root, change, acceptanceRequested);
    return result.recorded ? {recorded: true, path: result.path, message: `Recorded the request in ${result.path}. Commit that file together with the request.${ignoredNote(root, result.path)}`} : result;
  } catch (error) {
    return {recorded: false, message: `The request is written, but it is not recorded in the trace: ${(error as Error).message}\nWhen that is solved, run automa trace record --change ${change} --step ${acceptanceRequested}.`};
  }
}

export const directUsage = 'Use trace direct --why TEXT [--commit REV] [--by NAME], where TEXT says why the change is made; with --commit the record is for one commit that is already made';

// A direct change is one step, so its record is the only line of its own run
// file. The name holds the time and a digest over what was noted, so nobody has
// to invent one and two changes do not share a file.
export function recordDirect(root: string, why: string, options: {commit?: string; by?: string} = {}): {record: TraceRecord; path: string; message: string} {
  if (!why.trim()) throw Error(`--why must hold a reason. ${directUsage}`);
  root = topOf(root);
  const observed = options.commit === undefined ? observeWork(root).observed : observeCommit(root, options.commit);
  const count = Object.keys(observed.paths).length;
  if (!count) throw Error(options.commit === undefined ? 'Nothing that needs a record has changed. Make the change, record it, and commit both together. If the change is already committed, name the commit with --commit REV.' : `${options.commit} changed nothing that needs a record.`);
  const at = new Date();
  const run = `direct-${at.toISOString().replace(/\D/g, '').slice(0, 14)}-${createHash('sha256').update(JSON.stringify(observed.paths) + why).digest('hex').slice(0, 6)}`;
  const record = append(root, run, {route: 'direct', step: 'direct', why, observed}, options.by, at);
  return {record, path: runPath(run), message: `Recorded the direct change (${count} changed file(s)) in ${runPath(run)}. ${options.commit === undefined ? 'Commit that file together with the change.' : 'Commit that file.'}${ignoredNote(root, runPath(run))}`};
}

// The baseline is the commit before Automa was adopted: work before it needs no
// record. Writing it again moves it, which a history rewrite needs; the flow
// check reports a moved baseline to a judge.
export function writeBaseline(root: string): string {
  root = topOf(root);
  const head = commitOf(root, 'HEAD');
  if (!head) throw Error('This repository has no commit yet, so there is no baseline to mark.');
  const file = local(root, baselineFile);
  const previous = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : '';
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, head + '\n');
  const short = (commit: string) => commit.slice(0, 12);
  if (previous && previous !== head) return `The baseline moved from ${short(previous)} to ${short(head)}. The flow check reports a moved baseline to a judge.`;
  return `Baseline: ${short(head)}. Work before it needs no record.`;
}
