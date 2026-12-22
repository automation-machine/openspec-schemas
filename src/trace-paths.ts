// One classification of paths, shared by the record command and the flow check.
// Work is what the project owns and a record must explain. A folder name alone
// exempts nothing: only the files that belong in a folder are exempt, so code
// cannot hide among the decisions, the reviews, the trace or the changes.
import {changeOfPath} from './openspec-changes.js';

export const traceDirectory = '.automa/trace';
export const baselineFile = `${traceDirectory}/baseline`;

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PathKind = 'work' | 'trace' | 'bookkeeping' | 'change';

export function pathKind(file: string): PathKind {
  if (/^\.automa\/trace\/(?:[^/]+\.jsonl|baseline)$/.test(file)) return 'trace';
  if (/^\.automa\/decisions\/[^/]+\.yaml$/.test(file)) return 'bookkeeping';
  if (file.startsWith('.automa/reviews/')) return /\.(?:json|md|yaml)$/.test(file) ? 'bookkeeping' : 'work';
  // A change's own folder is guarded by its digest once the judge accepts. Its
  // name is kebab-case, as OpenSpec requires; any other folder there is work.
  if (kebab.test(changeOfPath(file)?.change ?? '')) return 'change';
  return 'work';
}

export const isWork = (file: string): boolean => pathKind(file) === 'work';
export const isTrace = (file: string): boolean => pathKind(file) === 'trace';

// Run files with these names are not the runs of a tracked change, so no
// change may have one.
export const reservedRun = (name: string): boolean => /^(?:direct|waiver|revert)-/.test(name);
