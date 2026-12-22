#!/usr/bin/env node
import {coordinate, syncIds, resumeIds, abandonRequest} from './ac-coordination.js';
import path from 'node:path';
import fs from 'node:fs';
import { applyProfile, checkReport, exportSpecs, lifecycle, uninstall, nextId, renamePrefix, capabilityForPrefix, recover, version } from './core.js';
import {selectSetupProfile} from './setup-profile.js';
import {cleanup, cleanupText} from './cleanup.js';

const args = process.argv.slice(2);
const wantsJson = args.includes('--json');
function option(name: string) { const i = args.indexOf(name); if (i < 0) return undefined; const value = args[i + 1]; if (!value || value.startsWith('--')) throw Error(`Missing value for ${name}; a value cannot start with --`); args.splice(i, 2); return value; }
function flag(name: string) { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; }
try {
  const root = path.resolve(option('--root') ?? process.cwd());
  const json = flag('--json'), dry = flag('--dry-run'), makeDefault = flag('--default'), failPending = flag('--fail-on-pending');
  const change = option('--change');
  const capability = option('--capability');
  const replacement = option('--default-schema');
  const apply = flag('--apply');
  const profile = option('--profile');
  const concurrent = flag('--concurrent');
  const sharedReview = flag('--shared-review');
  const enableReview = flag('--enable-review');
  const command = args.shift();
  if (apply && command !== 'profile' && (command !== 'ac' || args[0] !== 'coordinate')) throw Error('--apply is supported only by profile and ac coordinate');
  if (profile !== undefined && command !== 'init') throw Error('--profile is supported only by init');
  if ((concurrent || sharedReview || enableReview) && command !== 'init' && command !== 'profile') throw Error('Setup options are supported only by init and profile');
  if ((concurrent || sharedReview || enableReview) && command === 'init' && profile === undefined) throw Error('Use setup options with --profile solo or --profile team');
  if (enableReview && (!sharedReview || (command === 'profile' && !apply))) throw Error('--enable-review requires --shared-review and an applying command');
  if (dry && !['init', 'update', 'uninstall', 'specs', 'cleanup'].includes(command ?? '')) throw Error('--dry-run is supported only by init, update, uninstall, specs export, and cleanup');
  if (replacement !== undefined && command !== 'uninstall') throw Error('--default-schema is supported only by uninstall');
  if (makeDefault && command !== 'init') throw Error('--default is supported only by init');
  if (change && command !== 'check' && command !== 'trace') throw Error('--change is supported only by check and trace record');
  if (failPending && command !== 'check') throw Error('--fail-on-pending is supported only by check');
  if (change && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(change)) throw Error(command === 'trace' ? (await import('./trace.js')).usage : 'Change must be a kebab-case name');
  if (json && !['init', 'profile', 'update', 'uninstall', 'check', 'docs', 'ci', 'evidence', 'decision', 'specs', 'cleanup'].includes(command ?? '')) throw Error('--json is supported only by init, profile, update, uninstall, check, docs check, ci inspect, evidence compose, decision, specs export, and cleanup');
  if (capability && command !== 'check' && (command !== 'ac' || args[0] !== 'next')) throw Error('--capability is supported only by check and ac next');
  if (command === 'evidence') {
    if (args.shift() !== 'compose' || args.some(file => file.startsWith('--'))) throw Error('Use evidence compose REPORT REPORT [...]');
    const {composeExecutionEvidence} = await import('./evidence-compose.js');
    const result = composeExecutionEvidence(root, args);
    console.log(json ? JSON.stringify(result, null, 2) : `Combined ${result.sources.length} reports into ${result.report}. Runner result: ${result.exitCode}.`);
    process.exitCode = result.exitCode === 0 ? 0 : 1;
  }
  else if (command === 'ci') {
    if (args.length !== 1 || args[0] !== 'inspect') throw Error('Use ci inspect [--json] [--root PATH]');
    const {inspectCI, ciSummary} = await import('./ci-inspection.js');
    const result = inspectCI(root);
    console.log(json ? JSON.stringify(result, null, 2) : ciSummary(result));
    process.exitCode = result.exitCode;
  }
  else if (command === 'cleanup') {
    if (args.length > 1) throw Error('Use cleanup [BRANCH] [--dry-run] [--json] [--root PATH]');
    const report = cleanup(root, args[0], {dryRun: dry});
    console.log(json ? JSON.stringify(report, null, 2) : cleanupText(report));
  }
  else if (command === 'specs') {
    if (args.length !== 1 || args[0] !== 'export') throw Error('Use specs export [--dry-run] [--json] [--root PATH]');
    const result = exportSpecs(root, dry);
    console.log(json ? JSON.stringify({dryRun: dry, ...result}, null, 2) : `${dry ? 'Would write' : 'Wrote'} ${result.writes.length} and ${dry ? 'would delete' : 'deleted'} ${result.deletes.length} exported specs.${[...result.writes, ...result.deletes.map(file => `${file} (deleted)`)].map(file => `\n  ${file}`).join('')}`);
  }
  else if (command === 'docs') {
    const external = flag('--external-links');
    if (args.length !== 1 || args[0] !== 'check') throw Error('Use docs check [--external-links] [--json] [--root PATH]');
    const {checkDocumentation} = await import('./documentation.js');
    const result = await checkDocumentation(root, external);
    const report = result.externalLinks;
    console.log(json ? JSON.stringify(result, null, 2) : [
      `Documentation: ${result.scope.readFiles} files read; exit policy ${result.ok ? 'passed' : 'blocked'}.`,
      ...Object.entries(result.categories).map(([category, value]) => `${category}: ${value.status} (${value.mode}; ${value.checked} checked)`),
      ...result.findings.map(f => `${f.severity.toUpperCase()} ${f.code} ${f.path}${f.line ? ':' + f.line : ''}: ${f.message}`),
      `Non-local references ${report ? 'outside local check' : 'skipped'}: ${result.scope.nonLocalReferences}. Mermaid checks syntax only; factual correctness and visual rendering are not assessed.`,
      ...(report ? [
        `External links (advisory): ${report.results.length} destinations reported; ${report.omittedReferences} references omitted.`,
        ...(report.collectionIncomplete ? ['External link collection was incomplete.'] : []),
        ...report.results.map(entry => `${entry.status} ${entry.url}${entry.httpStatus ? ` (HTTP ${entry.httpStatus})` : ''}${entry.reason ? ` — ${entry.reason}` : ''} — ${entry.sources.map(source => `${source.path}:${source.line}`).join(', ')}`),
      ] : []),
    ].join('\n'));
    process.exitCode = result.exitCode;
  }
  else if (command === 'trace') {
    const action = args.shift();
    const {recordStep, recordDirect, writeBaseline, usage, directUsage} = await import('./trace.js');
    const step = action === 'record' ? option('--step') : undefined, by = action === 'record' || action === 'direct' ? option('--by') : undefined;
    const why = action === 'direct' ? option('--why') : undefined, commit = action === 'direct' ? option('--commit') : undefined;
    if (args.length) throw Error(`Unexpected argument: ${args[0]}`);
    if (action === 'record') {
      if (!change || !step) throw Error(usage);
      const result = recordStep(root, change, step, by);
      console.log(result.message);
      // A refusal is neither a usage error nor a failed check: the command worked and the flow says stop.
      if (!result.recorded) process.exitCode = 3;
    } else if (action === 'direct') {
      if (change || why === undefined) throw Error(directUsage);
      console.log(recordDirect(root, why, {commit, by}).message);
    } else if (action === 'baseline') {
      if (change) throw Error('Use trace baseline');
      console.log(writeBaseline(root));
    } else throw Error('Use trace record --change NAME --step STEP [--by NAME], trace direct --why TEXT [--commit REV] [--by NAME] or trace baseline');
  }
  else if (command === 'decision') {
    const action = args.shift();
    const {requestDecision, listDecisions, showDecision, answerDecision, withdrawDecision, decisionSummary, trustLimit} = await import('./decisions.js');
    const values: Record<string, string | undefined> = Object.fromEntries(['--point', '--subject', '--from', '--option', '--by', '--via', '--reason', '--statement', '--candidate', '--base'].map(name => [name, option(name)]));
    const pending = flag('--pending');
    const allowed: Record<string, string[]> = {request: ['--point', '--subject', '--from'], list: [], show: [], answer: ['--option', '--by', '--via', '--reason', '--statement'], withdraw: ['--reason'], check: ['--candidate', '--base']};
    const usage = 'Use decision request --point POINT --subject SUBJECT --from FILE|-, decision list [--pending], decision show ID, decision answer ID --option OPTION --by NAME --via terminal|agent|factory --reason TEXT [--statement TEXT], decision withdraw ID --reason TEXT, or decision check [--candidate REV] [--base REV]; each accepts --json';
    if (!action || !Object.hasOwn(allowed, action)) throw Error(usage);
    const extra = [...Object.entries(values).filter(([name, value]) => value !== undefined && !allowed[action].includes(name)).map(([name]) => name), ...(pending && action !== 'list' ? ['--pending'] : [])];
    if (extra.length) throw Error(`${extra.join(', ')} not supported by decision ${action}. ${usage}`);
    const required = (name: string): string => { const value = values[name]; if (value === undefined) throw Error(`decision ${action} requires ${name}. ${usage}`); return value; };
    if (action === 'check') {
      if (args.length) throw Error(usage);
      const {checkIntegration, checkSummary} = await import('./acceptance.js');
      const result = checkIntegration(root, {candidate: values['--candidate'], base: values['--base']});
      console.log(json ? JSON.stringify(result, null, 2) : checkSummary(result));
      process.exitCode = result.result === 'pass' ? 0 : 1;
    } else if (action === 'list') {
      if (args.length) throw Error(usage);
      const decisions = listDecisions(root, pending);
      console.log(json ? JSON.stringify({version: 1, decisions}, null, 2) : decisions.length ? decisions.map(decisionSummary).join('\n\n') : `No ${pending ? 'pending ' : ''}decisions.`);
    } else if (action === 'show') {
      if (args.length !== 1) throw Error(usage);
      const decision = showDecision(root, args[0]);
      console.log(json ? JSON.stringify({version: 1, decision}, null, 2) : decisionSummary(decision));
    } else if (action === 'request') {
      if (args.length) throw Error(usage);
      const from = required('--from');
      const source = from === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(path.resolve(from), 'utf8');
      const decision = requestDecision(root, required('--point'), required('--subject'), source);
      const trace = decision.point === 'accept-change' ? (await import('./trace.js')).recordRequest(root, required('--subject')) : undefined;
      console.log(json ? JSON.stringify({version: 1, decision, ...(trace && {trace})}, null, 2) : `Pending decision ${decision.id} written to ${decision.path}.\n${decisionSummary(decision)}${trace ? `\n${trace.message}` : ''}`);
    } else if (action === 'withdraw') {
      if (args.length !== 1) throw Error(usage);
      const withdrawn = withdrawDecision(root, args[0], required('--reason'));
      console.log(json ? JSON.stringify({version: 1, withdrawn}, null, 2) : `Withdrew ${withdrawn.id}: removed ${withdrawn.path}. Reason: ${withdrawn.reason}`);
    } else {
      if (args.length !== 1) throw Error(usage);
      const decision = answerDecision(root, args[0], {option: required('--option'), by: required('--by'), via: required('--via'), reason: required('--reason'), statement: values['--statement']});
      console.log(json ? JSON.stringify({version: 1, decision, trustLimit}, null, 2) : `Recorded ${decision.answer!.option} for ${decision.id} in ${decision.path}.\n${trustLimit}`);
    }
  }
  else if (command === 'ac') {
    const action = args.shift();
    if (action === 'coordinate' && args.length===1) console.log(JSON.stringify(coordinate(root,args[0],apply),null,2));
    else if (action === 'sync' && !args.length) console.log(JSON.stringify(syncIds(root),null,2));
    else if (action === 'abandon' && !args.length) console.log(abandonRequest(root));
    else if (action === 'resume' && !args.length) { const result=resumeIds(root); console.log(result??'Prefix reservation recovered'); }
    else if (action === 'next') {
      if (capability ? args.length !== 0 : args.length !== 1) throw Error('Use ac next --capability NAME (or ac next PREFIX for a registered active prefix)');
      console.log(nextId(root, capability ?? capabilityForPrefix(root, args[0])));
    } else if (action === 'rename-prefix' && args.length === 2) {
      renamePrefix(root, args[0], args[1]); console.log(`Prefix updated for ${args[0]}: ${args[1]}`);
    } else throw Error('Use ac next --capability NAME, ac rename-prefix CAPABILITY PREFIX, ac coordinate REMOTE [--apply], ac sync, ac resume, or ac abandon');
  }
  else if (command === 'profile') {
    if (args.length !== 1) throw Error('Use profile solo|team [--apply]');
    const interactive = apply && !json && Boolean(process.stdin.isTTY && process.stdout.isTTY);
    const result = await selectSetupProfile(root, args[0], {interactive, concurrent, sharedReview, enableReview, existingOnly: true});
    if (!result) throw Error('Choose a solo or team profile');
    const writes = apply ? applyProfile(root, result.selection) : [];
    console.log(JSON.stringify({dryRun: !apply, ...result.summary, writes}, null, 2));
  }
  else if (args.length) throw Error(`Unexpected arguments: ${args.join(' ')}`);
  else if (command === '--version') console.log(version);
  else if (command === 'init') {
    const interactive = !dry && !json && Boolean(process.stdin.isTTY && process.stdout.isTTY);
    const result = await selectSetupProfile(root, profile, {interactive, concurrent, sharedReview, enableReview});
    console.log(JSON.stringify({dryRun: dry, ...lifecycle(root, 'init', dry, makeDefault, result?.selection), setupProfile: result?.summary}, null, 2));
  }
  else if (command === 'update') console.log(JSON.stringify({dryRun: dry, ...lifecycle(root, 'update', dry)}, null, 2));
  else if (command === 'uninstall') console.log(JSON.stringify({dryRun: dry, ...uninstall(root, dry, replacement)}, null, 2));
  else if (command === 'recover') { if (!dry) recover(root); console.log('Recovery complete'); }
  else if (command === 'check') {
    const result = checkReport(root, change, failPending, capability);
    const {requested, selected, evidenceStatus, outsideScopeCapabilities} = result.assessment;
    const name = requested.name === undefined ? requested.kind : `${requested.kind} ${requested.name}`;
    console.log(json ? JSON.stringify(result, null, 2) : [
      `Requested scope: ${name}.`,
      ...(selected ? [`Selected: ${selected.scenarioCount} scenarios from ${selected.source} (${selected.capabilities.join(', ') || 'no named capabilities'}).`] : []),
      `Execution evidence: ${evidenceStatus}.`,
      ...(outsideScopeCapabilities.length ? [`Outside the selection: ${outsideScopeCapabilities.join(', ')}.`] : []),
      ...result.findings.map(f => `${f.severity.toUpperCase()} ${f.code}: ${f.message}`),
    ].join('\n'));
    if (!json && result.error !== undefined) console.error(result.error);
    process.exitCode = result.error === undefined ? (result.ok ? 0 : 1) : 2;
  } else if (!command || command === '--help') console.log('automa\ninit [--default] [--dry-run] [--profile solo|team]\nprofile solo|team [--concurrent] [--shared-review] [--apply [--enable-review]] [--json]\nupdate [--dry-run] [--json]\nuninstall [--default-schema NAME] [--dry-run] [--json]\nspecs export [--dry-run] [--json]\ncleanup [BRANCH] [--dry-run] [--json]\nac next --capability NAME\nac next PREFIX (registered active prefix only)\nac rename-prefix CAPABILITY PREFIX\nac coordinate REMOTE [--apply] (preview by default)\nac sync\nac resume\nac abandon\ndocs check [--external-links] [--json]\nci inspect [--json]\nevidence compose REPORT REPORT [...] [--json]\ndecision request --point POINT --subject SUBJECT --from FILE|- [--json]\ndecision list [--pending] [--json]\ndecision show ID [--json]\ndecision answer ID --option OPTION --by NAME --via terminal|agent|factory --reason TEXT [--statement TEXT] [--json]\ndecision withdraw ID --reason TEXT [--json]\ndecision check [--candidate REV] [--base REV] [--json]\ntrace record --change NAME --step STEP [--by NAME]\ntrace direct --why TEXT [--commit REV] [--by NAME]\ntrace baseline\ncheck [--change NAME | --capability NAME] [--json] [--fail-on-pending]\nrecover\nAll commands accept --root PATH.');
  else throw Error(`Unknown command: ${command}`);
} catch (e) {
  const message = e instanceof Error ? e.message : String(e);
  if (wantsJson) console.log(JSON.stringify({ ok: false, error: message }));
  else console.error(message);
  process.exitCode = 2;
}
