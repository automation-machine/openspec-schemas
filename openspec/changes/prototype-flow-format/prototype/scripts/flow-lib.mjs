// Reads a flow page: the YAML block marked `yaml flow` is the definition, in XState's machine format.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {parse} from 'yaml';

export function readFlow(file) {
  const text = fs.readFileSync(file, 'utf8');
  const block = /```yaml flow\r?\n([\s\S]*?)```/.exec(text);
  if (!block) throw Error(`${file} has no yaml flow block`);
  return {file, text, definition: parse(block[1])};
}

// XState lives outside the repository for the prototype; XSTATE_DIR names the folder it is installed in.
export function xstate() {
  const dir = process.env.XSTATE_DIR;
  if (!dir) throw Error('Set XSTATE_DIR to a folder with xstate installed');
  return createRequire(path.join(dir, 'package.json'))('xstate');
}

export function transitions(definition) {
  const out = [];
  for (const [from, state] of Object.entries(definition.states))
    for (const [event, target] of Object.entries(state.on ?? {}))
      for (const t of [].concat(target)) out.push({from, event, to: typeof t === 'string' ? t : t.target, guard: typeof t === 'string' ? undefined : t.guard});
  return out;
}

const owner = (definition, state) => state.meta?.kind === 'judge' ? 'judge' : state.meta?.owner ?? definition.meta?.owner ?? 'automa';

// Mermaid is generated from the definition and never edited by hand.
export function mermaid(definition) {
  const lines = ['stateDiagram-v2'];
  const groups = {openspec: [], automa: [], judge: []};
  for (const [id, state] of Object.entries(definition.states)) {
    const m = state.meta ?? {};
    const note = m.kind === 'judge' ? `judge: ${m.decisionPoint} (${m.setting})` : m.phase ? `OpenSpec ${m.phase}${m.optional ? ' (optional)' : ''}` : m.setting ? `setting: ${m.setting}` : '';
    if (note) lines.push(`  ${id} : ${note}`);
    if (state.type !== 'final' || note) (groups[owner(definition, state)] ??= []).push(id);
  }
  lines.push(`  [*] --> ${definition.initial}`);
  for (const t of transitions(definition)) lines.push(`  ${t.from} --> ${t.to} : ${t.event}${t.guard ? ` if ${t.guard}` : ''}`);
  for (const [id, state] of Object.entries(definition.states)) if (state.type === 'final') lines.push(`  ${id} --> [*]`);
  lines.push('  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f', '  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16', '  classDef judge fill:#fde68a,stroke:#b45309,color:#3b1d00');
  for (const [cls, ids] of Object.entries(groups)) if (ids.length) lines.push(`  class ${ids.join(',')} ${cls}`);
  return lines.join('\n');
}
