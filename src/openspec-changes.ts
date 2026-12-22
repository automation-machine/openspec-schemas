// The one place where decision and trace code reads OpenSpec's change layout
// (Decision 037): an OpenSpec upgrade that moves files changes this adapter,
// not the layers above it.
import fs from 'node:fs';
import path from 'node:path';
import {local} from './core.js';

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// A link is refused when a request is written. Afterwards it must not stop the
// decisions from being listed, so with `listLinks` it is one of the files.
function files(root: string, directory: string, listLinks = false): string[] {
  const absolute = local(root, directory);
  if (!fs.existsSync(absolute)) return [];
  return fs.readdirSync(absolute, {withFileTypes: true}).flatMap(entry => {
    const relative = `${directory}/${entry.name}`;
    if (entry.isSymbolicLink() && listLinks) return [relative];
    if (entry.isSymbolicLink()) throw Error(`Symlink not supported: ${relative}`);
    return entry.isDirectory() ? files(root, relative, listLinks) : entry.isFile() ? [relative] : [];
  });
}

// Planning files a reader approves for a change: the proposal, its design or
// decision, every spec delta and the task list. OpenSpec reads only Markdown
// under specs/, so a file that a system or an editor leaves there is not plan.
export function proposalApprovalPaths(root: string, change: string, listLinks = false): string[] {
  if (!kebab.test(change)) throw Error('Change must be a kebab-case name');
  const directory = `openspec/changes/${change}`;
  if (!fs.existsSync(path.join(local(root, directory), 'proposal.md'))) throw Error(`No proposal found for change ${change} at ${directory}/proposal.md`);
  const named = ['proposal.md', 'decision.md', 'design.md', 'tasks.md'].map(name => `${directory}/${name}`).filter(file => fs.existsSync(local(root, file)));
  return [...named, ...files(root, `${directory}/specs`, listLinks).filter(file => file.endsWith('.md'))].sort();
}

// A change is active while its proposal is in the active folder. The folder
// alone does not tell: Git leaves it behind when it holds an ignored file.
export function isActiveChange(root: string, change: string): boolean {
  return kebab.test(change) && fs.existsSync(path.join(root, 'openspec/changes', change, 'proposal.md'));
}

// A task as OpenSpec counts it: any list marker, and any mark in the box means
// done. The first group is the text before the box and the second the mark.
export const taskBox = /^(\s*(?:[-*+]|\d{1,9}[.)])\s*)\[(?:\s*([^\]\s]?)\s*\](?![([])|\s+\])/;

// Bookkeeping that follows an approval must not make it stale: ticking a task
// off, and recording the approval as `status:` in decision.md's frontmatter.
// The answer in the decision queue is the approval; the status line repeats it.
export function normalizeBookkeeping(file: string, text: string): string {
  if (/(^|\/)tasks\.md$/.test(file)) return text.split('\n').map(line => line.replace(taskBox, '$1[ ]')).join('\n');
  if (/(^|\/)decision\.md$/.test(file)) return text.replace(/^(---\n(?:(?!---\n)[^\n]*\n)*?)status:[^\n]*/, '$1status:');
  return text;
}

const archiveDate = /^\d{4}-\d{2}-\d{2}-/;

// The change a path belongs to, active or archived, or null for other paths.
// OpenSpec archives a change as openspec/changes/archive/<date>-<change>/.
export function changeOfPath(file: string): {change: string; archived: boolean} | null {
  const parts = file.split('/');
  if (parts[0] !== 'openspec' || parts[1] !== 'changes' || parts.length < 4) return null;
  if (parts[2] !== 'archive') return {change: parts[2], archived: false};
  if (parts.length < 5 || !archiveDate.test(parts[3])) return null;
  return {change: parts[3].replace(archiveDate, ''), archived: true};
}

// Where a change is among a commit's or a working tree's files. The newest
// archive folder counts when a name was archived more than once.
export type ChangeFolder = {state: 'active' | 'archived' | 'absent'; path: string | null};
export function changeFolderAmong(files: Iterable<string>, change: string): ChangeFolder {
  const archived = new Set<string>();
  for (const file of files) {
    const found = changeOfPath(file);
    if (found?.change !== change) continue;
    if (!found.archived) return {state: 'active', path: `openspec/changes/${change}`};
    archived.add(file.split('/').slice(0, 4).join('/'));
  }
  const newest = [...archived].sort().pop();
  return newest ? {state: 'archived', path: newest} : {state: 'absent', path: null};
}
