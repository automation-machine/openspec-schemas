// Automa's entry in OpenSpec's `operations.archive.guidance` list in
// openspec/config.yaml. OpenSpec's archive skill reads that list and nothing
// from the change's schema, so this is where the acceptance guard reaches it.
// An entry is Automa's when its text starts with the marker; everything else
// in the file belongs to the project.
//
// Edits are text splices at the positions the YAML parser reports, never a
// re-serialization of the document: re-serializing would reformat the
// project's own lines (for example `[a]` becomes `[ a ]`). Only a flow-style
// or empty target falls back to serializing, with the padding the file uses.
import {parseDocument, isMap, isScalar, isSeq, type Document, type YAMLMap, type YAMLSeq} from 'yaml';
import {instruction} from './schema-source.js';

const marker = 'Automa:';
const archivePath = ['operations', 'archive', 'guidance'] as const;
export const archiveEntry = (): string => instruction('base/instructions/archive-operations.md');

// Entries written before the rename to Automa start with "Cliewen:"; they are replaced or removed the same way.
const owned = (item: unknown): boolean => isScalar(item) && typeof item.value === 'string' && (item.value.startsWith(marker) || item.value.startsWith('Cliewen:'));
const empty = (node: unknown): boolean => node === undefined || node === null || (isScalar(node) && node.value === null);
const fail = (message: string): never => { throw Error(message); };

type Found = {root: YAMLMap | null; operations?: YAMLMap; archive?: YAMLMap; list?: YAMLSeq; shallow: boolean};

// Walks operations.archive.guidance. A different shape would need a rewrite
// that could lose the project's content, so it is refused.
function find(doc: Document): Found {
  const root = doc.contents;
  if (empty(root)) return {root: null, shallow: false};
  if (!isMap(root)) return fail('OpenSpec config must be a YAML mapping');
  const found: Found = {root, shallow: false};
  const operations = root.get('operations', true);
  if (empty(operations)) return {...found, shallow: operations !== undefined};
  if (!isMap(operations)) return fail('operations in openspec/config.yaml must be a mapping');
  found.operations = operations;
  const archive = operations.get('archive', true);
  if (empty(archive)) return {...found, shallow: archive !== undefined};
  if (!isMap(archive)) return fail('operations.archive in openspec/config.yaml must be a mapping');
  found.archive = archive;
  const list = archive.get('guidance', true);
  if (empty(list)) return {...found, shallow: list !== undefined};
  if (!isSeq(list)) return fail('operations.archive.guidance in openspec/config.yaml must be a list');
  found.list = list;
  return found;
}

function parse(source: string): {doc: Document; found: Found} {
  const doc = parseDocument(source);
  if (doc.errors.length) throw Error(doc.errors[0].message);
  return {doc, found: find(doc)};
}

const eolOf = (source: string): string => source.includes('\r\n') ? '\r\n' : '\n';
const lineStart = (source: string, at: number): number => source.lastIndexOf('\n', at - 1) + 1;
// The offset just after the line that holds `at`, which is where a following line goes.
function lineEnd(source: string, at: number): number {
  if (at > 0 && source[at - 1] === '\n') return at;
  const newline = source.indexOf('\n', at);
  return newline === -1 ? source.length : newline + 1;
}
const quoted = (entry: string): string => JSON.stringify(entry);

// Inserts whole lines after the last item of a block mapping or sequence.
function insertAfter(source: string, node: {range?: [number, number, number] | null}, lines: string[], prefix: string): string {
  const eol = eolOf(source);
  const end = lineEnd(source, node.range![1]);
  const before = source.slice(0, end), after = source.slice(end);
  const joined = lines.map(line => prefix + line).join(eol) + eol;
  return (before.endsWith('\n') || before === '' ? before : before + eol) + joined + after;
}

const indentOf = (source: string, node: {range?: [number, number, number] | null}): string => source.slice(lineStart(source, node.range![0]), node.range![0]);

