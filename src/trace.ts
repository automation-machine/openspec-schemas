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
import {config} from './core.js';
import {commitOf, fileAt} from './git-objects.js';
import {changeFolderAmong, type ChangeFolder} from './openspec-changes.js';
import {withStateLock} from './state-lock.js';
import {baselineFile, isWork, traceDirectory} from './trace-paths.js';

export const hooks = ['change.create.completed', 'change.apply.before', 'change.apply.completed', 'change.archive.before', 'change.archive.completed'];
export const acceptanceRequested = 'acceptance.requested';
export const steps = [...hooks, acceptanceRequested];

const decisionsDirectory = '.automa/decisions';
const sha = (text: string) => 'sha256:' + createHash('sha256').update(text).digest('hex');

type Hashes = Record<string, string | null>;
type ChangeState = ChangeFolder & {schema: string | null; tracksTasks: boolean; docsRoot: string; digest?: string | null};
export type Observed = {head: string; base: string; paths: Hashes; from: Hashes; change?: ChangeState; tasks?: {done: number; open: number}; decisions?: {plan: string | null; acceptance: string | null}; candidate?: string};
export type TraceRecord = {version: 1; run: string; route: 'tracked'; step: string; observed: Observed; at: string; by: string; prev: string | null};
export type RecordResult = {recorded: true; record: TraceRecord; message: string} | {recorded: false; message: string};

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
function tree(root: string, commit: string): Map<string, string> {
  return new Map(list(git(root, ['ls-tree', '-r', '-z', commit])).map(entry => { const tab = entry.indexOf('\t'); return [entry.slice(tab + 1), entry.slice(0, tab).split(' ')[2]]; }));
}

