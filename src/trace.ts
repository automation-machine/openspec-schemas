// The record side of the trace (Decision 062). A record is one line in a run's
// file, written by this command, which notes what the repository shows and does
// not take the actor's word: for each work path that differs from the commit
// the run started from, the Git hash of its content now and before.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {config, configFrom} from './core.js';
import {commitOf, fileAt} from './git-objects.js';
import {baselineFile, isWork, traceDirectory} from './trace-paths.js';

export const hooks = ['change.create.completed', 'change.apply.before', 'change.apply.completed', 'change.archive.before', 'change.archive.completed'];
export const acceptanceRequested = 'acceptance.requested';
export const steps = [...hooks, acceptanceRequested];

const decisionsDirectory = '.automa/decisions';
const settingsFile = '.automa/config.yaml';
const sha = (text: string) => 'sha256:' + createHash('sha256').update(text).digest('hex');

type Hashes = Record<string, string | null>;
type ChangeState = {state: 'active' | 'archived' | 'absent'; path: string | null; schema: string | null; tracksTasks: boolean; docsRoot: string; digest?: string | null};
export type Observed = {head: string; base: string; paths: Hashes; from: Hashes; change?: ChangeState; tasks?: {done: number; open: number}; decisions?: {plan: string | null; acceptance: string | null}; candidate?: string};
export type TraceRecord = {version: 1; run: string; route: 'tracked'; step: string; observed: Observed; at: string; by: string; prev: string | null};
export type RecordResult = {recorded: true; record: TraceRecord; message: string} | {recorded: false; message: string};

function git(root: string, args: string[], input?: string): string {
  const result = spawnSync('git', args, {cwd: root, encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024, windowsHide: true, env: {...process.env, GIT_TERMINAL_PROMPT: '0'}});
  if (result.error) throw Error(`Git could not run: ${result.error.message}`);
  if (result.status !== 0) throw Error(`git ${args[0]} failed: ${result.stderr.trim()}`);
  return result.stdout;
}
const tryGit = (root: string, args: string[]): string => { try { return git(root, args).trim(); } catch { return ''; } };
// Names come NUL-separated, so Git never quotes one.
const list = (text: string) => text.split('\0').filter(Boolean);

// path -> blob hash, for every file in a commit.
function tree(root: string, commit: string): Map<string, string> {
  return new Map(list(git(root, ['ls-tree', '-r', '-z', commit])).map(entry => { const tab = entry.indexOf('\t'); return [entry.slice(tab + 1), entry.slice(0, tab).split(' ')[2]]; }));
}

// The working tree as a commit-like view, so committed, staged, unstaged and
// untracked work is noted alike.
function snapshot(root: string): Map<string, string> {
  const entries = list(git(root, ['status', '--porcelain', '-z', '--untracked-files=all']));
  const dirty: string[] = [];
  for (let i = 0; i < entries.length; i++) {
    dirty.push(entries[i].slice(3));
    // A rename or copy is followed by an entry that is only the original path.
    if (/[RC]/.test(entries[i].slice(0, 2))) dirty.push(entries[++i]);
  }
  const present = dirty.filter(file => { try { return fs.statSync(path.join(root, file)).isFile(); } catch { return false; } });
  const hashes = present.length ? git(root, ['hash-object', '--stdin-paths'], present.join('\n') + '\n').split('\n').map(line => line.trim()).filter(Boolean) : [];
  const view = tree(root, 'HEAD');
  for (const file of dirty) view.delete(file);
  present.forEach((file, index) => view.set(file, hashes[index]));
  return view;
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
  try { configured = configFrom(root, fileAt(root, tip, settingsFile) ?? '{}\n').acceptance.branch; } catch { /* settings the branch broke do not move it */ }
  if (configured === suggested) return tip;
  const configuredTip = tipOf(configured);
  if (!configuredTip) throw missing(configured);
  return configuredTip;
}

// The commit a run started from: where the work left the integration branch.
function startOf(root: string): string {
  const tip = integrationTip(root);
  return tryGit(root, ['merge-base', 'HEAD', tip]) || tip;
}

// Whether a schema has tasks to implement is read from the schema itself,
// never from its name. A schema that is not in the project is taken to have them.
function tracksTasks(text: string | null): boolean {
  if (text === null) return true;
  const block = text.match(/^apply:\r?\n((?:[ \t]+.*\r?\n?|\r?\n)*)/m)?.[1] ?? '';
  const value = block.match(/^\s+tracks:\s*(\S+)/m)?.[1];
  return value !== undefined && value !== 'null';
}

// A change folder is compared with relative link prefixes normalized, because
// the archive moves it one folder deeper and its links are repaired afterwards.
// Nothing else in it may differ from what the judge accepted.
export function folderDigest(root: string, commit: string, folder: string): string {
  const files = [...tree(root, commit)].filter(([file]) => file.startsWith(folder + '/')).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  return sha(files.map(([file, blob]) => {
    const content = git(root, ['cat-file', '-p', blob]);
    return file.slice(folder.length) + sha(file.endsWith('.md') ? content.replace(/\]\((\.\.\/)+/g, '](') : content);
  }).join('\n'));
}

