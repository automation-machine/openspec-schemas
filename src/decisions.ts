// Decision requests (Decision 036): pending questions with options, evidence,
// risks and a recommendation, answered through one command and bound to the
// exact content they concern. Records are data in .automa/decisions/;
// the ask/auto policy is a setting in .automa/config.yaml.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {Document, parseAllDocuments, Scalar} from 'yaml';
import {config, local} from './core.js';
import {decisionPoints} from './decision-settings.js';
import {changeFolderAmong, isActiveChange, normalizeBookkeeping, proposalApprovalPaths} from './openspec-changes.js';
import {commitOf, filesAt, isAncestor, trackedFilesClean, treeDigest} from './git-objects.js';
import {withStateLock} from './state-lock.js';

export const decisionDirectory = '.automa/decisions';
export const trustLimit = 'The answerer\'s identity is declared, not authenticated: the record shows who was named as answering, not who actually did.';
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const optionId = /^[a-z][a-z0-9-]*$/;
const placeholder = /REPLACE_WITH_|<REQUIRED>/;
const channels = ['terminal', 'agent', 'factory'] as const;

export type DecisionOption = {id: string; effect: string};
export type DecisionAnswer = {option: string; by: string; via: string; statement?: string; reason: string; at: string; request: string};
// Most points bind named files; accept-change binds a commit's tree and the
// base it was requested against, so the answer can be committed with it.
export type PathSubject = {name: string; baseline: string | null; paths: Record<string, string>};
export type TreeSubject = {change: string; base: string; candidate: string; tree: string};
export const isTreeSubject = (subject: PathSubject | TreeSubject): subject is TreeSubject => 'tree' in subject;
export const subjectName = (subject: PathSubject | TreeSubject): string => isTreeSubject(subject) ? subject.change : subject.name;
// Each point has fixed options, because the engine counts only one answer as
// yes: `approve` for a plan and `accept` for a result. They are checked when a
// request is written, not when a file is read, so earlier requests with other
// options still load and can be answered.
const fixedOptions: Record<string, string[]> = {
  'approve-proposal': ['approve', 'request-changes', 'reject'],
  'accept-change': ['accept', 'request-changes', 'reject'],
};

export type DecisionRecord = {
  version: 1; id: string; point: string; title: string; question: string;
  options: DecisionOption[]; evidence: string[]; risks: string[];
  recommendation: {option: string; reason: string};
  subject: PathSubject | TreeSubject;
  requested: {by: string; at: string};
  answer?: DecisionAnswer;
};
export type DecisionState = 'pending' | 'outdated' | 'answered' | 'stale';
export type DecisionView = DecisionRecord & {state: DecisionState; changedPaths: string[]; requestChanged: boolean; path: string};

const recordKeys = ['version', 'id', 'point', 'title', 'question', 'options', 'evidence', 'risks', 'recommendation', 'subject', 'requested', 'answer'];
const bodyKeys = ['title', 'question', 'options', 'evidence', 'risks', 'recommendation', 'requestedBy'];

function fail(message: string): never { throw Error(message); }
function text(value: unknown, name: string): string {
  if (typeof value !== 'string' || !value.trim()) fail(`${name} must be a nonempty string`);
  if (placeholder.test(value)) fail(`${name} still holds a template placeholder; replace it with the actual content`);
  return value;
}
function only(value: unknown, allowed: string[], name: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(`${name} must be a mapping`);
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(`Unknown ${name} field: ${key}`);
}
function list(value: unknown, name: string): string[] {
  if (!Array.isArray(value) || !value.length) fail(`${name} must be a nonempty list`);
  return value.map((item, index) => text(item, `${name}[${index}]`));
}

// One YAML document only, as the Go tool's approval reader requires: a second
// document could carry content that some readers see and others ignore.
export function parseOneDocument(source: string, name: string): unknown {
  const documents = parseAllDocuments(source);
  if (!Array.isArray(documents) || documents.length !== 1) fail(`${name} must contain exactly one YAML document`);
  const [document] = documents;
  if (document.errors.length) fail(`${name} is not valid YAML: ${document.errors[0].message}`);
  // Keep timestamps and other scalars as written, so every reader computes the same digest.
  return document.toJS({});
}

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortDeep((value as Record<string, unknown>)[key])]));
  return value;
}
const sha256 = (value: string) => `sha256:${createHash('sha256').update(value).digest('hex')}`;

