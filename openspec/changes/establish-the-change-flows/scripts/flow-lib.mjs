// Throwaway helpers for the flow pages under docs/flows/. Not product code.
// A page holds one or more definitions, each in a block marked `yaml flow`, in XState's machine format.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

// XState and yaml live outside the repository; FLOW_TOOLS names a folder with both installed.
const tools = () => {
  if (!process.env.FLOW_TOOLS) throw Error('Set FLOW_TOOLS to a folder with xstate and yaml installed');
  return createRequire(path.join(process.env.FLOW_TOOLS, 'package.json'));
};
export const xstate = () => tools()('xstate');
const yaml = () => tools()('yaml');

export function readPage(file) {
  const text = fs.readFileSync(file, 'utf8');
  const definitions = [...text.matchAll(/```yaml flow\r?\n([\s\S]*?)```/g)].map(block => yaml().parse(block[1]));
  return {file, text, definitions};
}

export function readAll(dir) {
  const flows = new Map();
  for (const name of fs.readdirSync(dir).filter(n => n.endsWith('.md')).sort())
    for (const definition of readPage(path.join(dir, name)).definitions) {
      if (flows.has(definition.id)) throw Error(`Two flows are called ${definition.id}`);
      flows.set(definition.id, {...definition, page: name});
    }
  return flows;
}

export function transitions(definition) {
  const out = [];
  for (const [from, state] of Object.entries(definition.states))
    for (const [event, target] of Object.entries(state.on ?? {}))
      for (const t of [].concat(target)) out.push({from, event, to: typeof t === 'string' ? t : t.target, guard: typeof t === 'string' ? undefined : t.guard});
  return out;
}

export const performer = (definition, state) => state.meta?.kind === 'judge' ? 'judge' : state.meta?.by ?? definition.meta?.by ?? 'automa';

// A state that names a subflow is replaced by that flow's states. The subflow's final states become
// exits: the parent's transition on the event with the final state's name (upper case) is followed.
// A step may name one subflow for today and another for the target (`subflowTarget`); `variant` picks.
const subflowOf = (state, variant) => (variant === 'target' && state.meta?.subflowTarget) || state.meta?.subflow;
const exitName = name => name.replace(/[A-Z]/g, c => '_' + c).toUpperCase();

export function flatten(flows, id, variant = 'today') {
  const top = flows.get(id);
  if (!top) throw Error(`No flow is called ${id}`);
  const states = {};
  const entry = name => { const s = top.states[name]; return s && subflowOf(s, variant) ? `${name}.${flatten(flows, subflowOf(s, variant), variant).initial}` : name; };
  for (const [name, state] of Object.entries(top.states)) {
    if (!subflowOf(state, variant)) { states[name] = {...state, on: mapTargets(state.on, entry)}; continue; }
    const sub = flatten(flows, subflowOf(state, variant), variant);
    // Exits of either variant are not events of the inner steps.
    const exits = new Set([state.meta.subflow, state.meta.subflowTarget].filter(Boolean).flatMap(f => Object.entries(flows.get(f).states).filter(([, s]) => s.type === 'final').map(([n]) => exitName(n))));
    for (const [inner, innerState] of Object.entries(sub.states)) {
      if (innerState.type === 'final') {
        const exit = [].concat(state.on?.[exitName(inner)] ?? [])[0];
        // An end that only the other variant can reach needs no way out here; it stays a dead end.
        if (!exit) { states[`${name}.${inner}`] = {type: 'final'}; continue; }
        states[`${name}.${inner}`] = {meta: {trace: 'none', next: 'EXIT'}, on: {EXIT: entry(typeof exit === 'string' ? exit : exit.target)}};
      } else states[`${name}.${inner}`] = {...innerState, on: {...mapTargets(innerState.on, t => `${name}.${t}`), ...mapTargets(Object.fromEntries(Object.entries(state.on ?? {}).filter(([event]) => !exits.has(event))), entry)}};
    }
  }
  return {...top, initial: entry(top.initial), states};
}

function mapTargets(on, map) {
  return Object.fromEntries(Object.entries(on ?? {}).map(([event, target]) => [event, Array.isArray(target) ? target.map(t => ({...t, target: map(t.target)})) : typeof target === 'string' ? map(target) : {...target, target: map(target.target)}]));
}

// Mermaid is generated from the definition and never edited by hand.
export function mermaid(definition) {
  const lines = ['stateDiagram-v2'];
  const groups = {openspec: [], automa: [], judge: [], actor: []};
  for (const [id, state] of Object.entries(definition.states)) {
    if (state.type === 'final') continue;
    const m = state.meta ?? {};
    const label = [m.label ?? id, m.subflow ? `subflow: ${m.subflow}${m.subflowTarget ? `, target: ${m.subflowTarget}` : ''}` : '', m.kind === 'judge' && m.decisionPoint ? `decision point: ${m.decisionPoint}` : '', m.record ? `record: ${m.record}` : '', m.optional ? 'optional' : ''].filter(Boolean).join('<br/>');
    lines.push(`  ${id} : ${label}`);
    (groups[performer(definition, state)] ??= []).push(id);
  }
  lines.push(`  [*] --> ${definition.initial}`);
  for (const t of transitions(definition)) lines.push(`  ${t.from} --> ${t.to} : ${t.event}${t.guard ? ` [${t.guard}]` : ''}`);
  for (const [id, state] of Object.entries(definition.states)) if (state.type === 'final') lines.push(`  ${id} --> [*]`);
  lines.push('  classDef openspec fill:#dbeafe,stroke:#1d4ed8,color:#0b1b3f', '  classDef automa fill:#dcfce7,stroke:#15803d,color:#052e16', '  classDef judge fill:#fef3c7,stroke:#92400e,color:#3b1d00', '  classDef actor fill:#f3f4f6,stroke:#4b5563,color:#111827');
  for (const [cls, ids] of Object.entries(groups)) if (ids.length) lines.push(`  class ${ids.join(',')} ${cls}`);
  return lines.join('\n');
}
