// Cliewen's entry in OpenSpec's `operations.archive.guidance` list in
// openspec/config.yaml. OpenSpec's archive skill reads that list and nothing
// from the change's schema, so this is where the acceptance guard reaches it.
// An entry is Cliewen's when its text starts with the marker; everything else
// in the file belongs to the project and is never rewritten.
import {isDeepStrictEqual} from 'node:util';
import {parseDocument, isMap, isScalar, isSeq, type Document} from 'yaml';
import {instruction} from './schema-source.js';

const marker = 'Cliewen:';
const archiveGuidancePath = ['operations', 'archive', 'guidance'];
export const archiveEntry = (): string => instruction('base/instructions/archive-operations.md');

const owned = (item: unknown): boolean => isScalar(item) && typeof item.value === 'string' && item.value.startsWith(marker);
const empty = (node: unknown): boolean => node === undefined || node === null || (isScalar(node) && node.value === null);

// The guidance list when it exists. A different shape means the file would
// need a rewrite that could lose the project's content, so it is refused.
function guidanceList(doc: Document): ReturnType<typeof doc.getIn> {
  let at: unknown = doc.contents;
  for (const key of archiveGuidancePath) {
    if (empty(at)) return undefined;
    if (!isMap(at)) throw Error(`${archiveGuidancePath.slice(0, archiveGuidancePath.indexOf(key)).join('.') || 'The OpenSpec config'} in openspec/config.yaml must be a mapping`);
    at = at.get(key, true);
  }
  if (empty(at)) return undefined;
  if (!isSeq(at)) throw Error(`${archiveGuidancePath.join('.')} in openspec/config.yaml must be a list`);
  return at;
}

function parse(source: string): Document {
  const doc = parseDocument(source);
  if (doc.errors.length) throw Error(doc.errors[0].message);
  if (doc.contents !== null && !isMap(doc.contents)) throw Error('OpenSpec config must be a YAML mapping');
  guidanceList(doc);
  return doc;
}

// Everything except `operations`, to prove an edit touched nothing else.
const withoutOperations = (doc: Document): unknown => { const {operations: _operations, ...rest} = (doc.toJS() ?? {}) as Record<string, unknown>; return rest; };

// Creates the missing part of operations.archive.guidance. A key that exists
// with no value (`operations:`) counts as missing, and `setIn` cannot extend it.
function addList(doc: Document, entry: string): void {
  if (empty(doc.contents)) { doc.contents = doc.createNode({operations: {archive: {guidance: [entry]}}}); return; }
  let parent: unknown = doc.contents;
  for (let depth = 0; depth < archiveGuidancePath.length; depth++) {
    const key = archiveGuidancePath[depth];
    const child = isMap(parent) ? parent.get(key, true) : undefined;
    if (!isMap(parent)) throw Error('OpenSpec config must be a YAML mapping');
    if (empty(child) || depth === archiveGuidancePath.length - 1) {
      let value: unknown = [entry];
      for (let rest = archiveGuidancePath.length - 1; rest > depth; rest--) value = {[archiveGuidancePath[rest]]: value};
      parent.set(key, doc.createNode(value));
      return;
    }
    parent = child;
  }
}

// The config text with Cliewen's entry present and current, or null when the
// text already is. `doc` may carry other edits made by the caller.
export function withArchiveEntry(source: string, doc = parse(source)): string | null {
  const before = withoutOperations(parse(source));
  const entry = archiveEntry();
  const list = guidanceList(doc);
  if (list && isSeq(list)) {
    const index = list.items.findIndex(owned);
    if (index >= 0) { if ((list.items[index] as {value: string}).value === entry) return null; list.items[index] = doc.createNode(entry); }
    else list.add(doc.createNode(entry));
  } else addList(doc, entry);
  if (!isDeepStrictEqual(before, withoutOperations(doc))) throw Error('Adding the archive guidance would change other YAML values through shared anchors; resolve those aliases explicitly first.');
  return doc.toString();
}

// The config text without Cliewen's entries, or null when it has none.
// Lists, maps and the `operations` key that become empty are removed too.
export function withoutArchiveEntry(source: string, doc = parse(source)): string | null {
  const list = guidanceList(doc);
  if (!list || !isSeq(list) || !list.items.some(owned)) return null;
  list.items = list.items.filter(item => !owned(item));
  for (let depth = archiveGuidancePath.length; depth > 0; depth--) {
    const keys = archiveGuidancePath.slice(0, depth);
    const node = doc.getIn(keys, true);
    const emptied = isSeq(node) ? node.items.length === 0 : isMap(node) ? node.items.length === 0 : false;
    if (!emptied) break;
    doc.deleteIn(keys);
  }
  return doc.toString();
}
