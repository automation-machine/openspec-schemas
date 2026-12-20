// Writes the generated Mermaid diagram under each definition on every flow page, and loads each definition in XState.
// Usage: FLOW_TOOLS=DIR node render.mjs docs/flows
import fs from 'node:fs';
import path from 'node:path';
import {readPage, mermaid, xstate, transitions} from './flow-lib.mjs';

const dir = process.argv[2];
const {createMachine} = xstate();
let problems = 0;
for (const name of fs.readdirSync(dir).filter(n => n.endsWith('.md')).sort()) {
  const file = path.join(dir, name);
  let {text, definitions} = readPage(file);
  for (const definition of definitions) {
    const guards = Object.fromEntries(transitions(definition).filter(t => t.guard).map(t => [t.guard, () => true]));
    try { createMachine(structuredClone(definition), {guards}); } catch (error) { problems++; console.log(`${name}: ${definition.id} does not load: ${error.message}`); }
    for (const t of transitions(definition)) if (!definition.states[t.to]) { problems++; console.log(`${name}: ${definition.id}.${t.from} goes to ${t.to}, which does not exist`); }
    const steps = Object.values(definition.states).filter(s => s.type !== 'final').length;
    const finals = Object.entries(definition.states).filter(([, s]) => s.type === 'final').map(([id]) => id);
    console.log(`${name}: ${definition.id} loads; ${steps} steps; ends in ${finals.join(', ') || 'no final state'}`);
    const start = `<!-- flow-diagram:${definition.id}:start -->`, end = `<!-- flow-diagram:${definition.id}:end -->`;
    const block = `${start}\n\`\`\`mermaid\n${mermaid(definition)}\n\`\`\`\n\nBlue steps are OpenSpec's, green steps are Automa's, yellow steps are a judge's and gray steps are the actor's alone.\n${end}`;
    if (!text.includes(start)) { problems++; console.log(`${name}: no diagram markers for ${definition.id}`); continue; }
    text = text.slice(0, text.indexOf(start)) + block + text.slice(text.indexOf(end) + end.length);
  }
  if (definitions.length) fs.writeFileSync(file, text);
}
process.exitCode = problems ? 1 : 0;
