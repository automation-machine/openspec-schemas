// The one place where decision code reads OpenSpec's change layout
// (Decision 037): an OpenSpec upgrade that moves files changes this adapter,
// not the decision layer.
import fs from 'node:fs';
import path from 'node:path';
import {local} from './core.js';

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function files(root: string, directory: string): string[] {
  const absolute = local(root, directory);
  if (!fs.existsSync(absolute)) return [];
  return fs.readdirSync(absolute, {withFileTypes: true}).flatMap(entry => {
    const relative = `${directory}/${entry.name}`;
    if (entry.isSymbolicLink()) throw Error(`Symlink not supported: ${relative}`);
    return entry.isDirectory() ? files(root, relative) : entry.isFile() ? [relative] : [];
  });
}

// Planning files a reader approves for a change: the proposal, its design or
// decision, every spec delta and the task list.
export function proposalApprovalPaths(root: string, change: string): string[] {
  if (!kebab.test(change)) throw Error('Change must be a kebab-case name');
  const directory = `openspec/changes/${change}`;
  if (!fs.existsSync(path.join(local(root, directory), 'proposal.md'))) throw Error(`No proposal found for change ${change} at ${directory}/proposal.md`);
  const named = ['proposal.md', 'decision.md', 'design.md', 'tasks.md'].map(name => `${directory}/${name}`).filter(file => fs.existsSync(local(root, file)));
  return [...named, ...files(root, `${directory}/specs`)].sort();
}

// Ticking a task off during implementation must not make an approval stale.
export function normalizeTaskMarks(file: string, text: string): string {
  return /(^|\/)tasks\.md$/.test(file) ? text.replace(/^(\s*[-*] )\[[xX]\]/gm, '$1[ ]') : text;
}
