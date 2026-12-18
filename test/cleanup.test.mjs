import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {stringify} from 'yaml';
import {config, defaults} from '../dist/core.js';

const write = (root, file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), text); };
function settings(t, raw) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automa cleanup '));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  write(root, '.automa/config.yaml', stringify(raw));
  return root;
}

test('cleanup is on unless the setting turns it off [CLEAN-006] [Test-type: Integration] [Case: default-on] [Coverage: positive]', t => {
  assert.equal(defaults().cleanup.enabled, true);
  assert.equal(config(settings(t, {docsRoot: 'docs'})).cleanup.enabled, true);
  assert.equal(config(settings(t, {cleanup: {enabled: true}})).cleanup.enabled, true);
  assert.equal(config(settings(t, {cleanup: {enabled: false}})).cleanup.enabled, false);
});

test('a cleanup setting that is not a boolean is rejected [CLEAN-006] [Test-type: Integration] [Case: reject-invalid] [Coverage: negative]', t => {
  for (const enabled of ['yes', 1, null]) assert.throws(() => config(settings(t, {cleanup: {enabled}})), /cleanup\.enabled must be boolean/);
  assert.throws(() => config(settings(t, {cleanup: {enable: true}})), /Unknown cleanup key: enable/);
});

// Integration tests use real Git: a bare origin, the main checkout and linked worktrees.
// origin's configured URL names GitHub, and insteadOf sends the traffic to the bare repository,
// so the merged-pull-request check can parse the repository like a real project's.
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cleanup, cleanupText} from '../dist/cleanup.js';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const git = (cwd, ...args) => execFileSync('git', args, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
const commit = (cwd, file, text, message) => { write(cwd, file, text); git(cwd, 'add', '-A'); git(cwd, 'commit', '-q', '-m', message); };
const branches = cwd => git(cwd, 'branch', '--format=%(refname:short)').split(/\r?\n/).filter(Boolean);
const remoteBranches = origin => git(origin, 'for-each-ref', '--format=%(refname:short)', 'refs/heads').split(/\r?\n/).filter(Boolean);

function repository(t, extraConfig = {}) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'automa clean '));
  t.after(() => fs.rmSync(base, {recursive: true, force: true}));
  const origin = path.join(base, 'origin.git'), main = path.join(base, 'main checkout');
  git(base, 'init', '-q', '--bare', '-b', 'main', origin);
  git(base, 'init', '-q', '-b', 'main', main);
  git(main, 'config', 'user.name', 'Cleanup Test'); git(main, 'config', 'user.email', 'cleanup@example.invalid');
  git(main, 'config', 'remote.origin.url', 'https://github.com/example/service.git');
  git(main, 'config', `url.${origin.replace(/\\/g, '/')}.insteadOf`, 'https://github.com/example/service.git');
  commit(main, '.automa/config.yaml', stringify(extraConfig), 'Start');
  git(main, 'push', '-q', 'origin', 'main');
  // A change on its own branch in its own worktree, pushed to origin.
  const change = (name, file = `${name}.txt`) => {
    const tree = path.join(base, `worktree ${name}`);
    git(main, 'worktree', 'add', '-q', '-b', name, tree);
    commit(tree, file, `${name}\n`, `Change ${name}`);
    git(tree, 'push', '-q', 'origin', name);
    return tree;
  };
  const mergeAndPush = name => { git(main, 'merge', '-q', '--no-ff', '--no-edit', name); git(main, 'push', '-q', 'origin', 'main'); };
  const squashAndPush = name => { git(main, 'merge', '-q', '--squash', name); git(main, 'commit', '-q', '-m', `Squash ${name}`); git(main, 'push', '-q', 'origin', 'main'); };
  const run = (...args) => { const r = spawnSync(process.execPath, [cli, 'cleanup', ...args, '--json', '--root', main], {encoding: 'utf8'}); return {...r, report: r.stdout ? JSON.parse(r.stdout) : undefined}; };
  return {base, origin, main, change, mergeAndPush, squashAndPush, run};
}
const kinds = entries => entries.map(e => `${e.kind}:${e.name}`);

test('a merged change loses its worktree and both branches [CLEAN-001] [Test-type: Integration] [Case: merged-removed] [Coverage: positive]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  const result = r.run('add-feature');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(kinds(result.report.removed), [`worktree:${tree.replace(/\\/g, '/')}`, 'local-branch:add-feature', 'remote-branch:origin/add-feature']);
  assert.equal(fs.existsSync(tree), false);
  assert.deepEqual(branches(r.main), ['main']);
  assert.deepEqual(remoteBranches(r.origin), ['main']);
});