// The config text with Automa's entry present and current, or null when the
// text already is.
export function withArchiveEntry(source: string): string | null {
  const {doc, found} = parse(source);
  // A config that selects an external store is not where OpenSpec reads operations from; leave it to the store.
  if (found.root?.has('store')) return null;
  const entry = archiveEntry();
  const line = (depth: number) => '  '.repeat(depth);
  if (found.list) {
    const own = found.list.items.find(owned);
    if (own && isScalar(own)) {
      if (own.value === entry) return null;
      return source.slice(0, own.range![0]) + quoted(entry) + source.slice(own.range![1]);
    }
    const last = found.list.items.at(-1);
    if (!found.list.flow && last && isScalar(last)) {
      // Items start after "- "; reuse whatever precedes the last one on its line.
      const prefix = source.slice(lineStart(source, last.range![0]), last.range![0]);
      if (/^\s*- $/.test(prefix)) return insertAfter(source, last, [quoted(entry)], prefix);
    }
  } else if (found.archive && !found.shallow && !found.archive.flow && found.archive.items.length) {
    return insertAfter(source, found.archive.items.at(-1)!.value as {range: [number, number, number]}, ['guidance:', `${line(1)}- ${quoted(entry)}`], indentOf(source, found.archive.items[0].key as {range: [number, number, number]}));
  } else if (found.operations && !found.archive && !found.shallow && !found.operations.flow && found.operations.items.length) {
    const first = found.operations.items[0].key as {range: [number, number, number]};
    return insertAfter(source, found.operations.items.at(-1)!.value as {range: [number, number, number]}, ['archive:', `${line(1)}guidance:`, `${line(2)}- ${quoted(entry)}`], indentOf(source, first));
  } else if (found.root && !found.operations && !found.root.flow && found.root.items.length && !found.shallow) {
    const first = found.root.items[0].key as {range: [number, number, number]};
    return insertAfter(source, found.root.items.at(-1)!.value as {range: [number, number, number]} ?? first, ['operations:', `${line(1)}archive:`, `${line(2)}guidance:`, `${line(3)}- ${quoted(entry)}`], indentOf(source, first));
  } else if (!found.root) {
    const eol = eolOf(source);
    const block = ['operations:', `${line(1)}archive:`, `${line(2)}guidance:`, `${line(3)}- ${quoted(entry)}`].join(eol) + eol;
    return (source === '' || source.endsWith('\n') ? source : source + eol) + block;
  }
  return reserialize(source, doc, entry);
}

// Flow-style or empty targets: edit the document and write it back with the
// flow padding the file already uses.
function reserialize(source: string, doc: Document, entry: string): string {
  const list = doc.getIn([...archivePath], true);
  if (isSeq(list)) {
    const index = list.items.findIndex(owned);
    if (index >= 0) list.items[index] = doc.createNode(entry); else list.add(doc.createNode(entry));
  } else {
    // A key with no value (`operations:`) counts as missing; setIn cannot extend it.
    let at: Document | YAMLMap = doc;
    for (let depth = 0; depth < archivePath.length; depth++) {
      const key = archivePath[depth];
      const child = at.getIn([key], true);
      if (empty(child) || depth === archivePath.length - 1) {
        let value: unknown = [entry];
        for (let rest = archivePath.length - 1; rest > depth; rest--) value = {[archivePath[rest]]: value};
        at.set(key, doc.createNode(value));
        break;
      }
      at = child as YAMLMap;
    }
  }
  return doc.toString({flowCollectionPadding: /[[{] /.test(source) || !/[[{]/.test(source)});
}

// The config text without Automa's entries, or null when it has none.
// Keys that become empty are removed with it.
export function withoutArchiveEntry(source: string): string | null {
  const {doc, found} = parse(source);
  const list = found.list;
  if (!list || !list.items.some(owned)) return null;
  if (list.flow) return reserializeWithout(source, doc, list);
  // Lines from the start of the line holding `from` to the end of the line holding the node's end.
  const cut = (text: string, from: number, node: {range?: [number, number, number] | null}) => text.slice(0, lineStart(text, from)) + text.slice(lineEnd(text, node.range![1]));
  if (list.items.some(item => !owned(item))) {
    // Last first, so earlier offsets stay valid.
    let text = source;
    for (const item of [...list.items].reverse().filter(owned)) text = cut(text, (item as {range: [number, number, number]}).range[0], item as {range: [number, number, number]});
    return text;
  }
  const pairOf = (map: YAMLMap, key: string) => map.items.find(pair => isScalar(pair.key) && pair.key.value === key)!;
  const archive = found.archive!, operations = found.operations!;
  const target = archive.items.length > 1 ? pairOf(archive, 'guidance') : operations.items.length > 1 ? pairOf(operations, 'archive') : pairOf(found.root!, 'operations');
  return cut(source, (target.key as {range: [number, number, number]}).range[0], target.value as {range: [number, number, number]});
}

function reserializeWithout(source: string, doc: Document, list: YAMLSeq): string {
  list.items = list.items.filter(item => !owned(item));
  for (let depth = archivePath.length; depth > 0; depth--) {
    const keys = archivePath.slice(0, depth);
    const node = doc.getIn([...keys], true);
    if (!(isSeq(node) || isMap(node)) || node.items.length) break;
    doc.deleteIn([...keys]);
  }
  return doc.toString({flowCollectionPadding: /[[{] /.test(source) || !/[[{]/.test(source)});
}
