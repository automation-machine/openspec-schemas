#!/usr/bin/env node
// Throwaway prototype for the in-toto pilot (see the change's proposal.md). It is not product code.
//
//   keygen --out KEYFILE            create a signing key and trust its public key
//   next --change C                 hand out the guidance for the current step, with a receipt
//   advance --change C --event E --receipt R [--by NAME] [--statement TEXT] [--effect "COMMAND"]
//                                   take one transition; the effect, if any, runs only if allowed and the key is readable
//   check --change C [--gate]       verify the log and reconcile it with the repository
//   selftest                        check the DSSE encoding against the specification's example
//
// Every step writes one in-toto Statement v1 with the Link predicate (name = the step, materials = the inputs,
// subject = the products), wrapped in a DSSE envelope and signed. A step's materials include the digest of the
// previous record, so each record names its predecessor.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parse} from 'yaml';
import {createMachine, initialTransition, transition} from 'xstate';
import {sign, verify, keyid, selfTest} from './dsse.mjs';

const LINK = 'https://in-toto.io/attestation/link/v0.3';
const root = process.cwd();
const args = process.argv.slice(2);
const command = args.shift();
const opt = name => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args[i + 1]; };
const change = opt('change');
const flowDir = path.join(root, '.automa/flow');
const logDir = path.join(flowDir, change ?? '_');
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const fail = (...lines) => { console.error(lines.join('\n')); process.exit(1); };
const git = (...a) => { const r = spawnSync('git', a, {cwd: root, encoding: 'utf8'}); return r.status === 0 ? r.stdout.trim() : null; };

const definition = () => parse(fs.readFileSync(path.join(flowDir, 'change.flow.yaml'), 'utf8'));
const machineOf = def => createMachine(def, {guards: {integrationIsPush: () => true}});

// Facts in the repository that a step must have recorded. Only the archive is immutable enough to be a subject.
function archiveProposal(c) {
  const dir = path.join(root, 'openspec/changes/archive');
  const found = fs.existsSync(dir) ? fs.readdirSync(dir).find(n => n.endsWith(`-${c}`)) : undefined;
  const file = found && path.join(dir, found, 'proposal.md');
  return file && fs.existsSync(file) ? {name: `openspec/changes/archive/${found}/proposal.md`, digest: {sha256: sha256(fs.readFileSync(file))}} : null;
}
const probes = {ARCHIVED: archiveProposal};

function trustedKeys() {
  const file = path.join(flowDir, 'keys.json');
  const pems = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  return Object.fromEntries(Object.entries(pems).map(([id, pem]) => [id, crypto.createPublicKey(pem)]));
}

// Reads every record, verifies its signature and the chain, and returns the problems found.
function loadLog() {
  const keys = trustedKeys();
  const files = fs.existsSync(logDir) ? fs.readdirSync(logDir).filter(f => /^\d{4}-(guidance|transition)\.json$/.test(f)).sort() : [];
  const problems = [], records = [];
  let previous;
  files.forEach((file, i) => {
    if (Number(file.slice(0, 4)) !== i + 1) problems.push(`record ${String(i + 1).padStart(4, '0')} is missing or out of order (found ${file})`);
    let envelope, statement;
    try { envelope = JSON.parse(fs.readFileSync(path.join(logDir, file), 'utf8')); } catch { problems.push(`${file}: not valid JSON`); return; }
    try { statement = verify(envelope, keys); } catch (e) { problems.push(`${file}: ${e.message}`); return; }
    const claimed = (statement.predicate?.materials ?? []).find(m => m.name === 'previous-record')?.digest?.sha256;
    if (claimed !== previous) problems.push(`${file}: the chain is broken (it names ${claimed?.slice(0, 8) ?? 'no'} as its predecessor, the log has ${previous?.slice(0, 8) ?? 'none'})`);
    previous = sha256(Buffer.from(envelope.payload, 'base64'));
    records.push({file, statement, digest: previous});
  });
  return {records, problems};
}

