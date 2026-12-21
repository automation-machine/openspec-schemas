// One classification of paths, shared by the record command and the flow check.
// Work is what the project owns and a record must explain. A folder name alone
// exempts nothing: only the files that belong in a folder are exempt, so code
// cannot hide among the decisions, the reviews, the trace or the changes.
export const traceDirectory = '.automa/trace';
export const baselineFile = `${traceDirectory}/baseline`;

export type PathKind = 'work' | 'trace' | 'bookkeeping' | 'change';

export function pathKind(file: string): PathKind {
  if (/^\.automa\/trace\/(?:[^/]+\.jsonl|baseline)$/.test(file)) return 'trace';
  if (/^\.automa\/decisions\/[^/]+\.yaml$/.test(file)) return 'bookkeeping';
  if (file.startsWith('.automa/reviews/')) return /\.(?:json|md|yaml)$/.test(file) ? 'bookkeeping' : 'work';
  // A change's own folder is guarded by its digest once the judge accepts.
  if (changeFolderOf(file)) return 'change';
  return 'work';
}

// A change's folder has a kebab-case name, as OpenSpec requires, and `archive`
// is never a change. An archived change has its date before the name.
const kebab = '[a-z0-9]+(?:-[a-z0-9]+)*';
const activeFolder = new RegExp(`^openspec/changes/(?!archive/)(${kebab})/`);
const archivedFolder = new RegExp(`^openspec/changes/archive/\\d{4}-\\d{2}-\\d{2}-(${kebab})/`);
export function changeFolderOf(file: string): string | null {
  return file.match(activeFolder)?.[1] ?? file.match(archivedFolder)?.[1] ?? null;
}

export const isWork = (file: string): boolean => pathKind(file) === 'work';
