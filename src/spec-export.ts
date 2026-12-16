import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

// One-way copy of OpenSpec's accepted specs into the project's documentation, so a team that
// removes OpenSpec keeps readable specs (Decision 046). It reads and writes plain files only,
// so it works after OpenSpec is gone.

const source = 'openspec/specs';
const slash = (p: string) => p.split(path.sep).join('/');
const read = (p: string) => fs.readFileSync(p, 'utf8');

function specFiles(root: string, folder: string, pattern: (name: string) => boolean): string[] {
  const directory = path.join(root, folder);
  if (!fs.existsSync(directory)) return [];
  const found: string[] = [];
  const visit = (relative: string) => {
    for (const entry of fs.readdirSync(path.join(root, relative), {withFileTypes: true})) {
      const child = `${relative}/${entry.name}`;
      if (entry.isSymbolicLink()) throw Error(`Symlink not supported: ${child}`);
      if (entry.isDirectory()) visit(child);
      else if (entry.isFile() && pattern(entry.name)) found.push(child);
    }
  };
  visit(folder);
  return found.sort();
}

// The frontmatter field `exportedFrom` marks a file as written by an export. A later run
// replaces or deletes only marked files, so authored documentation is never overwritten.
export function exportedFrom(text: string): string | undefined {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return undefined;
  try {
    const values = parse(match[1]);
    return values && typeof values === 'object' && typeof values.exportedFrom === 'string' ? values.exportedFrom : undefined;
  } catch { return undefined; }
}

const external = (target: string) => /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('/') || target.startsWith('#') || target.startsWith('//');

// Rewrites inline Markdown links so a relative target resolves from the copy's folder, and a
// link to another spec reaches that spec's copy.
// Code stays as written; reference-style links are not rewritten.
export function rewriteLinks(text: string, from: string, to: string, exportRoot = 'docs/specs'): string {
  let fenced = false;
  return text.split('\n').map(line => {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return line; }
    if (fenced) return line;
    // Odd segments are inline code spans, which stay as written.
    return line.split(/(`[^`]*`)/).map((part, index) => index % 2 ? part : part.replace(/\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g, (whole, target: string, title: string) => {
      if (external(target)) return whole;
      const split = target.search(/[?#]/);
      const file = split < 0 ? target : target.slice(0, split);
      const suffix = split < 0 ? '' : target.slice(split);
      if (!file) return whole;
      let resolved = path.posix.normalize(path.posix.join(path.posix.dirname(from), file));
      // A link to another spec points to that spec's copy.
      if (resolved.startsWith(`${source}/`)) resolved = `${exportRoot}/${resolved.slice(source.length + 1)}`;
      let relative = path.posix.relative(path.posix.dirname(to), resolved);
      if (!relative.startsWith('.')) relative = `./${relative}`;
      return `](${relative}${suffix}${title})`;
    })).join('');
  }).join('\n');
}

export function exportedText(text: string, from: string, to: string, target = 'docs/specs'): string {
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = rewriteLinks(text, from, to, target).split(/\r?\n/);
  const note = `> Exported from \`${from}\`. While the project uses OpenSpec, change specs through OpenSpec changes; the next export replaces this copy.`;
  const title = lines.findIndex(line => /^# /.test(line));
  const body = title < 0 ? [note, '', ...lines] : [...lines.slice(0, title + 1), '', note, ...lines.slice(title + 1)];
  return ['---', 'type: spec', `exportedFrom: ${from}`, '---', ...body].join(newline);
}

// Plans the writes and deletes for an export into `<docsRoot>/specs/`. Unchanged copies are
// left out, so a repeated export with no spec changes plans nothing.
export function planSpecExport(root: string, docsRoot: string): Record<string, string | null> {
  const target = `${path.posix.normalize(slash(docsRoot)).replace(/\/$/, '')}/specs`;
  const changes: Record<string, string | null> = {};
  const wanted = new Set<string>();
  for (const from of specFiles(root, source, name => name === 'spec.md')) {
    const to = `${target}/${from.slice(source.length + 1)}`;
    wanted.add(to);
    const text = exportedText(read(path.join(root, from)), from, to, target);
    const dest = path.join(root, to);
    if (fs.existsSync(dest)) {
      const current = read(dest);
      if (exportedFrom(current) === undefined) throw Error(`Conflict: ${to} was not written by an export; move or remove it, then export again. No files changed.`);
      if (current === text) continue;
    }
    changes[to] = text;
  }
  for (const file of specFiles(root, target, name => name.endsWith('.md'))) {
    if (!wanted.has(file) && exportedFrom(read(path.join(root, file))) !== undefined) changes[file] = null;
  }
  return changes;
}

export function hasExport(root: string, docsRoot: string): boolean {
  const target = `${path.posix.normalize(slash(docsRoot)).replace(/\/$/, '')}/specs`;
  return specFiles(root, target, name => name.endsWith('.md')).some(file => exportedFrom(read(path.join(root, file))) !== undefined);
}

export function hasSpecs(root: string): boolean {
  return specFiles(root, source, name => name === 'spec.md').length > 0;
}