test('a branch that is not merged keeps everything [CLEAN-001] [Test-type: Integration] [Case: unmerged-kept] [Coverage: negative]', t => {
  const r = repository(t), tree = r.change('add-feature');
  const result = r.run('add-feature');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.report.removed, []);
  assert.match(result.report.kept[0].reason, /^not merged into main/);
  assert.equal(fs.existsSync(tree), true);
  assert.deepEqual(branches(r.main).sort(), ['add-feature', 'main']);
  assert.deepEqual(remoteBranches(r.origin).sort(), ['add-feature', 'main']);
});

test('a remote branch the host already deleted is reported as gone [CLEAN-001] [Test-type: Integration] [Case: remote-gone] [Coverage: boundary]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  git(r.origin, 'branch', '-q', '-D', 'add-feature');
  const result = r.run('add-feature');
  assert.deepEqual(kinds(result.report.removed), [`worktree:${tree.replace(/\\/g, '/')}`, 'local-branch:add-feature']);
  assert.deepEqual(kinds(result.report.gone), ['remote-branch:origin/add-feature']);
  assert.deepEqual(branches(r.main), ['main']);
});

// A squash merge leaves the tip outside main's history, so only GitHub can say it was merged.
const pull = (sha, mergedAt = '2026-12-18T10:00:00Z', base = 'main') => ({status: 200, data: [{merged_at: mergedAt, head: {sha}, base: {ref: base}}]});

test('a squash-merged pull request counts as merged [CLEAN-002] [Test-type: Integration] [Case: pr-merged] [Coverage: positive]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.squashAndPush('add-feature');
  const tip = git(r.main, 'rev-parse', 'add-feature');
  const asked = [];
  const report = cleanup(r.main, 'add-feature', {access: endpoint => { asked.push(endpoint); return pull(tip); }});
  assert.match(asked[0], /^repos\/example\/service\/pulls\?state=closed&base=main&head=example%3Aadd-feature/);
  assert.deepEqual(kinds(report.removed), [`worktree:${tree.replace(/\\/g, '/')}`, 'local-branch:add-feature', 'remote-branch:origin/add-feature']);
  assert.deepEqual(branches(r.main), ['main']);
});

test('a pull request that does not match the tip, or cannot be checked, keeps the branch [CLEAN-002] [Test-type: Integration] [Case: pr-unconfirmed] [Coverage: negative]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.squashAndPush('add-feature');
  const tip = git(r.main, 'rev-parse', 'add-feature');
  const attempts = {
    otherTip: {status: 200, data: [{merged_at: '2026-12-18T10:00:00Z', head: {sha: 'f'.repeat(40)}, base: {ref: 'main'}}]},
    otherBase: pull(tip, '2026-12-18T10:00:00Z', 'feature-base'),
    notMerged: pull(tip, null),
    unavailable: {status: 0, problem: 'github-cli-unavailable'},
  };
  for (const [name, response] of Object.entries(attempts)) {
    const report = cleanup(r.main, 'add-feature', {access: () => response});
    assert.deepEqual(report.removed, [], name);
    assert.match(report.kept[0].reason, /^not merged into main: not part of origin\/main, and GitHub (reports no merged pull request with this tip|could not confirm a merged pull request \(github-cli-unavailable\))/, name);
    assert.equal(fs.existsSync(tree), true, name);
  }
});

test('a worktree with untracked or modified files keeps the branch too [CLEAN-003] [Test-type: Integration] [Case: dirty-kept] [Coverage: negative]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  write(tree, 'notes.txt', 'scratch\n');
  let result = r.run('add-feature');
  assert.deepEqual(result.report.removed, []);
  assert.match(result.report.kept[0].reason, /^has uncommitted or untracked files: notes\.txt$/);
  fs.rmSync(path.join(tree, 'notes.txt'));
  write(tree, 'add-feature.txt', 'edited\n');
  result = r.run('add-feature');
  assert.deepEqual(result.report.removed, []);
  assert.match(result.report.kept[0].reason, /add-feature\.txt/);
  assert.equal(fs.existsSync(tree), true);
  assert.deepEqual(branches(r.main).sort(), ['add-feature', 'main']);
  assert.deepEqual(remoteBranches(r.origin).sort(), ['add-feature', 'main']);
});

test('a clean worktree is removed beside a dirty one [CLEAN-003] [Test-type: Integration] [Case: clean-beside-dirty] [Coverage: positive]', t => {
  const r = repository(t), clean = r.change('clean-one'), dirty = r.change('dirty-one');
  r.mergeAndPush('clean-one'); r.mergeAndPush('dirty-one');
  write(dirty, 'scratch.txt', 'x\n');
  assert.deepEqual(r.run('dirty-one').report.removed, []);
  assert.equal(r.run('clean-one').report.removed.length, 3);
  assert.equal(fs.existsSync(clean), false);
  assert.equal(fs.existsSync(dirty), true);
});

