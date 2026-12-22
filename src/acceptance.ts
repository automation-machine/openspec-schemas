// Candidate-bound acceptance: which changes an integration touches, which of
// them need an accepted `accept-change` decision, and whether they have one.
import {decisionsDirectory, legacyDecisionsDirectory, filesAt, fileAt, changedPaths, commitOf, commitsBetween, isAncestor, treeDigest} from './git-objects.js';
import {decisionFromText, isTreeSubject, requestDigest, subjectName, type DecisionRecord} from './decisions.js';
import {config, version} from './core.js';
import {settingsAt} from './committed-settings.js';
import {changeOfPath} from './openspec-changes.js';
import {isTrace} from './trace-paths.js';

// Decision records as committed at a commit, read from Git objects.
export function decisionsAt(root: string, commit: string): DecisionRecord[] {
  return [...filesAt(root, commit, legacyDecisionsDirectory), ...filesAt(root, commit, decisionsDirectory)].filter(file => file.endsWith('.yaml'))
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

export type ChangeResult = {change: string; needsAcceptance: boolean; status: 'accepted' | 'not-needed' | 'missing'; reason: string; decision?: string};
export type CheckResult = {version: 1; base: string; candidate: string; result: 'pass' | 'fail'; message: string; changes: ChangeResult[]};


// The default base is the integration branch's local tip. The working tree
// only suggests the branch name; the branch's own committed settings decide,
// so a candidate that renames the branch cannot pick its own base.
function defaultBase(root: string): string {
  // Settings the candidate broke must not stop the check; the base's settings apply.
  let suggested = 'main';
  try { suggested = config(root).acceptance.branch; } catch { /* use main */ }
  const tip = commitOf(root, suggested);
  if (!tip) throw Error(`The integration branch ${suggested} does not exist; pass --base or set acceptance.branch`);
  const configured = settingsAt(root, tip).acceptance.branch;
  if (configured === suggested) return tip;
  const configuredTip = commitOf(root, configured);
  if (!configuredTip) throw Error(`The integration branch ${configured} does not exist; pass --base`);
  return configuredTip;
}

function resolve(root: string, revision: string, label: string): string {
  const commit = commitOf(root, revision);
  if (!commit) throw Error(`${label} ${revision} is not a commit`);
  return commit;
}

// An older Automa can fail a change that the project's own version accepts, so
// a failed check names the difference. The project's version is the one that
// last wrote its installed files, as the candidate holds it.
function olderThanProject(root: string, candidate: string): string {
  let project: unknown;
  try { project = (JSON.parse(fileAt(root, candidate, '.automa/manifest.json') ?? 'null') as {version?: unknown} | null)?.version; } catch { return ''; }
  const numbers = (text: string) => text.match(/^(\d+)\.(\d+)\.(\d+)/)?.slice(1).map(Number);
  const theirs = typeof project === 'string' ? numbers(project) : undefined, ours = numbers(version);
  if (!theirs || !ours) return '';
  // Only the numbers are repeated, because the candidate writes the rest of the text.
  const at = theirs.findIndex((part, index) => part !== ours[index]);
  if (at < 0 || theirs[at] < ours[at]) return '';
  return ` This project was last updated by Automa ${theirs.join('.')}, but this check runs Automa ${version}. An older version can fail a change that is accepted. Run the check with Automa ${theirs.join('.')} or newer.`;
}

// One accepted state per integration: each change that needs acceptance must
// have an accept answer for this base and exactly this tree.
export function checkIntegration(root: string, options: {candidate?: string; base?: string} = {}): CheckResult {
  const candidate = resolve(root, options.candidate ?? 'HEAD', 'Candidate');
  const base = options.base === undefined ? defaultBase(root) : resolve(root, options.base, 'Base');
  settingsAt(root, base);
  if (!isAncestor(root, base, candidate)) {
    return {version: 1, base, candidate, result: 'fail', message: `The range cannot be assessed: base ${base.slice(0, 12)} is not in the candidate's history, so history was rewritten or the candidate does not build on the base.`, changes: []};
  }
  const decisions = decisionsAt(root, candidate);
  const tree = treeDigest(root, candidate);
  const changes = touchedChanges(root, base, candidate, decisions).map((touched): ChangeResult => {
    if (!touched.needsAcceptance) return {change: touched.change, needsAcceptance: false, status: 'not-needed', reason: 'not yet approved; proposals and drafts land without acceptance'};
    const requests = decisions.filter(record => record.point === 'accept-change' && subjectName(record.subject) === touched.change && isTreeSubject(record.subject));
    const answered = requests.filter(record => record.answer !== undefined && record.answer.request === requestDigest(record));
    const accepted = answered.filter(record => record.answer?.option === 'accept');
    const match = accepted.find(record => isTreeSubject(record.subject) && record.subject.base === base && record.subject.tree === tree);
    if (match) return {change: touched.change, needsAcceptance: true, status: 'accepted', reason: 'accepted for this base and content', decision: match.id};
    const archived = archivedAfterAcceptance(root, base, candidate, accepted);
    if (archived) return {change: touched.change, needsAcceptance: true, status: 'accepted', reason: 'accepted, then archived: only openspec/changes/, openspec/specs/, decisions, reviews and the trace changed after acceptance', decision: archived};
    const reason = !requests.length ? 'no request: run decision request --point accept-change'
      : !answered.length ? 'not answered: the judge has not answered the acceptance request'
      : !accepted.length ? `answered with another option (${answered.map(record => record.answer?.option).join(', ')})`
      : !accepted.some(record => isTreeSubject(record.subject) && record.subject.base === base) ? 'base moved: the acceptance names another base; merge the integration branch and request acceptance again'
      : 'content changed: the candidate differs from the accepted content; request acceptance again';
    return {change: touched.change, needsAcceptance: true, status: 'missing', reason};
  });
  const missing = changes.filter(change => change.status === 'missing');
  const message = missing.length ? `${missing.length} change${missing.length === 1 ? '' : 's'} without acceptance: ${missing.map(change => change.change).join(', ')}.${olderThanProject(root, candidate)}`
    : changes.some(change => change.needsAcceptance) ? 'Every change that needs acceptance is accepted for this base and content.'
    : 'No tracked change needs acceptance in this integration.';
  return {version: 1, base, candidate, result: missing.length ? 'fail' : 'pass', message, changes};
}

// The archive the agent makes after `accept` needs no new acceptance: the
// accepted tree must be at a commit between the accepted base and the
// candidate, and everything after it may touch only changes, synced specs,
// decision files, test review records (closure writes one per capability) and
// the trace, whose last records are written after acceptance. Other changes
// there are checked on their own, so changes accepted together can be archived one push at a time. The accepted base must
// be in the base's history, so one push still integrates one accepted state.
const reviewsDirectory = '.automa/reviews/';
function archivedAfterAcceptance(root: string, base: string, candidate: string, accepted: DecisionRecord[]): string | null {
  const allowed = (file: string) => file.startsWith(decisionsDirectory) || file.startsWith(reviewsDirectory) || file.startsWith('openspec/specs/') || file.startsWith('openspec/changes/') || isTrace(file);
  for (const record of accepted) {
    if (!isTreeSubject(record.subject)) continue;
    const {tree, base: acceptedBase} = record.subject;
    if (!commitOf(root, acceptedBase) || !isAncestor(root, acceptedBase, base)) continue;
    const at = [acceptedBase, ...commitsBetween(root, acceptedBase, candidate)].find(commit => treeDigest(root, commit) === tree);
    if (at && changedPaths(root, at, candidate).every(allowed)) return record.id;
  }
  return null;
}

export function checkSummary(result: CheckResult): string {
  return [
    `${result.result === 'pass' ? 'PASS' : 'FAIL'} ${result.message}`,
    `base ${result.base.slice(0, 12)}, candidate ${result.candidate.slice(0, 12)}`,
    ...result.changes.map(change => `  ${change.change}: ${change.status} (${change.reason})`),
  ].join('\n');
}
