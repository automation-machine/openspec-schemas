// Reads committed content from Git objects, never from the working tree, so
// acceptance checks are independent of checkouts, line-ending settings and
// uncommitted edits.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {isTrace} from './trace-paths.js';

export const decisionsDirectory = '.automa/decisions/';
// Where Cliewen kept decisions; a base from before the move still has them there.
export const legacyDecisionsDirectory = '.cliewen-openspec/decisions/';

function git(root: string, args: string[]): {status: number, stdout: string, stderr: string} {
  const result = spawnSync('git', args, {cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true, env: {...process.env, GIT_TERMINAL_PROMPT: '0'}});
  if (result.error) throw Error(`Git could not run: ${result.error.message}`);
  return {status: result.status ?? 1, stdout: result.stdout, stderr: result.stderr};
}

function required(root: string, args: string[], what: string): string {
  const result = git(root, args);
  if (result.status !== 0) throw Error(`${what}: ${result.stderr.trim() || `git ${args[0]} failed`}`);
  return result.stdout;
}

// The full commit ID for a revision, or null when it does not name a commit.
export function commitOf(root: string, revision: string): string | null {
  const result = git(root, ['rev-parse', '--verify', '-q', `${revision}^{commit}`]);
  // Git answers an exclusion such as ^HEAD with a caret before the ID.
  return result.status === 0 && /^[0-9a-f]+$/.test(result.stdout.trim()) ? result.stdout.trim() : null;
}

// A SHA-256 over every file's path and object ID in the commit's tree,
// excluding decision files and the trace, so committing an answer or a record
// leaves it unchanged.
export function treeDigest(root: string, commit: string): string {
  const entries = required(root, ['ls-tree', '-r', '--full-tree', '-z', commit], `Cannot read the tree of ${commit}`)
    .split('\0').filter(Boolean)
    .map(entry => { const tab = entry.indexOf('\t'); return {path: entry.slice(tab + 1), object: entry.slice(0, tab).split(' ')[2]}; })
    .filter(entry => !entry.path.startsWith(decisionsDirectory) && !entry.path.startsWith(legacyDecisionsDirectory) && !isTrace(entry.path))
    .sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  // A line break in a name is written as NUL, which no name can hold, so one
  // name cannot stand for two files. All other names keep the digest that
  // earlier acceptances are bound to.
  return createHash('sha256').update(entries.map(entry => `${entry.object} ${entry.path.replaceAll('\n', '\0')}\n`).join('')).digest('hex');
}

// A file's text at a commit, or null when the commit has no such file.
export function fileAt(root: string, commit: string, file: string): string | null {
  const result = git(root, ['show', `${commit}:${file}`]);
  return result.status === 0 ? result.stdout : null;
}

// The paths of files under a directory at a commit.
export function filesAt(root: string, commit: string, directory: string): string[] {
  return required(root, ['ls-tree', '-r', '--name-only', '-z', commit, '--', directory], `Cannot list ${directory} at ${commit}`).split('\0').filter(Boolean);
}

export function isAncestor(root: string, ancestor: string, descendant: string): boolean {
  const result = git(root, ['merge-base', '--is-ancestor', ancestor, descendant]);
  if (result.status > 1) throw Error(`Cannot compare ${ancestor} and ${descendant}: ${result.stderr.trim()}`);
  return result.status === 0;
}

// Paths added, changed or removed between two commits; a rename counts as both.
export function changedPaths(root: string, from: string, to: string): string[] {
  return required(root, ['diff', '--name-only', '--no-renames', '-z', from, to], `Cannot compare ${from} and ${to}`).split('\0').filter(Boolean);
}

// Commits reachable from `to` but not from `from`, newest first.
export function commitsBetween(root: string, from: string, to: string): string[] {
  return required(root, ['rev-list', `${from}..${to}`], `Cannot list commits between ${from} and ${to}`).split(/\s+/).filter(Boolean);
}

// True when tracked files have no uncommitted changes. Untracked files do not
// affect a commit and are ignored; so is the trace, which no digest binds,
// unless a merge left a conflict in it.
export function trackedFilesClean(root: string): boolean {
  // Each entry is two status letters, a space and the path from the top folder;
  // without rename detection no entry has a second path.
  return required(root, ['status', '--porcelain', '-z', '--no-renames', '--untracked-files=no'], 'Cannot read the working tree status')
    .split('\0').filter(Boolean).every(entry => isTrace(entry.slice(3)) && !/^(?:U.|.U|AA|DD)/.test(entry));
}
