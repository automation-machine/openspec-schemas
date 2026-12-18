import {withStateLock} from './state-lock.js';
import {documentationDefaults, documentationPath, documentationSettings, type DocumentationSettings} from './documentation-settings.js';
import {ciDefaults, ciSettings, type CISettings} from './ci-settings.js';
import {decisionDefaults, decisionSettings, type DecisionSettings} from './decision-settings.js';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
import { parse, parseDocument, stringify, isMap, isScalar } from 'yaml';
import { deliveryFiles } from './delivery.js';
import { discoveryFiles } from './discovery.js';
import { allFiles } from './all.js';
import { template } from './schema-source.js';
import { withArchiveEntry, withoutArchiveEntry } from './operations-guidance.js';
import { planSpecExport, hasExport, hasSpecs } from './spec-export.js';
import { validateRegistry, parseRegistry } from './ac.js';
import { qualityDefaults, configureQuality, checkQuality, type QualitySettings } from './quality.js';
export { nextId, renamePrefix, capabilityForPrefix } from './ac.js';

import {version, supportedInstallations, supportsInstallation} from './release.js';
import {compatibility, type Compatibility} from './compatibility.js';
export {version} from './release.js';
const state = '.automa';
const features = ['documentation', 'decisions', 'mermaid', 'planning', 'review', 'evidence'];
export type AcceptanceSettings = {branch: string; integration: 'push' | 'pull-request'};
export type Config = { review: {maxRounds: number}; decisionPoints: DecisionSettings; acceptance: AcceptanceSettings; ciInspection: CISettings; documentationChecks: DocumentationSettings; contextSelection: {mode: 'off' | 'guided'; roots: string[]; exclude: string[]; maxFiles: number}; readiness: { enabled: boolean; threshold: number }; cleanup: {enabled: boolean}; docsRoot: string; learnings: {enabled: boolean; directory: string}; writing: {humanizer: 'auto' | 'on' | 'off'}; releaseNotes: {mode: 'auto' | 'off'; path: string | null}; features: Record<string, boolean>; evidence: { report: string }; ac: { capabilities: Record<string, string>; padding: number }; testing: QualitySettings & { placement: 'per-task' | 'end-of-change'; types: Record<string, { description: string }> } };
export type Finding = { code: string; severity: 'error' | 'warning' | 'info'; message: string };
export function local(root: string, relative: string): string {
  if (!relative || path.isAbsolute(relative) || path.win32.parse(relative).root || relative.split(/[\\/]/).includes('..')) throw Error(`Unsafe repository path: ${relative}`);
  const target = path.resolve(root, relative);
  const within = path.relative(path.resolve(root), target);
  if (path.isAbsolute(within) || within === '..' || within.startsWith(`..${path.sep}`)) throw Error(`Unsafe repository path: ${relative}`);
  let cursor = root;
  for (const part of path.relative(root, target).split(path.sep)) {
    cursor = path.join(cursor, part);
    let entry: fs.Stats | undefined;
    try { entry = fs.lstatSync(cursor); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    if (entry?.isSymbolicLink()) throw Error(`Symlink not supported: ${relative}`);
  }
  return target;
}
// Owned Markdown/YAML may acquire CRLF when Git checks them out on Windows.
const normalize = (s: string) => s.replace(/\r\n/g, '\n');
const hash = (s: string) => createHash('sha256').update(normalize(s)).digest('hex');
const read = (p: string) => fs.readFileSync(p, 'utf8');
export function defaults(): Config {
  return { review: {maxRounds: 1}, decisionPoints: decisionDefaults(), acceptance: {branch: 'main', integration: 'push'}, ciInspection: ciDefaults(), documentationChecks: documentationDefaults(), contextSelection: {mode: 'guided', roots: [], exclude: [], maxFiles: 8}, readiness: {enabled: true, threshold: 3}, cleanup: {enabled: true}, docsRoot: 'docs', learnings: {enabled: true, directory: 'learnings'}, writing: {humanizer: 'auto'}, releaseNotes: {mode: 'auto', path: null}, features: Object.fromEntries(features.map(f => [f, true])), evidence: { report: '.automa/evidence.json' }, ac: { capabilities: {}, padding: 3 }, testing: { ...qualityDefaults(), placement: 'per-task', types: {
    Unit: { description: 'Isolated behavior without external dependencies' },
    Integration: { description: 'Interaction between components or dependencies' },
    E2E: { description: 'Complete user or system workflow' }
  } } };
}
function keys(o: unknown, allowed: string[], label: string): asserts o is Record<string, any> {
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw Error(`${label} must be an object`);
  for (const key of Object.keys(o)) if (!allowed.includes(key)) throw Error(`Unknown ${label} key: ${key}`);
}
export function config(root: string): Config {
  return configFrom(root, read(local(root, `${state}/config.yaml`)));
}
// Parses configuration text, such as the file at a base commit, which
// acceptance checks read instead of the working tree.
export function configFrom(root: string, text: string): Config {
  const raw = parse(text); keys(raw, ['docsRoot', 'learnings', 'writing', 'releaseNotes', 'features', 'evidence', 'ac', 'testing', 'contextSelection', 'documentationChecks', 'ciInspection', 'readiness', 'review', 'decisionPoints', 'acceptance', 'cleanup'], 'config');
  const c = defaults();
  if (raw.acceptance !== undefined) {
    keys(raw.acceptance, ['branch', 'integration'], 'acceptance');
    const {branch = c.acceptance.branch, integration = c.acceptance.integration} = raw.acceptance;
    if (typeof branch !== 'string' || !/^(?!-)(?!.*\.\.)(?!.*\/\/)[A-Za-z0-9._/-]+(?<![./])$/.test(branch) || branch.endsWith('.lock')) throw Error('acceptance.branch must be a branch name such as main');
    if (integration !== 'push' && integration !== 'pull-request') throw Error('acceptance.integration must be push or pull-request');
    c.acceptance = {branch, integration};
  }
  c.documentationChecks = documentationSettings(raw.documentationChecks);
  c.ciInspection = ciSettings(raw.ciInspection);
  c.decisionPoints = decisionSettings(raw.decisionPoints);
  if (raw.review !== undefined) {
    keys(raw.review, ['maxRounds'], 'review');
    const {maxRounds = c.review.maxRounds} = raw.review;
    if (!Number.isSafeInteger(maxRounds) || maxRounds < 1) throw Error('review.maxRounds must be a positive safe integer');
    c.review = {maxRounds};
  }
  if (raw.readiness !== undefined) {
    keys(raw.readiness, ['enabled', 'threshold'], 'readiness');
    const {enabled = c.readiness.enabled, threshold = c.readiness.threshold} = raw.readiness;
    if (typeof enabled !== 'boolean') throw Error('readiness.enabled must be boolean');
    if (!Number.isInteger(threshold) || threshold < 2 || threshold > 4) throw Error('readiness.threshold must be an integer from 2 through 4');
    c.readiness = {enabled, threshold};
  }
  if (raw.cleanup !== undefined) {
    keys(raw.cleanup, ['enabled'], 'cleanup');
    if (raw.cleanup.enabled !== undefined) {
      if (typeof raw.cleanup.enabled !== 'boolean') throw Error('cleanup.enabled must be boolean');
      c.cleanup = {enabled: raw.cleanup.enabled};
    }
  }
  if (raw.learnings !== undefined) {
    keys(raw.learnings, ['enabled', 'directory'], 'learnings');
    if (raw.learnings.enabled !== undefined) {
      if (typeof raw.learnings.enabled !== 'boolean') throw Error('learnings.enabled must be boolean');
      c.learnings.enabled = raw.learnings.enabled;
    }
    if (raw.learnings.directory !== undefined) {
      const directory = raw.learnings.directory;
      if (typeof directory !== 'string' || !directory.trim() || directory !== directory.trim()) throw Error('learnings.directory must be a nonempty trimmed relative path');
      if (path.isAbsolute(directory) || path.win32.parse(directory).root || directory.split(/[\\/]/).includes('..')) throw Error('learnings.directory must stay within docsRoot');
      c.learnings.directory = directory;
    }
  }
  if (raw.writing !== undefined) {
    keys(raw.writing, ['humanizer'], 'writing');
    if (raw.writing.humanizer !== undefined) {
      if (!['auto', 'on', 'off'].includes(raw.writing.humanizer)) throw Error('writing.humanizer must be auto, on, or off');
      c.writing.humanizer = raw.writing.humanizer;
    }
  }
  if (raw.releaseNotes !== undefined) {
    keys(raw.releaseNotes, ['mode', 'path'], 'releaseNotes');
    const {mode = c.releaseNotes.mode, path: destination = c.releaseNotes.path} = raw.releaseNotes;
    if (mode !== 'auto' && mode !== 'off') throw Error('releaseNotes.mode must be auto or off');
    c.releaseNotes.mode = mode;
    if (destination !== null) {
      const relative = documentationPath(destination, 'releaseNotes.path');
      if (relative === '.' || relative.toLowerCase().split('/').some(part => ['.git', 'node_modules', state].includes(part))) {
        throw Error('releaseNotes.path must name a project-owned file or directory');
      }
      local(root, relative);
      c.releaseNotes.path = relative;
    }
  }
  if (raw.ac !== undefined) {
    keys(raw.ac, ['capabilities', 'padding'], 'ac');
    if (raw.ac.capabilities !== undefined) {
      if (!raw.ac.capabilities || typeof raw.ac.capabilities !== 'object' || Array.isArray(raw.ac.capabilities)) throw Error('ac.capabilities must be a capability-to-prefix mapping');
      const prefixes = new Set<string>();
      for (const [name, prefix] of Object.entries(raw.ac.capabilities)) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || typeof prefix !== 'string' || !/^[A-Z][A-Z0-9]*$/.test(prefix)) throw Error('AC mappings require kebab-case capabilities and uppercase letter/digit prefixes');
        if (prefixes.has(prefix)) throw Error(`AC prefix already assigned: ${prefix}`);
        prefixes.add(prefix);
      }
      c.ac.capabilities = raw.ac.capabilities;
    }
    if (raw.ac.padding !== undefined) {
      if (!Number.isInteger(raw.ac.padding) || raw.ac.padding < 1 || raw.ac.padding > 12) throw Error('ac.padding must be an integer from 1 to 12');
      c.ac.padding = raw.ac.padding;
    }
  }
  if (raw.testing !== undefined) {
    if (Object.hasOwn(raw.testing, 'approach')) throw Error('testing.approach has been retired. Remove it from .automa/config.yaml; use evidence-first verification. See docs/configuration.md#evidence-first-verification.');
    keys(raw.testing, ['placement', 'types', 'quality', 'lifecycle'], 'testing');
    configureQuality(c.testing, raw.testing);
    if (raw.testing.types !== undefined) {
      const types = raw.testing.types;
      if (!types || typeof types !== 'object' || Array.isArray(types) || !Object.keys(types).length) throw Error('testing.types must be a nonempty name-to-description mapping');
      for (const [name, definition] of Object.entries(types)) {
        if (!name.trim() || name !== name.trim() || /[\r\n\[\]]/.test(name)) throw Error('Test type names must be nonempty, trimmed, single-line names without brackets');
        keys(definition, ['description'], `testing.types.${name}`);
        if (typeof definition.description !== 'string' || !definition.description.trim()) throw Error(`testing.types.${name}.description must be a nonempty string`);
      }
      c.testing.types = types;
    }
    if (raw.testing.placement !== undefined) {
      if (!['per-task', 'end-of-change'].includes(raw.testing.placement)) throw Error('testing.placement must be per-task or end-of-change');
      c.testing.placement = raw.testing.placement;
    }
  }
  if (raw.docsRoot !== undefined) { if (typeof raw.docsRoot !== 'string') throw Error('docsRoot must be a string'); c.docsRoot = raw.docsRoot; }
  if (raw.features !== undefined) {
    keys(raw.features, features, 'features');
    for (const [k, v] of Object.entries(raw.features)) { if (typeof v !== 'boolean') throw Error(`features.${k} must be boolean`); c.features[k] = v; }
  }
  if (raw.evidence !== undefined) {
    keys(raw.evidence, ['report'], 'evidence');
    if (typeof raw.evidence.report !== 'string') throw Error('evidence.report must be a string');
    c.evidence.report = raw.evidence.report;
  }
  if (!c.features.evidence && [c.testing.quality.coverage.mode, c.testing.quality.effectiveness.mode, c.testing.lifecycle.mode].includes('enforce')) throw Error('Test policy enforcement requires features.evidence: true; enable evidence or use review/off mode.');
  if (raw.contextSelection !== undefined) {
    keys(raw.contextSelection, ['mode', 'roots', 'exclude', 'maxFiles'], 'contextSelection');
    const selection = raw.contextSelection;
    if (selection.mode !== undefined) {
      if (!['off', 'guided'].includes(selection.mode)) throw Error('contextSelection.mode must be off or guided');
      c.contextSelection.mode = selection.mode;
    }
    for (const field of ['roots', 'exclude'] as const) if (selection[field] !== undefined) {
      const paths = selection[field];
      if (!Array.isArray(paths)) throw Error(`contextSelection.${field} must be an array of project-relative paths`);
      for (const value of paths) {
        if (typeof value !== 'string' || !value.trim() || value !== value.trim() || /[:?*\[\]{}\r\n]/.test(value)) throw Error(`contextSelection.${field} requires trimmed project-relative paths without glob syntax`);
        local(root, value);
      }
      c.contextSelection[field] = paths;
    }
    if (selection.maxFiles !== undefined) {
      if (!Number.isInteger(selection.maxFiles) || selection.maxFiles < 1 || selection.maxFiles > 100) throw Error('contextSelection.maxFiles must be an integer from 1 to 100');
      c.contextSelection.maxFiles = selection.maxFiles;
    }
  }
  local(root, c.docsRoot);
  if (c.learnings.enabled && c.features.documentation) local(root, `${c.docsRoot}/${c.learnings.directory}`);
  local(root, c.evidence.report); return c;
}
type Journal = { files: Record<string, string | null> };
// Reads only docsRoot, because uninstall must work with an invalid or missing Automa configuration;
// without a usable value the default applies. Transactions still keep every path inside the project.
function exportDocsRoot(root: string): string {
  const file = local(root, `${state}/config.yaml`);
  try {
    const value = fs.existsSync(file) ? parse(read(file))?.docsRoot : undefined;
    return typeof value === 'string' && value.trim() ? value : 'docs';
  } catch { return 'docs'; }
}
export function exportSpecs(root: string, dryRun = false): {writes: string[]; deletes: string[]} {
  const changes = planSpecExport(root, exportDocsRoot(root));
  transaction(root, changes, dryRun);
  return {writes: Object.keys(changes).filter(file => changes[file] !== null), deletes: Object.keys(changes).filter(file => changes[file] === null)};
}
export function transaction(root: string, writes: Record<string, string | null>, dryRun = false) {
  return dryRun ? transact(root, writes, true) : withStateLock(root, () => transact(root, writes, false));
}
function transact(root: string, writes: Record<string, string | null>, dryRun = false) {
  const jp = local(root, `${state}/transaction.json`);
  if (fs.existsSync(jp)) throw Error('Interrupted transaction exists; run recover before writing.');
  for (const p of Object.keys(writes)) local(root, p);
  if (dryRun || !Object.keys(writes).length) return Object.keys(writes);
  const journal: Journal = { files: Object.fromEntries(Object.keys(writes).map(p => [p, fs.existsSync(local(root, p)) ? read(local(root, p)) : null])) };
  fs.mkdirSync(path.dirname(jp), { recursive: true });
  fs.writeFileSync(jp, JSON.stringify(journal), { flag: 'wx' });
  try {
    for (const [p, content] of Object.entries(writes)) {
      const dest = local(root, p);
      if (content === null) { if (fs.existsSync(dest)) fs.unlinkSync(dest); }
      else { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, content); }
    }
    fs.unlinkSync(jp);
  } catch (error) { recover(root); throw error; }
  return Object.keys(writes);
}
export function recover(root: string) {
  return withStateLock(root, () => recoverState(root));
}
function recoverState(root: string) {
  const jp = local(root, `${state}/transaction.json`);
  if (!fs.existsSync(jp)) return;
  const j = JSON.parse(read(jp)) as Journal;
  keys(j, ['files'], 'journal');
  if (!j.files || typeof j.files !== 'object' || Array.isArray(j.files)) throw Error('Invalid transaction journal');
  for (const [p, v] of Object.entries(j.files)) { local(root, p); if (v !== null && typeof v !== 'string') throw Error('Invalid journal content'); }
  for (const [p, v] of Object.entries(j.files)) {
    const dest = local(root, p);
    if (v === null) { if (fs.existsSync(dest)) fs.unlinkSync(dest); }
    else { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, v); }
  }
  fs.unlinkSync(jp);
}
type Manifest = { version: string; files: Record<string, string>; migrations?: string[] };
// One-time changes to a project's own settings that an update has applied. A
// later update skips them, so a user's choice made afterwards stays.
const migrations = ['learnings-on'];
function bundledFiles(): Record<string, string> { return {...deliveryFiles(), ...discoveryFiles(), ...allFiles(), [`${state}/templates/learning.md`]: template('base/templates/learning.md'), [`${state}/planning.md`]: template('base/instructions/planning.md') + '\n## Work scoping\n\n' + template('base/instructions/work-scoping.md'), [`${state}/closure.md`]: template('base/instructions/closure.md') + '\n## Acceptance\n\n' + template('base/instructions/acceptance.md') + '\n## Product decisions\n\n' + template('base/instructions/decision-capture.md') + '\n## Writing policy\n\n' + template('base/instructions/humanizer.md'), [`${state}/prototyping.md`]: template('base/instructions/prototyping.md'), [`${state}/product-context.md`]: template('base/instructions/product-context.md'), [`${state}/context-selection.md`]: template('base/instructions/context-selection.md'), [`${state}/ci-inspection.md`]: template('base/instructions/ci-inspection.md')}; }
function manifestText(files: Record<string, string>): string {
  return JSON.stringify({version, files: Object.fromEntries(Object.entries(files).map(([file, content]) => [file, hash(content)])), migrations}, null, 2) + '\n';
}