// The working tree as the tree Git would commit if everything were added: a
// copy of the index, with every change and new file added to it. Git itself
// then decides each entry, so a symbolic link, a submodule, a file name with
// any character and a content filter are noted exactly as a commit holds them.
// Ignored files are not seen, as in a commit.
function snapshot(root: string): Map<string, string> {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'automa-trace-'));
  try {
    const index = path.join(folder, 'index'), real = path.resolve(root, tryGit(root, ['rev-parse', '--git-path', 'index']));
    if (fs.existsSync(real)) fs.copyFileSync(real, index);
    const env = {GIT_INDEX_FILE: index};
    git(root, ['add', '-A', '--', '.'], {env});
    return tree(root, git(root, ['write-tree'], {env}).trim());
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
// says that with exit code 1; any other failure is reported as it is.
function mergeBase(root: string, tip: string): string | null {
  const result = spawnSync('git', ['merge-base', 'HEAD', tip], {cwd: root, encoding: 'utf8', windowsHide: true});
  if (result.status === 0) return result.stdout.trim();
  if (result.status === 1) return null;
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

// The answer of the request with the highest number at a point, as the working tree holds it.
function latestAnswer(root: string, change: string, point: string): string | null {
  const directory = path.join(root, decisionsDirectory);
  if (!fs.existsSync(directory)) return null;
  const pattern = new RegExp(`^${change}-${point}(?:-(\\d+))?\\.yaml$`);
  const file = fs.readdirSync(directory).filter(name => pattern.test(name)).sort((a, b) => Number(a.match(pattern)?.[1] ?? 1) - Number(b.match(pattern)?.[1] ?? 1)).pop();
  if (!file) return null;
  return fs.readFileSync(path.join(directory, file), 'utf8').match(/^answer:\r?\n(?:  .*\r?\n)*?  option: ["']?([^\s"']+)/m)?.[1] ?? 'pending';
}

// Tasks are counted as OpenSpec counts them: any list marker, and any mark in the box means done.
function countTasks(text: string): {done: number; open: number} {
  let done = 0, open = 0;
  for (const line of text.split(/\r?\n/)) {
    const task = line.match(/^\s*(?:[-*+]|\d{1,9}[.)])\s*\[(?:\s*([^\]\s]?)\s*\](?![([])|\s+\])/);
    if (task) { if (task[1]) done++; else open++; }
  }
  return {done, open};
}

function observe(root: string, change: string): Observed {
  const head = commitOf(root, 'HEAD');
  if (!head) throw Error('This repository has no commit yet, so there is nothing to record against.');
  const base = startOf(root);
  const from = tree(root, base), now = snapshot(root);
  const changed = [...new Set([...from.keys(), ...now.keys()])].filter(file => isWork(file) && from.get(file) !== now.get(file)).sort();
  const folder = changeFolderAmong(now.keys(), change);
  const read = (file: string) => { const full = folder.path && path.join(root, folder.path, file); return full && fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : ''; };
  const tasks = read('tasks.md');
  // The rules a change is judged by are those in force when it started, so they
  // are read from the commit the run started from and noted with the record.
  const schema = yamlText(read('.openspec.yaml'), 'schema');
  return {
    head, base,
    paths: Object.fromEntries(changed.map(file => [file, now.get(file) ?? null])),
    from: Object.fromEntries(changed.map(file => [file, from.get(file) ?? null])),
    change: {
      state: folder.state, path: folder.path, schema,
      tracksTasks: tracksTasks(schema === null ? null : fileAt(root, base, `openspec/schemas/${schema}/schema.yaml`)),
      docsRoot: docsRootAt(root, base),
    },
    tasks: countTasks(tasks),
    decisions: {plan: latestAnswer(root, change, 'approve-proposal'), acceptance: latestAnswer(root, change, 'accept-change')},
  };
}

const runFile = (root: string, run: string) => path.join(root, traceDirectory, `${run}.jsonl`);
function earlier(root: string, run: string): string[] {
  const file = runFile(root, run);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').map(line => line.trim()).filter(Boolean) : [];
}

// Each record holds the digest of the line before it, so an edit to an earlier
// record shows. The lock keeps two records written at once from sharing one.
function append(root: string, run: string, step: string, observed: Observed, by: string | undefined): TraceRecord {
  return withStateLock(root, () => {
    const file = runFile(root, run), previous = earlier(root, run).pop();
    const record: TraceRecord = {version: 1, run, route: 'tracked', step, observed, at: new Date().toISOString(), by: by ?? (tryGit(root, ['config', 'user.name']) || 'unknown'), prev: previous ? sha(previous) : null};
    fs.mkdirSync(path.dirname(file), {recursive: true});
    const unfinished = fs.existsSync(file) && fs.statSync(file).size > 0 && !fs.readFileSync(file, 'utf8').endsWith('\n');
    fs.appendFileSync(file, (unfinished ? '\n' : '') + JSON.stringify(record) + '\n');
    return record;
  });
}

export const usage = `Use trace record --change NAME --step STEP [--by NAME], where NAME is the change's kebab-case name and STEP is one of ${steps.join(', ')}`;

export function recordStep(root: string, change: string, step: string, by?: string): RecordResult {
  if (!steps.includes(step) || change === 'archive') throw Error(usage);
  root = topOf(root);
  const observed = observe(root, change);
  const state = observed.change as ChangeState, decisions = observed.decisions as {plan: string | null; acceptance: string | null};
  // When the judge is asked to accept, the content of the change folder in that
  // commit is noted, so a later check can tell that the folder is still what
  // was accepted without needing the commit.
  if (step === acceptanceRequested) {
    observed.candidate = observed.head;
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
  if (step === 'change.apply.before' && (state.tracksTasks || hadTasks) && decisions.plan !== 'approve') {
    const why = decisions.plan === null ? 'no approval was requested' : decisions.plan === 'pending' ? 'the judge has not answered' : `the judge answered "${decisions.plan}", and only the option "approve" approves a plan`;
    return {recorded: false, message: `REFUSED: the plan of ${change} is not approved: ${why}. Nothing was recorded. Ask the judge to approve the plan, with a request whose options are approve, request-changes and reject, and stop here.`};
  }
  const record = append(root, change, step, observed, by);
  return {recorded: true, record, message: `Recorded ${step} for ${change}: change ${state.state}, plan ${decisions.plan ?? 'not requested'}, acceptance ${decisions.acceptance ?? 'not requested'}, ${Object.keys(observed.paths).length} work path(s).`};
}

// The baseline is the commit before Automa was adopted: work before it needs no
// record. Writing it again moves it, which a history rewrite needs; the flow
// check reports a moved baseline to a judge.
export function writeBaseline(root: string): string {
  root = topOf(root);
  const head = commitOf(root, 'HEAD');
  if (!head) throw Error('This repository has no commit yet, so there is no baseline to mark.');
  const file = path.join(root, baselineFile);
  const previous = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : '';
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, head + '\n');
  const short = (commit: string) => commit.slice(0, 12);
  if (previous && previous !== head) return `The baseline moved from ${short(previous)} to ${short(head)}. The flow check reports a moved baseline to a judge.`;
  return `Baseline: ${short(head)}. Work before it needs no record.`;
}