// Replays the records through the statechart. Guidance records must precede each transition they authorize.
function replay(records, def) {
  const machine = machineOf(def);
  let [snapshot] = initialTransition(machine);
  const problems = [];
  let issued;
  for (const r of records) {
    const p = r.statement.predicate, by = p.byproducts ?? {}, state = String(snapshot.value);
    if (r.statement.predicateType !== LINK) problems.push(`${r.file}: not a Link attestation`);
    if (p.name.startsWith('guidance:')) {
      if (by.state !== state) problems.push(`${r.file}: guidance for "${by.state}" was issued while the flow is at "${state}"`);
      issued = {state: by.state, receipt: by.receiptSha256};
      continue;
    }
    if (!issued || issued.state !== state) problems.push(`${r.file}: ${by.event} without guidance issued for "${state}"`);
    else if (issued.receipt !== by.receiptSha256) problems.push(`${r.file}: ${by.event} does not carry the receipt of the guidance that was issued`);
    issued = undefined;
    if (by.from !== state) problems.push(`${r.file}: records a transition from "${by.from}" while the flow is at "${state}"`);
    if (!snapshot.can({type: by.event})) {
      problems.push(`${r.file}: ${by.event} is not allowed at "${state}", which waits for ${Object.keys(def.states[state]?.on ?? {}).join(' or ') || 'nothing'}`);
      continue;
    }
    [snapshot] = transition(machine, snapshot, {type: by.event});
  }
  return {snapshot, machine, problems, state: String(snapshot.value), issued};
}

function signingKey() {
  const file = process.env.FLOW_KEY;
  if (!file) fail('Set FLOW_KEY to the signing key file.');
  try { return crypto.createPrivateKey(fs.readFileSync(file)); }
  catch (e) { fail(`Cannot read the signing key file from FLOW_KEY: ${e.message}`); }
}

function append(privateKey, records, step, kind, statement) {
  const previous = records.at(-1)?.digest;
  const head = git('rev-parse', 'HEAD');
  statement.predicate.materials = [
    ...(previous ? [{name: 'previous-record', digest: {sha256: previous}}] : []),
    ...(head ? [{name: 'git-head', digest: {gitCommit: head}}] : []),
    ...(statement.predicate.materials ?? []),
  ];
  fs.mkdirSync(logDir, {recursive: true});
  const file = `${String(records.length + 1).padStart(4, '0')}-${kind}.json`;
  fs.writeFileSync(path.join(logDir, file), JSON.stringify(sign(statement, privateKey), null, 2) + '\n');
  return file;
}
const statementOf = (name, subject, byproducts, materials = []) => ({
  _type: 'https://in-toto.io/Statement/v1', subject, predicateType: LINK,
  predicate: {name, command: ['flow', ...process.argv.slice(2, 3)], materials, byproducts, environment: {}},
});

function loadVerified() {
  const {records, problems} = loadLog();
  const replayed = replay(records, definition());
  if (problems.length || replayed.problems.length) fail('The log of this change is not intact:', ...[...problems, ...replayed.problems].map(p => `  - ${p}`));
  return {records, ...replayed};
}

if (command === 'selftest') console.log(`DSSE PAE matches the specification: ${selfTest()}`);

else if (command === 'keygen') {
  const out = opt('out') ?? fail('Use keygen --out KEYFILE');
  const {privateKey, publicKey} = crypto.generateKeyPairSync('ed25519');
  fs.writeFileSync(out, privateKey.export({type: 'pkcs8', format: 'pem'}));
  fs.mkdirSync(flowDir, {recursive: true});
  const file = path.join(flowDir, 'keys.json');
  const keys = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  keys[keyid(publicKey)] = publicKey.export({type: 'spki', format: 'pem'});
  fs.writeFileSync(file, JSON.stringify(keys, null, 2) + '\n');
  console.log(`Created ${out}; trusted key ${keyid(publicKey).slice(0, 12)}`);
}