test('the integration branch and the checkout the command runs in stay [CLEAN-004] [Test-type: Integration] [Case: protected] [Coverage: negative]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  const onMain = r.run('main');
  assert.deepEqual(onMain.report.removed, []);
  assert.match(onMain.report.kept[0].reason, /main is the integration branch/);
  // From inside the worktree itself, the command refuses and says how to go on.
  const inside = spawnSync(process.execPath, [cli, 'cleanup', '--json', '--root', tree], {encoding: 'utf8'});
  const report = JSON.parse(inside.stdout);
  assert.equal(inside.status, 0, inside.stderr);
  assert.deepEqual(report.removed, []);
  assert.equal(report.kept[0].reason, 'this is the checkout the command runs in');
  assert.match(report.notes[0], /git switch main/);
  assert.equal(fs.existsSync(tree), true);
  // A branch checked out in the main checkout cannot be removed from elsewhere.
  git(r.main, 'switch', '-q', '-c', 'in-main');
  git(r.main, 'push', '-q', 'origin', 'in-main');
  const checkedOut = cleanup(tree, 'in-main');
  assert.deepEqual(checkedOut.removed, []);
  assert.match(checkedOut.kept[0].reason, /checked out in the main checkout/);
});

test('running from the main checkout with the branch name removes the worktree [CLEAN-004] [Test-type: Integration] [Case: from-main] [Coverage: positive]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  assert.equal(r.run('add-feature').report.removed.length, 3);
  assert.equal(fs.existsSync(tree), false);
});

test('an unknown branch is a usage error [CLEAN-004] [Test-type: Integration] [Case: unknown-branch] [Coverage: negative]', t => {
  const r = repository(t);
  const result = r.run('no-such-branch');
  assert.equal(result.status, 2);
  assert.match(result.stdout + result.stderr, /Unknown branch no-such-branch/);
});

test('the report lists what was removed and kept, and exits 0 [CLEAN-005] [Test-type: Integration] [Case: json-report] [Coverage: positive]', t => {
  const r = repository(t), done = r.change('done'), open = r.change('open');
  r.mergeAndPush('done');
  const finished = r.run('done');
  const unfinished = r.run('open');
  assert.equal(finished.status, 0); assert.equal(unfinished.status, 0);
  assert.equal(finished.report.version, 1);
  assert.equal(finished.report.integrationBranch, 'main');
  assert.equal(finished.report.removed.length, 3);
  assert.equal(unfinished.report.kept[0].kind, 'local-branch');
  assert.ok(unfinished.report.kept[0].reason);
  const text = cleanupText(unfinished.report);
  assert.match(text, /^Cleanup of open \(integration branch: main\)\nKept:\n  local-branch open: not merged into main/);
  assert.equal(fs.existsSync(done), false); assert.equal(fs.existsSync(open), true);
});

test('a dry run reports what it would remove and removes nothing [CLEAN-005] [Test-type: Integration] [Case: dry-run] [Coverage: boundary]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  const result = r.run('add-feature', '--dry-run');
  assert.equal(result.report.dryRun, true);
  assert.equal(result.report.removed.length, 3);
  assert.match(cleanupText(result.report), /dry run, nothing was removed\nWould remove:/);
  assert.equal(fs.existsSync(tree), true);
  assert.deepEqual(branches(r.main).sort(), ['add-feature', 'main']);
  assert.deepEqual(remoteBranches(r.origin).sort(), ['add-feature', 'main']);
});

test('cleanup.enabled false removes nothing and says so [CLEAN-006] [Test-type: Integration] [Case: off] [Coverage: boundary]', t => {
  const r = repository(t, {cleanup: {enabled: false}}), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  const result = r.run('add-feature');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.report.enabled, false);
  assert.deepEqual(result.report.removed, []);
  assert.match(result.report.notes[0], /^Cleanup is off \(cleanup\.enabled: false/);
  assert.equal(fs.existsSync(tree), true);
  assert.deepEqual(branches(r.main).sort(), ['add-feature', 'main']);
});

test('a remote branch with commits that are not merged keeps everything [CLEAN-003] [Test-type: Integration] [Case: remote-moved] [Coverage: boundary]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  // Someone pushed more work to the branch on origin after it was merged; this checkout does not have it.
  commit(tree, 'more.txt', 'more\n', 'More work');
  git(tree, 'push', '-q', 'origin', 'add-feature');
  git(tree, 'reset', '-q', '--hard', 'HEAD~1');
  const result = r.run('add-feature');
  assert.deepEqual(result.report.removed, []);
  assert.match(result.report.kept[0].reason, /^origin\/add-feature is at [0-9a-f]{7}, which has commits that are not part of origin\/main; nothing was removed$/);
  assert.equal(fs.existsSync(tree), true);
  assert.deepEqual(branches(r.main).sort(), ['add-feature', 'main']);
});

