// Removes a finished change's worktree and branches after integration. It removes only what
// it can prove is finished and reports what it kept and why, so every agent shows the same
// result. It reports and guides; it never fails because work was kept.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {config} from './core.js';
import {githubAccess, type HostAccess} from './ci-github.js';

export type CleanupEntry = {kind: 'worktree' | 'local-branch' | 'remote-branch'; name: string; reason?: string};
export type CleanupReport = {
  version: 1; branch: string; integrationBranch: string; enabled: boolean; dryRun: boolean;
  removed: CleanupEntry[]; kept: CleanupEntry[]; gone: CleanupEntry[]; notes: string[];
};
type Options = {dryRun?: boolean; access?: HostAccess};
type Worktree = {path: string; branch?: string};

function git(cwd: string, args: string[]): {status: number; stdout: string; stderr: string} {
  const result = spawnSync('git', args, {cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true, env: {...process.env, GIT_TERMINAL_PROMPT: '0'}});
  if (result.error) throw Error(`Git could not run: ${result.error.message}`);
  return {status: result.status ?? 1, stdout: result.stdout, stderr: result.stderr};
}
const first = (text: string): string => text.trim().split(/\r?\n/)[0] ?? '';
// Paths from Git use forward slashes; compare them the way the platform's file system does.
const samePath = (a: string, b: string): boolean => {
  const norm = (p: string): string => { let r = p; try { r = fs.realpathSync(p); } catch { /* A removed folder compares by its text. */ } r = path.resolve(r); return process.platform === 'win32' ? r.toLowerCase() : r; };
  return norm(a) === norm(b);
};

function worktrees(root: string): Worktree[] {
  const out = git(root, ['worktree', 'list', '--porcelain']);
  if (out.status !== 0) throw Error(`Could not list worktrees: ${first(out.stderr)}`);
  return out.stdout.split(/\r?\n\r?\n/).filter(Boolean).map(block => {
    const lines = block.split(/\r?\n/);
    const wt = lines.find(l => l.startsWith('worktree '))?.slice(9) ?? '';
    const branch = lines.find(l => l.startsWith('branch refs/heads/'))?.slice('branch refs/heads/'.length);
    return {path: wt, branch};
  });
}

// owner/name of a GitHub origin, from an https or ssh URL.
function githubRepository(root: string): string | undefined {
  const url = first(git(root, ['config', '--get', 'remote.origin.url']).stdout);
  return /github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?\/?$/.exec(url)?.[1];
}

// Merged means provably merged: the tip is part of the remote integration branch, or GitHub
// reports a pull request from this branch merged with exactly this tip.
function merged(root: string, branch: string, tip: string, integration: string, access: HostAccess): {merged: boolean; why: string} {
  // An explicit refspec updates origin/<integration> even when the clone has no default one.
  const fetched = git(root, ['fetch', '-q', 'origin', `+refs/heads/${integration}:refs/remotes/origin/${integration}`]);
  if (fetched.status !== 0) return {merged: false, why: `could not fetch origin/${integration}: ${first(fetched.stderr) || 'fetch failed'}`};
  const ancestor = git(root, ['merge-base', '--is-ancestor', tip, `refs/remotes/origin/${integration}`]);
  if (ancestor.status === 0) return {merged: true, why: `part of origin/${integration}`};
  if (ancestor.status !== 1) return {merged: false, why: `could not compare with origin/${integration}`};
  const repository = githubRepository(root);
  if (!repository) return {merged: false, why: `not part of origin/${integration}, and origin is not a GitHub repository`};
  const owner = repository.split('/')[0];
  const response = access(`repos/${repository}/pulls?state=closed&base=${encodeURIComponent(integration)}&head=${encodeURIComponent(`${owner}:${branch}`)}&per_page=100`);
  if (response.problem || response.status !== 200 || !Array.isArray(response.data)) return {merged: false, why: `not part of origin/${integration}, and GitHub could not confirm a merged pull request (${response.problem ?? 'unexpected response'})`};
  const hit = response.data.some(pr => pr && typeof pr === 'object' && (pr as any).merged_at && (pr as any).head?.sha === tip && (pr as any).base?.ref === integration);
  return hit ? {merged: true, why: 'its pull request was merged on GitHub with this tip'}
    : {merged: false, why: `not part of origin/${integration}, and GitHub reports no merged pull request with this tip`};
}