else if (command === 'next') {
  const {records, state} = loadVerified(), def = definition();
  if (def.states[state].type === 'final') { console.log(`The flow has ended in "${state}".`); process.exit(0); }
  const guidanceFile = path.join(flowDir, 'guidance', `${state}.md`);
  const guidance = fs.existsSync(guidanceFile) ? fs.readFileSync(guidanceFile) : Buffer.from(`No guidance for ${state}.`);
  const nonce = crypto.randomBytes(16).toString('hex');
  const allowed = Object.keys(def.states[state].on ?? {});
  append(signingKey(), records, `guidance:${state}`, 'guidance', statementOf(`guidance:${state}`, [{name: `guidance/${state}.md`, digest: {sha256: sha256(guidance)}}], {state, allowedEvents: allowed, receiptSha256: sha256(nonce)}));
  console.log(`# Step "${state}" of change ${change}\n\n${guidance.toString().trim()}\n\nAllowed events: ${allowed.join(', ')}\nReceipt: ${nonce}\nPass --receipt ${nonce} to "advance".`);
}

else if (command === 'advance') {
  const {records, snapshot, machine, state, issued} = loadVerified(), def = definition();
  const event = opt('event') ?? fail('Use advance --event EVENT --receipt RECEIPT');
  if (!issued || issued.state !== state) fail(`No guidance has been issued for "${state}". Run "flow next --change ${change}" first.`);
  if (sha256(opt('receipt') ?? '') !== issued.receipt) fail('The receipt does not match the guidance that was issued. Run "flow next" and use its receipt.');
  if (!snapshot.can({type: event})) fail(`${event} is not allowed at "${state}". The flow waits for: ${Object.keys(def.states[state].on ?? {}).join(', ')}.`);
  const key = signingKey();
  const to = String(transition(machine, snapshot, {type: event})[0].value);
  const effect = opt('effect');
  if (effect && spawnSync(effect, {shell: true, cwd: root, stdio: 'inherit'}).status !== 0) fail(`The effect failed; nothing was recorded.`);
  const probe = probes[event]?.(change);
  if (probes[event] && !probe) fail(`After ${event} the repository does not show its effect; nothing was recorded.`);
  const subject = [probe ?? {name: `transition:${state}->${to}`, digest: {sha256: sha256(`${change}:${records.length}:${state}:${event}:${to}`)}}];
  const file = append(key, records, `${state}:${event}`, 'transition', statementOf(`${state}:${event}`, subject, {event, from: state, to, by: opt('by'), statement: opt('statement'), receiptSha256: issued.receipt}));
  console.log(`${state} -> ${to} (${event}); recorded in ${file}`);
}

else if (command === 'check') {
  const {records, problems} = loadLog(), def = definition();
  // A log that fails its signature or chain checks is not replayed: the follow-on errors would only hide the first.
  const replayed = problems.length ? {state: 'unknown', problems: []} : replay(records, def);
  const all = [...problems, ...replayed.problems];
  // Reconcile with the repository: what the repository shows must have a record, and the record must match it.
  const recorded = Object.fromEntries(records.filter(r => r.statement.predicate.byproducts?.event).map(r => [r.statement.predicate.byproducts.event, r]));
  for (const [event, probe] of Object.entries(probes)) {
    const fact = probe(change), record = recorded[event];
    if (fact && !record) all.push(`the repository shows ${fact.name}, but the log has no ${event} record; the flow is at "${replayed.state}"`);
    if (!fact && record) all.push(`the log has a ${event} record, but the repository does not show its effect`);
    if (fact && record && record.statement.subject[0].digest.sha256 !== fact.digest.sha256) all.push(`${fact.name} differs from what the ${event} record attested`);
  }
  if (flag()) {
    const after = ['push', 'pullRequest', 'cleanup', 'done'];
    if (replayed.state !== 'unknown' && !after.includes(replayed.state)) all.push(`the flow is at "${replayed.state}"; a change may land only after ARCHIVED`);
  }
  if (all.length) { console.error(`NOT FOLLOWED (${records.length} records):\n${all.map(p => `  - ${p}`).join('\n')}`); process.exit(1); }
  console.log(`FOLLOWED: ${records.length} records, signatures and chain intact, flow at "${replayed.state}"${flag() ? ', cleared to land' : ''}`);
}

else fail('Commands: keygen, next, advance, check, selftest');

function flag() { return args.includes('--gate'); }