export function requestDigest(record: DecisionRecord): string {
  const {answer: _answer, ...request} = record;
  return sha256(JSON.stringify(sortDeep(request)));
}

// One rule for reading bound text: CRLF becomes LF, so Windows checkouts with
// core.autocrlf bind the same content as LF checkouts.
export function contentDigest(root: string, file: string): string | null {
  if (file === decisionDirectory || file.startsWith(`${decisionDirectory}/`)) fail(`Decision files cannot be bound: ${file}`);
  const absolute = local(root, file);
  if (!fs.existsSync(absolute)) return null;
  return sha256(normalizeBookkeeping(file, fs.readFileSync(absolute, 'utf8').replace(/\r\n/g, '\n')));
}

function subjectPaths(root: string, point: string, subject: string): string[] {
  if (point === 'approve-proposal') return proposalApprovalPaths(root, subject);
  return fail(`Decision point ${point} defines no subject`);
}

// The candidate is the committed HEAD and the base the integration branch's
// tip; both must be settled before a judge can accept exactly this content.
function treeSubject(root: string, change: string): TreeSubject {
  if (!trackedFilesClean(root)) fail('accept-change needs a clean working tree: commit or stash the changes first, so the request binds what you will integrate');
  const branch = config(root).acceptance.branch;
  const base = commitOf(root, branch);
  if (!base) fail(`The integration branch ${branch} does not exist; set acceptance.branch or create the branch`);
  const candidate = commitOf(root, 'HEAD');
  if (!candidate) fail('accept-change needs a commit to accept');
  if (!isAncestor(root, base, candidate)) fail(`The tip of ${branch} is not in HEAD's history; merge ${branch} into this branch first, so acceptance covers the result you integrate`);
  // Requested on the branch tip itself, the base would equal the candidate and
  // the push check could never match the remote's tip.
  if (candidate === base) fail(`HEAD is the tip of ${branch}, so there is no new work to accept; commit the change on a branch and request acceptance there`);
  if (changeFolderAmong(filesAt(root, candidate, 'openspec/changes'), change).state === 'absent') fail(`HEAD holds no change named ${change}; check the name, or commit the change first`);
  return {change, base, candidate, tree: treeDigest(root, candidate)};
}

function candidateUnchanged(root: string, record: DecisionRecord): void {
  if (!isTreeSubject(record.subject)) return;
  const head = commitOf(root, 'HEAD');
  if (!head || treeDigest(root, head) !== record.subject.tree) fail(`Decision ${record.id} no longer matches HEAD: files other than decisions and the trace changed since the request; withdraw this request and write a new request for the current commit`);
}

function baseline(root: string): string | null {
  try { return execFileSync('git', ['rev-parse', '--verify', '-q', 'HEAD'], {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true}).trim() || null; }
  catch { return null; }
}

export function validateBody(raw: unknown): {title: string; question: string; options: DecisionOption[]; evidence: string[]; risks: string[]; recommendation: {option: string; reason: string}; requestedBy: string} {
  only(raw, bodyKeys, 'request');
  for (const key of bodyKeys) if (raw[key] === undefined) fail(`Request is missing ${key}`);
  if (!Array.isArray(raw.options) || raw.options.length < 2) fail('Request options must list at least two options');
  const seen = new Set<string>();
  const options = raw.options.map((option, index) => {
    only(option, ['id', 'effect'], `options[${index}]`);
    const id = text(option.id, `options[${index}].id`);
    if (!optionId.test(id)) fail(`options[${index}].id must be lowercase letters, digits and hyphens, starting with a letter`);
    if (seen.has(id)) fail(`Option ${id} is listed twice`);
    seen.add(id);
    return {id, effect: text(option.effect, `options[${index}].effect`)};
  });
  only(raw.recommendation, ['option', 'reason'], 'recommendation');
  const recommended = text(raw.recommendation.option, 'recommendation.option');
  if (!seen.has(recommended)) fail(`recommendation.option ${recommended} is not one of the listed options`);
  return {
    title: text(raw.title, 'title'), question: text(raw.question, 'question'), options,
    evidence: list(raw.evidence, 'evidence'), risks: list(raw.risks, 'risks'),
    recommendation: {option: recommended, reason: text(raw.recommendation.reason, 'recommendation.reason')},
    requestedBy: text(raw.requestedBy, 'requestedBy'),
  };
}