test('a remote branch that is behind the merged tip is removed [CLEAN-001] [Test-type: Integration] [Case: remote-behind] [Coverage: boundary]', t => {
  const r = repository(t), tree = r.change('add-feature');
  // The branch gained a commit that was never pushed to it, then main took the branch as it was.
  commit(tree, 'later.txt', 'later\n', 'Acceptance and archive');
  r.mergeAndPush('add-feature');
  assert.notEqual(git(r.origin, 'rev-parse', 'add-feature'), git(r.main, 'rev-parse', 'add-feature'));
  const result = r.run('add-feature');
  assert.deepEqual(kinds(result.report.removed), [`worktree:${tree.replace(/\\/g, '/')}`, 'local-branch:add-feature', 'remote-branch:origin/add-feature']);
  assert.deepEqual(remoteBranches(r.origin), ['main']);
});

test('more than one branch name is a usage error and changes nothing [CLEAN-005] [Test-type: Integration] [Case: bad-usage] [Coverage: negative]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  const result = spawnSync(process.execPath, [cli, 'cleanup', 'add-feature', 'other', '--root', r.main], {encoding: 'utf8'});
  assert.equal(result.status, 2);
  assert.match(result.stdout + result.stderr, /Use cleanup \[BRANCH\] \[--dry-run\] \[--json\] \[--root PATH\]/);
  assert.equal(fs.existsSync(tree), true);
  assert.deepEqual(branches(r.main).sort(), ['add-feature', 'main']);
});

import {spawn} from 'node:child_process';
test('a worktree folder held by a running process does not stop the branches from going [CLEAN-001] [Test-type: Integration] [Case: folder-locked] [Coverage: boundary]', async t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  // The agent's own shell runs in the worktree. Windows then refuses to delete the folder; elsewhere the removal works.
  const holder = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {cwd: tree, stdio: 'ignore'});
  const result = r.run('add-feature');
  // Stop the holder before the fixture is deleted, or the locked folder would block that cleanup.
  await new Promise(done => { holder.once('exit', done); holder.kill(); });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(branches(r.main), ['main']);
  assert.deepEqual(remoteBranches(r.origin), ['main']);
  assert.equal(git(r.main, 'worktree', 'list', '--porcelain').includes(tree.replace(/\\/g, '/')), false);
  if (process.platform === 'win32') {
    assert.deepEqual(kinds(result.report.removed), [`worktree:${tree.replace(/\\/g, '/')}`, 'local-branch:add-feature', 'remote-branch:origin/add-feature']);
    assert.match(result.report.removed[0].reason, /^its files and registration; the empty folder could not be deleted \(.*\)\. Delete it when no process uses it$/);
    assert.deepEqual(result.report.kept, []);
  } else {
    assert.equal(result.report.removed.length, 3);
  }
});

test('a remote branch with a similar name is never checked or deleted instead [CLEAN-003] [Test-type: Integration] [Case: similar-name] [Coverage: negative]', t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  // abc/add-feature sorts before add-feature and ends in the same name; it is merged, but add-feature on origin is not.
  git(r.main, 'push', '-q', 'origin', 'main:refs/heads/abc/add-feature');
  commit(tree, 'more.txt', 'more\n', 'More work');
  git(tree, 'push', '-q', 'origin', 'add-feature');
  git(tree, 'reset', '-q', '--hard', 'HEAD~1');
  const result = r.run('add-feature');
  assert.deepEqual(result.report.removed, []);
  assert.match(result.report.kept[0].reason, /^origin\/add-feature is at [0-9a-f]{7}, which has commits that are not part of origin\/main/);
  assert.deepEqual(remoteBranches(r.origin).sort(), ['abc/add-feature', 'add-feature', 'main']);
  assert.equal(fs.existsSync(tree), true);
});

test('a folder that still holds a locked subfolder is not called empty [CLEAN-001] [Test-type: Integration] [Case: folder-not-empty] [Coverage: boundary]', async t => {
  const r = repository(t), tree = r.change('add-feature');
  r.mergeAndPush('add-feature');
  // An empty subfolder is invisible to Git, so the worktree counts as clean. A process in it keeps it on Windows.
  const held = path.join(tree, 'logs');
  fs.mkdirSync(held);
  const holder = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {cwd: held, stdio: 'ignore'});
  const result = r.run('add-feature');
  await new Promise(done => { holder.once('exit', done); holder.kill(); });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(branches(r.main), ['main']);
  if (process.platform === 'win32') {
    assert.match(result.report.removed[0].reason, /^its registration and most of its files; the folder could not be fully deleted and still holds 1 entry \(.*\)\. Delete it when no process uses it$/);
  } else {
    assert.equal(result.report.removed.length, 3);
  }
});