export function cleanup(root: string, branchArgument: string | undefined, options: Options = {}): CleanupReport {
  const settings = config(root);
  const integration = settings.acceptance.branch;
  const current = first(git(root, ['symbolic-ref', '--quiet', '--short', 'HEAD']).stdout);
  const branch = branchArgument ?? current;
  if (!branch) throw Error('Name the branch to clean up: this checkout has no branch.');
  const report: CleanupReport = {version: 1, branch, integrationBranch: integration, enabled: settings.cleanup.enabled, dryRun: !!options.dryRun, removed: [], kept: [], gone: [], notes: []};
  if (!report.enabled) { report.notes.push('Cleanup is off (cleanup.enabled: false in .automa/config.yaml). Nothing was removed.'); return report; }
  const keep = (kind: CleanupEntry['kind'], name: string, reason: string): CleanupReport => { report.kept.push({kind, name, reason}); return report; };

  if (branch === integration) return keep('local-branch', branch, `${branch} is the integration branch`);
  const tip = first(git(root, ['rev-parse', '--verify', '-q', `refs/heads/${branch}`]).stdout);
  if (!tip) throw Error(`Unknown branch ${branch}: no local branch with that name.`);
  const top = first(git(root, ['rev-parse', '--show-toplevel']).stdout);

  const found = worktrees(root).find(w => w.branch === branch);
  if (found && samePath(found.path, top)) {
    keep('worktree', found.path, 'this is the checkout the command runs in');
    report.notes.push(`Switch to ${integration} with "git switch ${integration}", or run the command from the main checkout, then run "automa cleanup ${branch}" again.`);
    return report;
  }
  const verdict = merged(root, branch, tip, integration, options.access ?? githubAccess());
  if (!verdict.merged) return keep('local-branch', branch, `not merged into ${integration}: ${verdict.why}`);
  const linked = found && !samePath(found.path, worktrees(root)[0]?.path ?? '') ? found : undefined;
  if (found && !linked) return keep('worktree', found.path, `${branch} is checked out in the main checkout`);
  if (linked) {
    const status = git(linked.path, ['status', '--porcelain']);
    const files = status.stdout.split(/\r?\n/).filter(Boolean);
    if (status.status !== 0) return keep('worktree', linked.path, `could not read its status: ${first(status.stderr)}`);
    if (files.length) return keep('worktree', linked.path, `has uncommitted or untracked files: ${files.slice(0, 3).map(l => l.slice(3)).join(', ')}${files.length > 3 ? `, and ${files.length - 3} more` : ''}`);
  }
  // ls-remote matches a name at any slash boundary, so ask for the full ref and keep only that line.
  const ref = `refs/heads/${branch}`;
  const remote = git(root, ['ls-remote', 'origin', ref]).stdout.split(/\r?\n/).map(line => line.split(/\s+/)).find(parts => parts[1] === ref)?.[0];
  // The remote branch may be behind the merged tip, such as when the acceptance and archive commits
  // were never pushed to it. That loses nothing, because every commit is already on the integration
  // branch. Commits that are not there stay, so someone else's pushed work is never deleted.
  if (remote && remote !== tip && git(root, ['merge-base', '--is-ancestor', remote, `refs/remotes/origin/${integration}`]).status !== 0) {
    return keep('remote-branch', `origin/${branch}`, `origin/${branch} is at ${remote.slice(0, 7)}, which has commits that are not part of origin/${integration}; nothing was removed`);
  }

  const remove = (kind: CleanupEntry['kind'], name: string, run: () => {status: number; stderr: string}): boolean => {
    if (options.dryRun) { report.removed.push({kind, name}); return true; }
    const result = run();
    if (result.status === 0) { report.removed.push({kind, name}); return true; }
    keep(kind, name, first(result.stderr) || 'removal failed');
    return false;
  };
  if (linked) {
    const removal = remove('worktree', linked.path, () => git(root, ['worktree', 'remove', linked.path]));
    if (!removal) {
      // On Windows a process that runs in the folder, such as the agent's own shell, keeps the empty folder
      // alive after Git deleted its files and registration. The branches are free then, so go on and
      // keep only the folder.
      const registered = worktrees(root).some(w => samePath(w.path, linked.path));
      const entry = report.kept.find(e => e.kind === 'worktree' && e.name === linked.path);
      if (registered || !entry) return report;
      // The worktree is gone as far as Git is concerned, so it is listed as removed, with the folder as a note.
      report.kept.splice(report.kept.indexOf(entry), 1);
      const left = fs.existsSync(linked.path) ? fs.readdirSync(linked.path).length : 0;
      report.removed.push({kind: 'worktree', name: linked.path, reason: left
        ? `its registration and most of its files; the folder could not be fully deleted and still holds ${left} ${left === 1 ? 'entry' : 'entries'} (${entry.reason}). Delete it when no process uses it`
        : `its files and registration; the empty folder could not be deleted (${entry.reason}). Delete it when no process uses it`});
    }
  }
  if (!remove('local-branch', branch, () => git(root, ['branch', '-D', branch]))) return report;
  if (remote) remove('remote-branch', `origin/${branch}`, () => git(root, ['push', '-q', `--force-with-lease=${ref}:${remote}`, 'origin', `:${ref}`]));
  else report.gone.push({kind: 'remote-branch', name: `origin/${branch}`, reason: 'already deleted on origin'});
  return report;
}

export function cleanupText(report: CleanupReport): string {
  const lines = [`Cleanup of ${report.branch} (integration branch: ${report.integrationBranch})${report.dryRun ? ' - dry run, nothing was removed' : ''}`];
  const list = (title: string, entries: CleanupEntry[]): void => { if (entries.length) { lines.push(`${title}:`); for (const e of entries) lines.push(`  ${e.kind} ${e.name}${e.reason ? `: ${e.reason}` : ''}`); } };
  list(report.dryRun ? 'Would remove' : 'Removed', report.removed);
  list('Already gone', report.gone);
  list('Kept', report.kept);
  for (const note of report.notes) lines.push(note);
  if (!report.removed.length && !report.kept.length && !report.gone.length && !report.notes.length) lines.push('Nothing to clean up.');
  return lines.join('\n');
}
