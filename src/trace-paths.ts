// One classification of paths, shared by the record command and the flow check.
// Work is what the project owns and a record must explain. A folder name alone
// exempts nothing: only the files that belong in a folder are exempt, so code
// cannot hide among the decisions, the reviews, the trace or the changes.
export const traceDirectory = '.automa/trace';
export const baselineFile = `${traceDirectory}/baseline`;

export type PathKind = 'work' | 'trace' | 'bookkeeping' | 'change';

export function pathKind(file: string): PathKind {
  if (/^\.automa\/trace\/(?:[^/]+\.jsonl|baseline)$/.test(file)) return 'trace';
  if (file.startsWith('.automa/decisions/')) return file.endsWith('.yaml') ? 'bookkeeping' : 'work';
  if (file.startsWith('.automa/reviews/')) return /\.(?:json|md|yaml)$/.test(file) ? 'bookkeeping' : 'work';
  // A change's own folder is guarded by its digest once the judge accepts.
  if (/^openspec\/changes\/(?!archive\/)[^/]+\//.test(file) || /^openspec\/changes\/archive\/\d{4}-\d{2}-\d{2}-[^/]+\//.test(file)) return 'change';
  return 'work';
}

export const isWork = (file: string): boolean => pathKind(file) === 'work';