// Parses a decision file's text, such as one read from a commit, with the
// same strict rules as files in the working tree.
export function decisionFromText(source: string, file: string): DecisionRecord {
  const record = validateRecord(parseOneDocument(source, file), file);
  const expected = file.split('/').pop()?.replace(/\.yaml$/, '');
  if (record.id !== expected) fail(`${file} declares id ${record.id}; the id must match the file name`);
  return record;
}

function validateRecord(raw: unknown, file: string): DecisionRecord {
  only(raw, recordKeys, file);
  if (raw.version !== 1) fail(`${file} has unsupported version ${String(raw.version)}`);
  let body: ReturnType<typeof validateBody>;
  try { body = validateBody({title: raw.title, question: raw.question, options: raw.options, evidence: raw.evidence, risks: raw.risks, recommendation: raw.recommendation, requestedBy: (raw.requested as {by?: unknown} | undefined)?.by}); }
  catch (error) { throw Error(`${file} cannot be read as a decision: ${(error as Error).message}`); }
  only(raw.requested, ['by', 'at'], `${file} requested`);
  if (raw.point === 'accept-change') {
    only(raw.subject, ['change', 'base', 'candidate', 'tree'], `${file} subject`);
    for (const key of ['change', 'base', 'candidate', 'tree']) text(raw.subject[key], `${file} subject.${key}`);
  } else {
    only(raw.subject, ['name', 'baseline', 'paths'], `${file} subject`);
    const paths = raw.subject.paths;
    if (!paths || typeof paths !== 'object' || Array.isArray(paths) || Object.values(paths).some(value => typeof value !== 'string')) fail(`${file} subject.paths must map each bound path to its digest`);
  }
  if (raw.answer !== undefined) only(raw.answer, ['option', 'by', 'via', 'statement', 'reason', 'at', 'request'], `${file} answer`);
  const record = raw as unknown as DecisionRecord;
  if (!decisionPoints[record.point]) fail(`${file} names an undefined decision point: ${record.point}`);
  return record;
}

const ids = (root: string) => {
  const directory = local(root, decisionDirectory);
  return fs.existsSync(directory) ? fs.readdirSync(directory).filter(name => name.endsWith('.yaml')).map(name => name.slice(0, -5)).sort() : [];
};
// 1 for the first request of a stem, n for `<stem>-<n>`, and 0 for any other id.
export function requestNumber(id: string, stem: string): number {
  if (id === stem) return 1;
  const suffix = id.startsWith(`${stem}-`) ? id.slice(stem.length + 1) : '';
  return /^\d+$/.test(suffix) ? Number(suffix) : 0;
}
const recordPath = (id: string) => `${decisionDirectory}/${id}.yaml`;

function serialize(record: DecisionRecord): string {
  const document = new Document(record);
  // Quote timestamps so YAML 1.1 readers do not turn them into dates.
  for (const key of [['requested', 'at'], ['answer', 'at']]) {
    const node = document.getIn(key, true);
    if (node instanceof Scalar) node.type = Scalar.QUOTE_DOUBLE;
  }
  return document.toString({lineWidth: 0});
}

export function readDecision(root: string, id: string): {record: DecisionRecord; source: string} {
  if (!kebab.test(id)) fail(`Unknown decision: ${id}`);
  const file = recordPath(id), absolute = local(root, file);
  if (!fs.existsSync(absolute)) fail(`Unknown decision: ${id}`);
  const source = fs.readFileSync(absolute, 'utf8');
  const record = validateRecord(parseOneDocument(source, file), file);
  // A copied file would otherwise list twice under one id and report the wrong path.
  if (record.id !== id) fail(`${file} declares id ${record.id}; the id must match the file name`);
  return {record, source};
}

