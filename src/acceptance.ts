// Candidate-bound acceptance: which changes an integration touches, which of
// them need an accepted `accept-change` decision, and whether they have one.
import {decisionsDirectory, filesAt, fileAt, changedPaths} from './git-objects.js';
import {decisionFromText, subjectName, type DecisionRecord} from './decisions.js';
import {changeOfPath} from './openspec-changes.js';

// Decision records as committed at a commit, read from Git objects.
export function decisionsAt(root: string, commit: string): DecisionRecord[] {
  return filesAt(root, commit, decisionsDirectory).filter(file => file.endsWith('.yaml'))
    .map(file => decisionFromText(fileAt(root, commit, file) as string, file));
}

export type TouchedChange = {change: string; approved: boolean; archived: boolean; needsAcceptance: boolean};

// A change needs acceptance once it is approved or archived; proposals and
// drafts before approval land without one (D4 in add-candidate-bound-acceptance).
export function touchedChanges(root: string, base: string, candidate: string, decisions = decisionsAt(root, candidate)): TouchedChange[] {
  const touched = new Set(changedPaths(root, base, candidate).map(changeOfPath).filter(owner => owner !== null).map(owner => owner.change));
  const archivedAtCandidate = new Set(filesAt(root, candidate, 'openspec/changes/archive').map(changeOfPath).filter(owner => owner?.archived).map(owner => owner?.change as string));
  return [...touched].sort().map(change => {
    const approved = decisions.some(record => record.point === 'approve-proposal' && subjectName(record.subject) === change && record.answer?.option === 'approve');
    const archived = archivedAtCandidate.has(change);
    return {change, approved, archived, needsAcceptance: approved || archived};
  });
}