// The project folder and schema prefix used by cliewen-openspec, before the rename to Automa.
const legacyState = '.cliewen-openspec';
const legacyName = (file: string): string => file.replace(/^\.cliewen-openspec\//, `${state}/`).replace(/^openspec\/schemas\/cliewen-/, 'openspec/schemas/automa-');
const legacySchema = /^(\s*schema:\s*["']?)cliewen-(delivery|discovery|all)(["']?\s*(?:#.*)?)$/m;
// Cliewen wrote its default evidence report path into each project's config.yaml.
const legacyReport = /^(\s*report:\s*["']?)\.cliewen-openspec\//m;

// After the move, .cliewen-openspec/ holds only empty folders; remove them. A folder that
// still holds a file is left alone.
function removeEmptyFolders(root: string, folder: string): boolean {
  const directory = local(root, folder);
  if (!fs.existsSync(directory) || fs.lstatSync(directory).isSymbolicLink() || !fs.statSync(directory).isDirectory()) return false;
  const empty = fs.readdirSync(directory, {withFileTypes: true}).every(entry => entry.isDirectory() && removeEmptyFolders(root, `${folder}/${entry.name}`));
  if (empty) fs.rmdirSync(directory);
  return empty;
}

// Plans the move of a Cliewen installation: files in .cliewen-openspec/ go to the same path in
// .automa/, unchanged owned files are deleted so the update writes their new versions, and the
// schema named by openspec/config.yaml and by each active change is renamed. The
// caller adds the ordinary update, so everything happens in one transaction.
function planLegacyMove(root: string): {changes: Record<string, string | null>; previous: Manifest; settings: Config; registry: unknown} | undefined {
  if (!fs.existsSync(local(root, legacyState))) return undefined;
  if (fs.existsSync(local(root, state))) throw Error(`Both ${legacyState}/ and ${state}/ exist; keep one of them, then run update again. No update files written.`);
  if (fs.existsSync(local(root, `${legacyState}/transaction.json`))) throw Error(`An interrupted transaction exists in ${legacyState}/; run recover with the cliewen-openspec package first. No update files written.`);
  const manifestFile = local(root, `${legacyState}/manifest.json`);
  if (!fs.existsSync(manifestFile)) throw Error(`No installation manifest in ${legacyState}/; update does not adopt unowned files.`);
  const raw = JSON.parse(read(manifestFile));
  keys(raw, ['version', 'files', 'migrations'], 'manifest');
  if (!supportsInstallation(raw.version)) throw Error(`Unsupported installed version: ${raw.version}; update supports ${supportedInstallations.join(', ')} manifests only. Install a compatible package; no automatic migration or downgrade is performed.`);
  if (!raw.files || typeof raw.files !== 'object' || Array.isArray(raw.files) || !Object.keys(raw.files).length) throw Error('Manifest files must be a nonempty ownership mapping');
  const changes: Record<string, string | null> = {};
  for (const [file, digest] of Object.entries(raw.files as Record<string, string>)) {
    const dest = local(root, file);
    if (!fs.existsSync(dest)) continue;
    if (hash(read(dest)) !== digest) throw Error(`Conflict: ${file} has local edits; no update files written.`);
    changes[file] = null;
  }
  const visit = (folder: string) => {
    for (const entry of fs.readdirSync(local(root, folder), {withFileTypes: true})) {
      const file = `${folder}/${entry.name}`;
      if (entry.isSymbolicLink()) throw Error(`Symlink not supported: ${file}`);
      if (entry.isDirectory()) { visit(file); continue; }
      changes[file] = null;
      if (file === `${legacyState}/manifest.json` || Object.hasOwn(raw.files, file)) continue;
      const text = read(local(root, file));
      changes[legacyName(file)] = file === `${legacyState}/config.yaml` ? text.replace(legacyReport, `$1${state}/`) : text;
    }
  };
  visit(legacyState);
  const rename = (file: string) => {
    const text = changes[file] ?? read(local(root, file));
    if (text !== null && legacySchema.test(text)) changes[file] = text.replace(legacySchema, '$1automa-$2$3');
  };
  for (const name of ['openspec/config.yaml', 'openspec/config.yml']) if (fs.existsSync(local(root, name))) rename(name);
  // Archived changes keep their schema: neither OpenSpec nor Automa reads it, and editing
  // them would make decision check treat every archived change as touched.
  if (fs.existsSync(local(root, 'openspec/changes'))) {
    for (const entry of fs.readdirSync(local(root, 'openspec/changes'), {withFileTypes: true})) {
      const metadata = `openspec/changes/${entry.name}/.openspec.yaml`;
      if (entry.isDirectory() && !entry.isSymbolicLink() && entry.name !== 'archive' && fs.existsSync(local(root, metadata))) rename(metadata);
    }
  }
  const settingsText = changes[`${state}/config.yaml`];
  const registryFile = local(root, `${legacyState}/ac-registry.json`);
  return {
    changes,
    previous: {...(raw as Manifest), files: Object.fromEntries(Object.entries(raw.files as Record<string, string>).map(([file, digest]) => [legacyName(file), digest]))},
    settings: configFrom(root, settingsText ?? ''),
    registry: fs.existsSync(registryFile) ? JSON.parse(read(registryFile)) : {},
  };
}

function ownedManifest(root: string, operation: 'update' | 'uninstall'): Manifest {
  const mp = local(root, `${state}/manifest.json`);
  if (!fs.existsSync(mp)) throw Error(operation === 'update'
    ? 'No Automa installation manifest; run init first. Update does not adopt unowned files.'
    : 'No Automa installation manifest; no files removed. Uninstall requires recorded ownership.');
  const previous = JSON.parse(read(mp));
  keys(previous, ['version', 'files', 'migrations'], 'manifest');
  if (previous.migrations !== undefined && (!Array.isArray(previous.migrations) || previous.migrations.some((entry: unknown) => typeof entry !== 'string'))) throw Error('Manifest migrations must be a list of names');
  if (!supportsInstallation(previous.version)) throw Error(`Unsupported installed version: ${previous.version}; ${operation} supports ${supportedInstallations.join(', ')} manifests only. Install a compatible package; no automatic migration or downgrade is available.`);
  if (!previous.files || typeof previous.files !== 'object' || Array.isArray(previous.files) || !Object.keys(previous.files).length) throw Error('Manifest files must be a nonempty ownership mapping');
  for (const [file, digest] of Object.entries(previous.files)) {
    local(root, file);
    const owned = [`${state}/templates/decision.md`, `${state}/templates/learning.md`, `${state}/planning.md`, `${state}/closure.md`, `${state}/prototyping.md`, `${state}/product-context.md`, `${state}/context-selection.md`, `${state}/ci-inspection.md`].includes(file) || /^openspec\/schemas\/automa-(delivery|discovery|all)\/(schema\.yaml|templates\/[a-z0-9][a-z0-9-]*\.md)$/.test(file);
    if (!owned || typeof digest !== 'string' || !/^[a-f0-9]{64}$/.test(digest)) throw Error(`Invalid owned-file entry in manifest: ${file}`);
  }
  return previous as Manifest;
}

function validateReplacementSchema(root: string, name: string): void {
  let entry: string | undefined;
  for (const require of [createRequire(path.join(path.resolve(root), 'package.json')), createRequire(import.meta.url)]) {
    try { entry = require.resolve('@fission-ai/openspec'); break; } catch { /* Try the package's own resolution context next. */ }
  }
  if (!entry) throw Error('Install OpenSpec locally to validate --default-schema before uninstalling.');
  let cursor = path.dirname(entry);
  while (true) {
    const metadata = path.join(cursor, 'package.json');
    if (fs.existsSync(metadata)) {
      const pkg = JSON.parse(read(metadata));
      if (pkg.name === '@fission-ai/openspec') {
        const bin = pkg.bin?.openspec;
        if (typeof bin !== 'string') throw Error('Installed OpenSpec does not declare its public CLI.');
        const cli = path.resolve(cursor, bin);
        const relative = path.relative(cursor, cli);
        if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw Error('Invalid OpenSpec CLI path');
        try {
          execFileSync(process.execPath, [cli, 'schema', 'validate', name, '--json'], {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000, env: {...process.env, OPENSPEC_TELEMETRY: '0', CI: '1'}});
        } catch { throw Error(`Replacement schema failed OpenSpec validation: ${name}`); }
        return;
      }
    }
    const parent = path.dirname(cursor);
    if (parent === cursor) throw Error('Cannot locate the public OpenSpec CLI metadata.');
    cursor = parent;
  }
}

export function uninstall(root: string, dryRun = false, replacement?: string): { writes: string[]; deletes: string[] } {
  return dryRun ? planUninstall(root, true, replacement) : withStateLock(root, () => planUninstall(root, false, replacement));
}
function planUninstall(root: string, dryRun: boolean, replacement?: string): {writes: string[]; deletes: string[]} {
  if (!dryRun) recover(root);
  else if (fs.existsSync(local(root, `${state}/transaction.json`))) throw Error('Interrupted transaction exists; run recover before uninstall preview.');
  const manifest = ownedManifest(root, 'uninstall');
  const removed = new Set(Object.keys(manifest.files).flatMap(file => file.match(/^openspec\/schemas\/([^/]+)\//)?.[1] ?? []));
  const canonical = (name: string) => name.replace(/\.ya?ml$/, '').toLowerCase();
  const cfgPath = 'openspec/config.yaml';
  const original = fs.existsSync(local(root, cfgPath)) ? read(local(root, cfgPath)) : '';
  const doc = parseDocument(original || '{}');
  if (doc.errors.length) throw Error(doc.errors[0].message);
  if (doc.contents !== null && !isMap(doc.contents)) throw Error('OpenSpec config must be a YAML mapping');
  const originalConfig = doc.toJS() as Record<string, unknown> | null;
  const current = originalConfig?.schema;
  if (current !== undefined && typeof current !== 'string') throw Error('OpenSpec default schema must be a string');
  const defaultRemoved = typeof current === 'string' && removed.has(canonical(current));
  if (defaultRemoved && !replacement) throw Error(`Default schema ${current} is being removed; pass --default-schema NAME explicitly.`);
  if (!defaultRemoved && replacement !== undefined) throw Error('--default-schema is only supported when the current default uses a schema being removed.');
  if (replacement !== undefined && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(replacement) || removed.has(canonical(replacement)))) throw Error('Replacement must name a schema that is not being removed.');
  const changes: Record<string, string | null> = {};
  for (const [file, digest] of Object.entries(manifest.files)) {
    const dest = local(root, file);
    if (!fs.existsSync(dest)) continue;
    if (hash(read(dest)) !== digest) throw Error(`Conflict: ${file} has local edits; no uninstall files changed.`);
    changes[file] = null;
  }
  const inspect = (folder: string) => {
    const directory = local(root, folder);
    const metadata = path.join(directory, '.openspec.yaml');
    const hasMetadata = fs.existsSync(local(root, `${folder}/.openspec.yaml`));
    const hasArtifacts = ['proposal.md', 'investigation.md', 'decision.md', 'design.md', 'tasks.md', 'specs'].some(file => fs.existsSync(local(root, `${folder}/${file}`)));
    if (hasMetadata || hasArtifacts) {
      const selected = hasMetadata ? parse(read(metadata)) : {};
      if (!selected || typeof selected !== 'object' || Array.isArray(selected) || (selected.schema !== undefined && typeof selected.schema !== 'string')) throw Error(`Cannot establish the schema for active change: ${folder}`);
      const schema = selected.schema ?? current;
      if (typeof schema === 'string' && removed.has(canonical(schema))) throw Error(`Active change ${folder} uses ${schema}; finish/archive it or explicitly migrate it before uninstalling. No change metadata was rewritten.`);
      return;
    }
    for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
      if (entry.isSymbolicLink()) throw Error(`Symlink not supported: ${folder}/${entry.name}`);
      if (entry.isDirectory()) inspect(`${folder}/${entry.name}`);
    }
  };
  const active = local(root, 'openspec/changes');
  if (fs.existsSync(active)) for (const entry of fs.readdirSync(active, {withFileTypes: true})) {
    if (entry.name === 'archive') continue;
    if (entry.isSymbolicLink()) throw Error(`Symlink not supported: openspec/changes/${entry.name}`);
    if (entry.isDirectory()) inspect(`openspec/changes/${entry.name}`);
  }
  if (replacement !== undefined) {
    validateReplacementSchema(root, replacement);
    doc.set('schema', replacement);
    const before = {...originalConfig}; delete before.schema;
    const after = {...doc.toJS()}; delete after.schema;
    if (!isDeepStrictEqual(before, after)) throw Error('Replacing the default would change other YAML values through shared anchors; resolve those aliases explicitly before uninstalling.');
    // Replace only the explicitly selected default; preserve unrelated YAML values and comments.
    changes[cfgPath] = doc.toString();
  }
  // Decision 046: keep the specs. The export joins this transaction, so a conflict stops uninstall before anything changes.
  Object.assign(changes, planSpecExport(root, exportDocsRoot(root)));
  const stripped = withoutArchiveEntry(changes[cfgPath] ?? original);
  if (stripped !== null) changes[cfgPath] = stripped;
  changes[`${state}/manifest.json`] = null;
  transaction(root, changes, dryRun);
  return {writes: Object.keys(changes).filter(file => changes[file] !== null), deletes: Object.keys(changes).filter(file => changes[file] === null)};
}

function planUpdate(root: string): {changes: Record<string, string | null>; notices: string[]} {
  if (!fs.existsSync(local(root, 'openspec/specs')) || !fs.existsSync(local(root, 'openspec/changes'))) throw Error('Run openspec init first (specs and changes directories are required).');
  const manifestPath = `${state}/manifest.json`;
  const mp = local(root, manifestPath);
  const legacy = planLegacyMove(root);
  const previous = legacy?.previous ?? ownedManifest(root, 'update');
  const settings = legacy?.settings ?? config(root);
  if (legacy) parseRegistry(legacy.registry, settings); else validateRegistry(root, settings);
  const files = bundledFiles();
  const changes: Record<string, string | null> = {...legacy?.changes};
  const notices: string[] = legacy ? [`Moved ${legacyState}/ to ${state}/ and renamed the schemas from cliewen-* to automa-*, including the schema named by each active change and by openspec/config.yaml; archived changes are unchanged.`] : [];
  for (const [file, content] of Object.entries(files)) {
    const dest = local(root, file);
    const exists = fs.existsSync(dest);
    const oldHash = previous.files[file];
    if (exists && !oldHash) throw Error(`Unowned schema file already exists: ${file}; no update files written.`);
    if (exists) {
      const current = read(dest);
      if (hash(current) !== oldHash && normalize(current) !== normalize(content)) throw Error(`Conflict: ${file}; local edits differ from the update. No update files written.`);
      if (normalize(current) !== normalize(content)) changes[file] = content;
    } else changes[file] = content;
  }
  for (const [file, digest] of Object.entries(previous.files)) {
    if (Object.hasOwn(files, file)) continue;
    const dest = local(root, file);
    if (fs.existsSync(dest)) {
      if (hash(read(dest)) !== digest) throw Error(`Conflict: retired owned file ${file} has local edits. No update files written.`);
      changes[file] = null;
    }
  }
  const cfgPath = 'openspec/config.yaml';
  if (fs.existsSync(local(root, cfgPath))) {
    const updated = withArchiveEntry(changes[cfgPath] ?? read(local(root, cfgPath)));
    if (updated !== null) changes[cfgPath] = updated;
  }
  // Learning notes became on by default. Turn them on once in a project
  // installed before that; the manifest then records it, so a later false stays.
  const settingsPath = `${state}/config.yaml`;
  const currentSettings = changes[settingsPath] ?? (fs.existsSync(local(root, settingsPath)) ? read(local(root, settingsPath)) : null);
  if (!(previous.migrations ?? []).includes('learnings-on') && currentSettings !== null) {
    // Replace only the word false, so the rest of the user's file stays as written.
    const node = parseDocument(currentSettings).getIn(['learnings', 'enabled'], true);
    if (isScalar(node) && node.value === false && node.range) {
      changes[settingsPath] = currentSettings.slice(0, node.range[0]) + 'true' + currentSettings.slice(node.range[1]);
      notices.push('Learning notes are now on by default: update set learnings.enabled to true in .automa/config.yaml. Set it to false to turn them off again.');
    }
  }
  // Publish new ownership only after every content change; rollback includes the old manifest.
  const manifest = manifestText(files);
  if (!fs.existsSync(mp) || read(mp) !== manifest) changes[manifestPath] = manifest;
  return {changes, notices};
}

function planInit(root: string, makeDefault: boolean): Record<string, string | null> {
  if (!fs.existsSync(local(root, 'openspec/specs')) || !fs.existsSync(local(root, 'openspec/changes'))) throw Error('Run openspec init first (specs and changes directories are required).');
  const mp = local(root, `${state}/manifest.json`);
  const previous: Manifest | undefined = fs.existsSync(mp) ? ownedManifest(root, 'update') : undefined;
  if (previous && previous.version !== version) throw Error(`Installed version differs: ${previous.version}; run update to install ${version} resources. Init does not upgrade an existing installation.`);
  const files = bundledFiles(); const writes: Record<string, string> = {};
  for (const [p, content] of Object.entries(files)) {
    const dest = local(root, p);
    if (fs.existsSync(dest) && normalize(read(dest)) !== normalize(content)) throw Error(`Conflict: ${p}; no files written.`);
    if (fs.existsSync(dest) && !previous?.files[p]) throw Error(`Unowned schema file already exists: ${p}`);
    if (!fs.existsSync(dest)) writes[p] = content;
  }
  const cp = `${state}/config.yaml`;
  if (!fs.existsSync(local(root, cp))) writes[cp] = stringify(defaults());
  else config(root);
  // Authored docs/config are never included in the owned-file manifest.
  const docsRoot = fs.existsSync(local(root, cp)) ? config(root).docsRoot : 'docs';
  const entry = `${docsRoot}/README.md`;
  if (!fs.existsSync(local(root, entry))) writes[entry] = '---\ntype: overview\n---\n# Project documentation\n\nKeep architecture/, design/, decisions/, testing/ and optional plans/ here as needed. Link to OpenSpec specs for behavior. Do not invent project intent.\n';
  const ignore = `${state}/.gitignore`;
  if (!fs.existsSync(local(root, ignore))) writes[ignore] = 'evidence.json\ntransaction.json\nreview-output/\n';
  const cfgPath = 'openspec/config.yaml';
  const original = fs.existsSync(local(root, cfgPath)) ? read(local(root, cfgPath)) : '';
  let configText = original;
  if (makeDefault) {
    const doc = parseDocument(original || '{}'); if (doc.errors.length) throw Error(doc.errors[0].message);
    if (doc.contents !== null && !isMap(doc.contents)) throw Error('OpenSpec config must be a YAML mapping');
    const before = {...doc.toJS()}; delete before.schema;
    doc.set('schema', 'automa-delivery');
    const after = {...doc.toJS()}; delete after.schema;
    if (!isDeepStrictEqual(before, after)) throw Error('Selecting the default would change other YAML values through shared anchors; resolve those aliases explicitly before init.');
    configText = doc.toString();
  }
  // OpenSpec's archive skill reads only the project's operations guidance, so Automa's acceptance guard lives there.
  configText = withArchiveEntry(configText) ?? configText;
  if (configText !== original) writes[cfgPath] = configText;
  const manifest = manifestText(files);
  if (!fs.existsSync(mp) || read(mp) !== manifest) writes[`${state}/manifest.json`] = manifest;
  return writes;
}

export type LifecycleResult = {writes: string[]; deletes: string[]; creates: string[]; replaces: string[]; installedVersion: string | null; targetVersion: string; compatibility: Compatibility; recoveredTransaction: boolean; notices: string[]};
function requireLocalPlanning(root: string): void {
  const yaml = local(root, 'openspec/config.yaml');
  const file = fs.existsSync(yaml) ? yaml : local(root, 'openspec/config.yml');
  const doc = parseDocument(fs.existsSync(file) ? read(file) : '{}');
  if (doc.errors.length) throw Error(`Invalid OpenSpec config: ${doc.errors[0].message}`);
  if (doc.contents !== null && !isMap(doc.contents)) throw Error('OpenSpec config must be a YAML mapping');
  const pointer = doc.has('store');
  const standalone = fs.existsSync(local(root, '.openspec-store/store.yaml'));
  const localDirs = ['openspec/specs', 'openspec/changes'].every(p => {
    const target = local(root, p);
    return fs.existsSync(target) && fs.statSync(target).isDirectory();
  });
  if (standalone || (pointer && !localDirs)) throw Error('External OpenSpec stores are not supported by Automa init/update. Use a repository-local OpenSpec project with its own specs and changes; cross-repository acceptance identities and evidence require separate support. No files changed.');
}
export type SetupProfile = 'solo' | 'team';
export function setupProfile(value: string): SetupProfile {
  if (value !== 'solo' && value !== 'team') throw Error('Choose a solo or team profile');
  return value;
}

const profileFile = `${state}/setup-profile.json`;
const settingsFile = `${state}/config.yaml`;
export function profileSnapshot(root: string, existingOnly = false) {
  if (existingOnly) {
    if (fs.existsSync(local(root, `${state}/transaction.json`))) throw Error('Run recover before previewing a profile.');
    ownedManifest(root, 'update');
    if (!fs.existsSync(local(root, settingsFile))) throw Error('Project settings are missing. Run init before switching profiles.');
  }
  const optional = (file: string) => {
    const target = local(root, file);
    return fs.existsSync(target) ? read(target) : undefined;
  };
  const settings = optional(settingsFile);
  const stored = optional(profileFile);
  const coordination = optional(`${state}/ac-coordination.json`);
  const record = stored === undefined ? null : JSON.parse(stored);
  if (stored !== undefined && (record?.version !== 1 || !['solo', 'team'].includes(record.profile))) throw Error(`Invalid setup profile in ${profileFile}`);
  return {
    settings, stored, current: record?.profile as SetupProfile | undefined,
    review: settings === undefined ? defaults().features.review : config(root).features.review,
    coordinated: coordination !== undefined && JSON.parse(coordination)?.mode === 'git'
  };
}

type ProfileSelection = {profile: SetupProfile; enableReview: boolean; basis: ReturnType<typeof profileSnapshot>};
function profileWrites(root: string, selection: ProfileSelection): Record<string, string> {
  const {profile, enableReview, basis} = selection;
  if (!isDeepStrictEqual(profileSnapshot(root), basis)) throw Error('Project settings changed after preview. Preview the profile again.');
  const writes: Record<string, string> = {};
  if (basis.current !== profile) writes[profileFile] = JSON.stringify({version: 1, profile}, null, 2) + '\n';
  if (enableReview && !basis.review) {
    const doc = parseDocument(basis.settings ?? '{}');
    const expected = doc.toJS();
    expected.features.review = true;
    doc.setIn(['features', 'review'], true);
    if (!isDeepStrictEqual(doc.toJS(), expected)) throw Error('Enabling review would also change other YAML values. Resolve shared aliases first.');
    writes[settingsFile] = doc.toString();
  }
  return writes;
}

export function applyProfile(root: string, selection: ProfileSelection): string[] {
  return withStateLock(root, () => {
    if (fs.existsSync(local(root, `${state}/transaction.json`))) throw Error('Run recover before applying a profile.');
    ownedManifest(root, 'update');
    const writes = profileWrites(root, selection);
    transaction(root, writes);
    return Object.keys(writes);
  });
}

export function lifecycle(root: string, operation: 'init' | 'update', dryRun = false, makeDefault = false, profile?: ProfileSelection): LifecycleResult {
  const tools = compatibility(root);
  requireLocalPlanning(root);
  const run = () => applyLifecycle(root, operation, dryRun, makeDefault, tools, profile);
  return dryRun ? run() : withStateLock(root, run);
}
function applyLifecycle(root: string, operation: 'init' | 'update', dryRun: boolean, makeDefault: boolean, tools: Compatibility, profile?: ProfileSelection): LifecycleResult {
  const pending = fs.existsSync(local(root, `${state}/transaction.json`));
  if (pending && dryRun) throw Error('Interrupted transaction exists; run recover before preview. No preview files changed.');
  if (pending) recover(root);
  try {
    const mp = local(root, `${state}/manifest.json`);
    const legacyManifest = local(root, `${legacyState}/manifest.json`);
    const installedVersion = fs.existsSync(mp) ? ownedManifest(root, 'update').version
      : operation === 'update' && fs.existsSync(legacyManifest) ? String(JSON.parse(read(legacyManifest)).version) : null;
    const planned = operation === 'init' ? {changes: planInit(root, makeDefault), notices: []} : planUpdate(root);
    const changes = planned.changes;
    if (profile) Object.assign(changes, profileWrites(root, profile));
    const writes = Object.keys(changes).filter(file => changes[file] !== null);
    const result: LifecycleResult = {writes, deletes: Object.keys(changes).filter(file => changes[file] === null), creates: writes.filter(file => !fs.existsSync(local(root, file))), replaces: writes.filter(file => fs.existsSync(local(root, file))), installedVersion, targetVersion: version, compatibility: tools, recoveredTransaction: pending, notices: planned.notices};
    transaction(root, changes, dryRun);
    if (!dryRun) removeEmptyFolders(root, legacyState);
    return result;
  } catch (error) {
    if (pending) throw Error(`Recovered the preceding transaction; ${operation} did not complete: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
}

export function init(root: string, dryRun: boolean, makeDefault: boolean) {
  return lifecycle(root, 'init', dryRun, makeDefault).writes;
}
export function update(root: string, dryRun = false): {writes: string[]; deletes: string[]} {
  const {writes, deletes} = lifecycle(root, 'update', dryRun);
  return {writes, deletes};
}
export function markdowns(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? markdowns(path.join(dir, e.name)) : e.isFile() && e.name.endsWith('.md') ? [path.join(dir, e.name)] : []);
}
export function scenarios(root: string, change?: string, capability?: string): { id: string; title: string; file: string; testTypes: string[] }[] {
  if (change !== undefined && capability !== undefined) throw Error('Choose either --change or --capability');
  if (change && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(change)) throw Error('Change must be a kebab-case name');
  let folder = change ? local(root, `openspec/changes/${change}/specs`) : local(root, 'openspec/specs');
  const metadata = change ? local(root, `openspec/changes/${change}/.openspec.yaml`) : undefined;
  if (metadata && fs.existsSync(metadata) && parse(read(metadata))?.skip_specs === true) {
    if (markdowns(folder).length) throw Error('skip_specs changes must not contain product spec deltas');
    folder = local(root, 'openspec/specs');
  }
  if (change && !fs.existsSync(folder)) throw Error(`Change specs do not exist: ${change}`);
  const out: { id: string; title: string; file: string; testTypes: string[] }[] = [];
  let files: string[];
  if (capability === undefined) files = markdowns(folder);
  else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(capability)) throw Error('Capability must be a kebab-case name');
    const spec = local(root, `openspec/specs/${capability}/spec.md`);
    if (!fs.existsSync(spec)) throw Error(`Permanent capability spec does not exist: ${capability}`);
    files = [spec];
  }
  for (const file of files) {
    let fence = false, removed = false;
    let current: (typeof out)[number] | undefined;
    for (const line of read(file).split(/\r?\n/)) {
      if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
      if (fence) continue;
      if (/^#{1,4} /.test(line)) current = undefined;
      if (/^## /.test(line)) removed = /^## REMOVED Requirements/.test(line);
      if (!removed && /^#### Scenario:/.test(line)) {
        const m = line.match(/\[([A-Z][A-Z0-9]*-\d+)\]\s*$/);
        current = { id: m?.[1] ?? '', title: line, file: path.relative(root, file), testTypes: [] };
        out.push(current);
      }
      const type = line.match(/^Test-type:\s*(.*?)\s*$/);
      if (current && type) current.testTypes.push(type[1]);
    }
  }
  if (capability !== undefined && !out.length) throw Error(`No active scenarios in permanent capability: ${capability}`);
  return out;
}
export function git(root: string, args: string[]): string { return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
export function check(root: string, change?: string, failPending = false, capability?: string): Finding[] {
  const result = evaluateCheck(root, change, failPending, capability);
  if (result.reportError !== undefined) throw result.reportError;
  return result.findings;
}

export function checkReport(root: string, change?: string, failPending = false, capability?: string) {
  const {findings, selection, evidenceStatus, reportError} = evaluateCheck(root, change, failPending, capability);
  const requested = capability ? {kind: 'capability', name: capability}
    : change ? {kind: 'change', name: change} : {kind: 'permanent-specs'};
  const capabilitiesFromFiles = (files: string[], specRoot: string) => [...new Set(files.flatMap(file => {
    const parts = path.relative(specRoot, file).split(path.sep);
    return parts.length > 1 && parts.at(-1) === 'spec.md' ? [parts.slice(0, -1).join('/')] : [];
  }))].sort();
  const permanentRoot = local(root, 'openspec/specs');
  const selected = selection && {
    source: selection.source,
    scenarioCount: selection.scenarios.length,
    capabilities: capabilitiesFromFiles(selection.scenarios.map(scenario => path.join(root, scenario.file)),
      selection.source === 'permanent-specs' ? permanentRoot : local(root, `openspec/changes/${change}/specs`)),
  };
  const allCapabilities = capabilitiesFromFiles(markdowns(permanentRoot), permanentRoot);
  return {
    ok: reportError === undefined && !findings.some(finding => finding.severity === 'error'),
    findings,
    ...(reportError === undefined ? {} : {error: reportError instanceof Error ? reportError.message : String(reportError)}),
    assessment: {
      requested,
      selected: selected ?? null,
      evidenceStatus,
      outsideScopeCapabilities: allCapabilities.filter(name => !selected?.capabilities.includes(name)),
    },
  };
}

function readCheckReport(reportPath: string) {
  const report = JSON.parse(read(reportPath));
  if (!report || report.version !== 1 || typeof report.revision !== 'string' || !/^[a-f0-9]{40,64}$/.test(report.revision) || !Array.isArray(report.results)) throw Error('Invalid evidence report: expected version 1, full revision and results');
  if (report.scope !== undefined) {
    keys(report.scope, ['change', 'capability'], 'evidence scope');
    const entries = Object.entries(report.scope);
    if (entries.length !== 1 || typeof entries[0][1] !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entries[0][1])) throw Error('Invalid evidence scope: expected one kebab-case change or capability name');
    if (report.execution === undefined) throw Error('Scoped evidence requires the complete test runner exit code');
  }
  if (report.execution !== undefined && (!report.execution || !Number.isInteger(report.execution.exitCode))) throw Error('Invalid evidence execution result');
  for (const r of report.results) {
    if (!r || typeof r.scenario !== 'string' || typeof r.test !== 'string' || !r.test || !['passed','failed','skipped','pending','manual'].includes(r.outcome)) throw Error('Invalid evidence result');
  }
  return report;
}

function evaluateCheck(root: string, change?: string, failPending = false, capability?: string) {
  let selection: {source: 'permanent-specs' | 'change-deltas'; scenarios: ReturnType<typeof scenarios>} | undefined;
  let evidenceStatus: 'not-assessed' | 'unavailable' | 'assessed' = 'not-assessed';
  const finish = (reportError?: unknown) => ({findings, selection, evidenceStatus, reportError});
  let skipSpecs = false;
  const findings: Finding[] = []; const add = (code: string, message: string, severity: Finding['severity'] = 'error') => findings.push({ code, severity, message });
  const c = config(root);
  const selected = capability === undefined ? undefined : scenarios(root, change, capability);
  if (fs.existsSync(local(root, `${state}/transaction.json`))) add('interrupted-transaction', 'Run recover before continuing');
  const mp = local(root, `${state}/manifest.json`);
  if (!fs.existsSync(mp)) add('not-installed', 'Run init');
  else {
    try {
      const m = ownedManifest(root, 'update');
      for (const [p, h] of Object.entries(m.files)) if (!fs.existsSync(local(root, p)) || hash(read(local(root, p))) !== h) add('owned-file-modified', p);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      add(message.startsWith('Unsupported installed version') ? 'unsupported-installed-version' : 'invalid-installation-manifest', message);
    }
  }
  try { validateRegistry(root, c); } catch (e) { add('invalid-ac-registry', e instanceof Error ? e.message : String(e)); }
  // Decision 046: the export is what keeps specs readable if a team deletes openspec/; warn until one exists.
  if (hasSpecs(root) && !hasExport(root, c.docsRoot)) add('specs-not-exported', `openspec/specs/ holds accepted specs and ${c.docsRoot}/specs/ has no export. Run \`automa specs export\` before you remove OpenSpec; see docs/guide/leaving-openspec.md.`, 'warning');
  if (change && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(change)) {
    const metadata = local(root, `openspec/changes/${change}/.openspec.yaml`);
    const metadataValues = fs.existsSync(metadata) ? parse(read(metadata)) : undefined;
    skipSpecs = metadataValues?.skip_specs === true;
    if (metadataValues?.schema === 'automa-discovery') {
      if (c.features.evidence) add('discovery-review-required', 'Installation and registry checks only: review investigation sources, experiment outcomes, uncertainty, and the decision. Discovery findings do not prove product behavior.', 'info');
      else add('evidence-disabled', 'Evidence was explicitly disabled', 'info');
      return finish();
    }
    if (metadataValues?.schema === 'automa-all') {
      const decisionPath = local(root, `openspec/changes/${change}/decision.md`);
      const frontmatter = fs.existsSync(decisionPath) ? read(decisionPath).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/) : undefined;
      const decision = frontmatter ? parse(frontmatter[1]) : undefined;
      if (!decision || decision.type !== 'decision' || !['delivery', 'no-change', 'further-investigation'].includes(decision.outcome) || !['proposed', 'accepted'].includes(decision.status)) {
        add('all-decision-required', 'decision.md needs type: decision, status: proposed or accepted, and outcome: delivery, no-change, or further-investigation');
        return finish();
      }
      if (decision.outcome !== 'delivery') {
        if (metadataValues.skip_specs !== true) add('all-outcome-conflict', 'A no-delivery outcome requires skip_specs: true in .openspec.yaml');
        if (markdowns(local(root, `openspec/changes/${change}/specs`)).length) add('all-outcome-conflict', 'A no-delivery outcome must not contain product spec deltas');
        add('discovery-review-required', 'No-delivery outcome: review investigation evidence and recommendation. Product execution evidence is not assessed.', 'info');
        return finish();
      }
      if (metadataValues.skip_specs === true) { add('all-outcome-conflict', 'Delivery must not skip product specs'); return finish(); }
      if (decision.status !== 'accepted') { add('all-decision-unaccepted', 'Delivery requires an accepted decision following human agreement; artifact completion is not approval'); return finish(); }
    }
  }
  if (!c.features.evidence) {
    add('evidence-disabled', 'Evidence was explicitly disabled', 'info');
    if ([c.testing.quality.coverage.mode, c.testing.quality.effectiveness.mode, c.testing.lifecycle.mode].includes('review')) add('quality-evidence-unavailable', 'Test policy review remains advisory: enable evidence for execution-backed assessment.', 'warning');
    return finish();
  }
  const specs = selected ?? scenarios(root, change);
  selection = {source: change && !skipSpecs ? 'change-deltas' : 'permanent-specs', scenarios: specs};
  evidenceStatus = 'unavailable';
  const ids = new Set<string>();
  for (const s of specs) { if (!s.id) add('missing-ac-id', `${s.file}: ${s.title}`); else if (ids.has(s.id)) add('duplicate-ac-id', s.id); else ids.add(s.id); }
  const requiredTypes = new Map(specs.map(s => [s.id, s.testTypes]));
  for (const s of specs) {
    if (!s.testTypes.length || s.testTypes.includes('') || new Set(s.testTypes).size !== s.testTypes.length) {
      add('invalid-scenario-test-type', `${s.file}: ${s.id || s.title} requires nonempty, distinct Test-type lines`);
    }
    for (const type of s.testTypes) if (!Object.hasOwn(c.testing.types, type)) add('unknown-test-type', `${s.id}: ${type}`);
  }
  const reportPath = local(root, c.evidence.report);
  if (!fs.existsSync(reportPath)) { add('evidence-not-configured', `No report at ${c.evidence.report}`); return finish(); }
  let report: ReturnType<typeof readCheckReport>;
  try { report = readCheckReport(reportPath); }
  catch (error) { return finish(error); }
  if (report.scope !== undefined) {
    const [kind, name] = Object.entries(report.scope)[0];
    if (name !== (kind === 'change' ? change : capability)) add('evidence-scope-mismatch', `Report is scoped to ${kind} ${name}. Collect evidence for the requested scope.`);
  } else if (capability !== undefined) add('evidence-scope-mismatch', `Collect evidence with --capability ${capability}.`);
  if (report.execution?.exitCode !== undefined && report.execution.exitCode !== 0) add('runner-failed', `Test runner exited ${report.execution.exitCode}`);
  try {
    if (git(root, ['rev-parse', 'HEAD']) !== report.revision) add('stale-evidence', 'Report revision differs from HEAD');
    if (git(root, ['status', '--porcelain', '--untracked-files=all'])) add('unverifiable-evidence', 'Working tree is not clean');
  } catch { add('unverifiable-evidence', 'Cannot establish Git revision'); }
  const seen = new Set<string>(); const tests = new Set<string>();
  const passedTypes = new Map<string, Set<string>>();
  for (const r of report.results) {
    const key = `${r.scenario}:${r.test}`; if (tests.has(key)) add('duplicate-test-result', key); tests.add(key);
    if (!ids.has(r.scenario)) add('unknown-ac-reference', r.scenario); else seen.add(r.scenario);
    if (typeof r.testType !== 'string' || !r.testType.trim()) add('missing-test-type', key);
    else if (!Object.hasOwn(c.testing.types, r.testType)) add('unknown-test-type', `${key}: ${r.testType}`);
    else {
      const types = requiredTypes.get(r.scenario);
      if (types?.length === 1 && types[0] !== r.testType) add('test-type-mismatch', `${key}: expected ${types[0]}, received ${r.testType}`);
      if (r.outcome === 'passed' && types?.includes(r.testType)) {
        const passed = passedTypes.get(r.scenario) ?? new Set<string>();
        passed.add(r.testType);
        passedTypes.set(r.scenario, passed);
      }
    }
    if (r.outcome === 'failed' || r.outcome === 'skipped') add(`test-${r.outcome}`, key);
    if (r.outcome === 'pending') { if (typeof r.reason !== 'string' || !r.reason.trim()) add('pending-without-reason', key); add('pending', `${key}: ${r.reason ?? ''}`, failPending ? 'error' : 'warning'); }
    if (r.outcome === 'manual') add('manual-verification', `${key}: ${r.reason ?? 'No review result recorded'}`, 'warning');
  }
  for (const id of ids) {
    if (!seen.has(id)) add('missing-evidence', id);
    const types = requiredTypes.get(id) ?? [];
    if (types.length <= 1) continue;
    for (const type of new Set(types)) {
      if (Object.hasOwn(c.testing.types, type) && !passedTypes.get(id)?.has(type)) {
        add('missing-test-type-evidence', `${id}: no passing result for required type ${type}`);
      }
    }
  }
  findings.push(...checkQuality(root, c, specs, report, change, local, capability));
  if (!findings.some(finding => ['evidence-scope-mismatch', 'stale-evidence', 'unverifiable-evidence'].includes(finding.code))) {
    evidenceStatus = 'assessed';
  }
  add('sufficiency-not-assessed', 'Execution and linkage do not prove assertion quality; review the assertions against the scenarios.', 'info');
  return finish();
}