// Changes whose result a judge accepted, with the time of the latest request
// that was accepted. It covers the plan approvals of that change once the
// archive has moved the approved files, because it binds the final content.
function acceptedChanges(records: DecisionRecord[]): Map<string, number> {
  const accepted = new Map<string, number>();
  for (const record of records) {
    if (record.point !== 'accept-change' || record.answer?.option !== 'accept' || record.answer.request !== requestDigest(record)) continue;
    const change = subjectName(record.subject), at = Date.parse(record.requested.at);
    accepted.set(change, Math.max(at, accepted.get(change) ?? at));
  }
  return accepted;
}

export function viewDecision(root: string, record: DecisionRecord, accepted = new Map<string, number>()): DecisionView {
  const name = subjectName(record.subject), isPlan = record.point === 'approve-proposal', active = isPlan && isActiveChange(root, name);
  // A tree-bound decision applies to its candidate whatever happens later on the
  // branch; `decision check` decides whether it covers a given integration.
  const bound = isTreeSubject(record.subject) ? {} : record.subject.paths;
  const changed = Object.entries(bound).filter(([file, digest]) => contentDigest(root, file) !== digest).map(([file]) => file);
  // A file that joined the plan after the request was not approved either.
  const added = active ? proposalApprovalPaths(root, name, true).filter(file => !Object.hasOwn(bound, file)) : [];
  const changedPaths = [...changed, ...added];
  const requestChanged = record.answer !== undefined && record.answer.request !== requestDigest(record);
  // Names can be reused, so only an acceptance requested after this approval counts.
  const covered = isPlan && !active && (accepted.get(name) ?? -Infinity) > Date.parse(record.requested.at);
  const state: DecisionState = record.answer === undefined ? changedPaths.length ? 'outdated' : 'pending'
    : requestChanged || (changedPaths.length && !covered) ? 'stale' : 'answered';
  return {...record, state, changedPaths, requestChanged, path: recordPath(record.id)};
}

export function listDecisions(root: string, pendingOnly = false): DecisionView[] {
  config(root);
  const records = ids(root).map(id => readDecision(root, id).record);
  const accepted = acceptedChanges(records);
  return records.map(record => viewDecision(root, record, accepted)).filter(view => !pendingOnly || view.state === 'pending');
}

export function showDecision(root: string, id: string): DecisionView {
  config(root);
  return currentView(root, id);
}

// The same view without reading the settings, which it does not depend on: the
// trace records also when the working tree's settings are broken.
export function currentView(root: string, id: string): DecisionView {
  const {record} = readDecision(root, id);
  // Other decisions matter only when an accepted result can cover this one, so
  // a file that cannot be read does not get in the way of an active change.
  if (record.point !== 'approve-proposal' || isActiveChange(root, subjectName(record.subject))) return viewDecision(root, record);
  return viewDecision(root, record, acceptedChanges(ids(root).map(other => readDecision(root, other).record)));
}

// Removes an unanswered request. It recorded no decision, so nothing is lost;
// Git keeps its history. An answered decision stays as the record of a choice.
export function withdrawDecision(root: string, id: string, reason: string): {id: string; path: string; reason: string} {
  config(root);
  text(reason, '--reason');
  return withStateLock(root, () => {
    const {record} = readDecision(root, id);
    if (record.answer !== undefined) fail(`Decision ${id} is answered and cannot be withdrawn; write a new request to decide again`);
    fs.unlinkSync(local(root, recordPath(id)));
    return {id, path: recordPath(id), reason};
  });
}

export function requestDecision(root: string, point: string, subject: string, source: string, now = new Date()): DecisionView {
  // Loading the configuration validates every point's policy; `auto` is
  // refused there for points without engine-defined conditions.
  config(root);
  if (!decisionPoints[point]) fail(`Unknown decision point: ${point}. Defined points: ${Object.keys(decisionPoints).join(', ')}`);
  if (!kebab.test(subject)) fail('Subject must be a kebab-case name');
  const body = validateBody(parseOneDocument(source, 'Request'));
  const fixed = fixedOptions[point], offered = body.options.map(option => option.id);
  if (fixed && (offered.length !== fixed.length || fixed.some(id => !offered.includes(id)))) fail(`${point} options must be exactly ${fixed.join(', ')}`);
  return withStateLock(root, () => {
    const bound = point === 'accept-change' ? treeSubject(root, subject) : {name: subject, baseline: baseline(root), paths: Object.fromEntries(subjectPaths(root, point, subject).map(file => [file, contentDigest(root, file) as string]))};
    // The highest number is always the latest request, also after a withdrawal.
    const stem = `${subject}-${point}`, highest = Math.max(0, ...ids(root).map(taken => requestNumber(taken, stem)));
    const id = highest ? `${stem}-${highest + 1}` : stem;
    const record: DecisionRecord = {
      version: 1, id, point, title: body.title, question: body.question, options: body.options,
      evidence: body.evidence, risks: body.risks, recommendation: body.recommendation,
      subject: bound,
      requested: {by: body.requestedBy, at: now.toISOString()},
    };
    fs.mkdirSync(local(root, decisionDirectory), {recursive: true});
    fs.writeFileSync(local(root, recordPath(id)), serialize(record), {flag: 'wx'});
    return viewDecision(root, record);
  });
}