function changeFolder(root: string, change: string): {state: ChangeState['state']; path: string | null} {
  if (fs.existsSync(path.join(root, 'openspec/changes', change))) return {state: 'active', path: `openspec/changes/${change}`};
  const archive = path.join(root, 'openspec/changes/archive');
  const hit = fs.existsSync(archive) ? fs.readdirSync(archive).find(name => /^\d{4}-\d{2}-\d{2}-/.test(name) && name.slice(11) === change) : undefined;
  return hit ? {state: 'archived', path: `openspec/changes/archive/${hit}`} : {state: 'absent', path: null};
}

// The answer of the request with the highest number at a point, as the working tree holds it.
function latestAnswer(root: string, change: string, point: string): string | null {
  const directory = path.join(root, decisionsDirectory);
  if (!fs.existsSync(directory)) return null;
  const pattern = new RegExp(`^${change}-${point}(?:-(\\d+))?\\.yaml$`);
  const file = fs.readdirSync(directory).filter(name => pattern.test(name)).sort((a, b) => Number(a.match(pattern)?.[1] ?? 1) - Number(b.match(pattern)?.[1] ?? 1)).pop();
  if (!file) return null;
  return fs.readFileSync(path.join(directory, file), 'utf8').match(/^answer:\r?\n(?:  .*\r?\n)*?  option: (\S+)/m)?.[1] ?? 'pending';
}

function observe(root: string, change: string): Observed {
  const head = commitOf(root, 'HEAD');
  if (!head) throw Error('This repository has no commit yet, so there is nothing to record against.');
  const base = startOf(root);
  const from = tree(root, base), now = snapshot(root);
  const changed = [...new Set([...from.keys(), ...now.keys()])].filter(file => isWork(file) && from.get(file) !== now.get(file)).sort();
  const folder = changeFolder(root, change);
  const read = (file: string) => { const full = folder.path && path.join(root, folder.path, file); return full && fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : ''; };
  const tasks = read('tasks.md');
  // The rules a change is judged by are those in force when it started, so they
  // are read from the commit the run started from and noted with the record.
  const schema = read('.openspec.yaml').match(/^schema:\s*(\S+)/m)?.[1] ?? null;
  return {
    head, base,
    paths: Object.fromEntries(changed.map(file => [file, now.get(file) ?? null])),
    from: Object.fromEntries(changed.map(file => [file, from.get(file) ?? null])),
    change: {
      state: folder.state, path: folder.path, schema,
      tracksTasks: tracksTasks(schema === null ? null : fileAt(root, base, `openspec/schemas/${schema}/schema.yaml`)),
      docsRoot: (fileAt(root, base, settingsFile) ?? '').match(/^docsRoot:\s*(\S+)/m)?.[1] ?? 'docs',
    },
    tasks: {done: (tasks.match(/^\s*- \[x\]/gim) ?? []).length, open: (tasks.match(/^\s*- \[ \]/gm) ?? []).length},
    decisions: {plan: latestAnswer(root, change, 'approve-proposal'), acceptance: latestAnswer(root, change, 'accept-change')},
  };
}

// Each record holds the digest of the line before it, so an edit to an earlier record shows.
function append(root: string, run: string, step: string, observed: Observed, by: string | undefined): TraceRecord {
  const file = path.join(root, traceDirectory, `${run}.jsonl`);
  const previous = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').map(line => line.trim()).filter(Boolean).pop() : undefined;
  const record: TraceRecord = {version: 1, run, route: 'tracked', step, observed, at: new Date().toISOString(), by: by ?? tryGit(root, ['config', 'user.name']), prev: previous ? sha(previous) : null};
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.appendFileSync(file, JSON.stringify(record) + '\n');
  return record;
}

export function recordStep(root: string, change: string, step: string, by?: string): RecordResult {
  if (!steps.includes(step)) throw Error(`Use trace record --change NAME --step STEP [--by NAME], where STEP is one of ${steps.join(', ')}`);
  const observed = observe(root, change);
  const state = observed.change as ChangeState, decisions = observed.decisions as {plan: string | null; acceptance: string | null};
  // When the judge is asked to accept, the content of the change folder in that
  // commit is noted, so a later check can tell that the folder is still what
  // was accepted without needing the commit.
  if (step === acceptanceRequested) {
    observed.candidate = observed.head;
    const committed = state.path !== null && [...tree(root, observed.head).keys()].some(file => file.startsWith(state.path + '/'));
    state.digest = committed ? folderDigest(root, observed.head, state.path as string) : null;
  }
  // Apply may not start on a plan that is not approved. OpenSpec hands out this
  // hook before the schema's own approval check, so the command refuses here
  // and writes nothing. A schema without tasks has no plan to approve.
  if (step === 'change.apply.before' && state.tracksTasks && decisions.plan !== 'approve') {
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
