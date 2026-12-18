// Writes the generated diagram onto each flow page and validates it with Automa's Mermaid check.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {readFlow, mermaid} from './flow-lib.mjs';

const [root, ...pages] = process.argv.slice(2);
const {checkDiagrams} = await import(pathToFileURL(path.join(root, 'dist/mermaid-check.js')).href);
let failed = 0;
for (const page of pages) {
  const {text, definition} = readFlow(page);
  const diagram = mermaid(definition);
  const block = '<!-- flow-diagram:start -->\n```mermaid\n' + diagram + '\n```\n<!-- flow-diagram:end -->';
  const next = text.replace(/<!-- flow-diagram:start -->[\s\S]*?<!-- flow-diagram:end -->/, block);
  fs.writeFileSync(page, next);
  const result = await checkDiagrams([{path: page, line: 1, text: diagram}]);
  console.log(`${path.basename(page)}: mermaid ${result.version} ${result.outcomes.join(',')}`);
  if (result.outcomes.some(o => o !== 'passed')) failed++;
}
process.exitCode = failed ? 1 : 0;