export type AnswerInput = {option: string; by: string; via: string; reason: string; statement?: string};

function recordAnswer(root: string, id: string, input: AnswerInput, now: Date, allowedChannels: readonly string[]): DecisionView {
  config(root);
  return withStateLock(root, () => {
    const {record, source} = readDecision(root, id);
    const view = viewDecision(root, record);
    if (record.answer !== undefined) fail(`Decision ${id} is already answered (${view.state}); write a new request to decide again`);
    if (view.changedPaths.length) fail(`Decision ${id} is stale: bound content changed since the request was written (${view.changedPaths.join(', ')}); write a new request`);
    candidateUnchanged(root, record);
    if (!record.options.some(option => option.id === input.option)) fail(`Option ${input.option} is not listed; choose one of ${record.options.map(option => option.id).join(', ')}`);
    if (!allowedChannels.includes(input.via)) fail(`--via must be one of ${allowedChannels.join(', ')}`);
    const answer: DecisionAnswer = {option: input.option, by: text(input.by, '--by'), via: input.via, ...(input.statement === undefined ? {} : {statement: text(input.statement, '--statement')}), reason: text(input.reason, '--reason'), at: now.toISOString(), request: requestDigest(record)};
    // Recheck immediately before writing: neither the record nor its bound content may have moved.
    const absolute = local(root, recordPath(id));
    if (fs.readFileSync(absolute, 'utf8') !== source) fail(`Decision ${id} changed while answering; review it again`);
    if (viewDecision(root, record).changedPaths.length) fail(`Decision ${id} became stale while answering; write a new request`);
    candidateUnchanged(root, record);
    const answered = {...record, answer};
    fs.writeFileSync(absolute, serialize(answered));
    return viewDecision(root, answered);
  });
}

export function answerDecision(root: string, id: string, input: AnswerInput, now = new Date()): DecisionView {
  return recordAnswer(root, id, input, now, channels);
}

// The record an `auto` policy writes. It is not reachable from the CLI and no
// point permits it yet.
export function decideAutomatically(root: string, id: string, option: string, reason: string, now = new Date()): DecisionView {
  const {record} = readDecision(root, id);
  if (decisionPoints[record.point]?.autoConditions === null) fail(`Decision point ${record.point} cannot be decided automatically`);
  return recordAnswer(root, id, {option, by: 'policy', via: 'policy', reason}, now, ['policy']);
}

export function decisionSummary(view: DecisionView): string {
  const lines = [
    `${view.title}`,
    `  id: ${view.id}   point: ${view.point}   state: ${view.state}`,
    `  question: ${view.question}`,
    ...view.options.map(option => `  - ${option.id}: ${option.effect}${option.id === view.recommendation.option ? ' (recommended)' : ''}`),
    `  recommendation: ${view.recommendation.option}. ${view.recommendation.reason}`,
    '  evidence:', ...view.evidence.map(item => `    - ${item}`),
    '  risks:', ...view.risks.map(item => `    - ${item}`),
  ];
  if (view.answer) lines.push(`  answer: ${view.answer.option} by ${view.answer.by} via ${view.answer.via} at ${view.answer.at}: ${view.answer.reason}`);
  if (view.changedPaths.length) lines.push(`  changed since request: ${view.changedPaths.join(', ')}`);
  if (view.requestChanged) lines.push('  the request was edited after it was answered');
  return lines.join('\n');
}
