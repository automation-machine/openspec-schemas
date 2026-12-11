import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

// Windows checkouts with core.autocrlf give pages CRLF line endings.
const readPage = relative => fs.readFileSync(fileURLToPath(new URL(`../${relative}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');

// What the change flow page must show, as Decision 042 and the change-acceptance spec require.
function flowPageProblems(page) {
  const problems = [];
  const diagrams = [...page.matchAll(/```mermaid\n([\s\S]*?)```/g)].map(match => match[1]);
  if (diagrams.length !== 1) return [`expected one diagram, found ${diagrams.length}`];
  const [diagram] = diagrams;
  for (const phase of ['propose', 'apply', 'verify', 'archive'])
    if (!new RegExp(`subgraph \\w+\\["OpenSpec: ${phase}"\\]`).test(diagram)) problems.push(`OpenSpec phase ${phase} is not labeled`);
  for (const point of ['approve-proposal', 'accept-change']) {
    if (!diagram.includes(point)) problems.push(`judge step ${point} is missing`);
    if (!diagram.includes(`decisionPoints.${point}.policy`)) problems.push(`setting for ${point} is missing`);
  }
  for (const style of ['openspec', 'cliewen', 'judge'])
    if (!new RegExp(`classDef ${style} `).test(diagram)) problems.push(`style ${style} is missing`);
  if (!/\| Color \| Meaning \|/.test(page)) problems.push('legend is missing');
  if (!/host rejects the push/.test(page) || !/push lands/.test(page)) problems.push('CI outcomes with and without a host rule are missing');
  if (!/ruleset on `main` that requires the `decision-check` status check/.test(page)) problems.push('ruleset steps are missing');
  return problems;
}

function mermaidCheck(t, page) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cliewen-change-flow-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, '.cliewen-openspec'), {recursive: true});
  fs.mkdirSync(path.join(root, 'docs'), {recursive: true});
  fs.writeFileSync(path.join(root, '.cliewen-openspec/config.yaml'), 'documentationChecks:\n  mermaid: enforce\n  links: off\n  metadata: off\n');
  fs.writeFileSync(path.join(root, 'docs/change-flow.md'), page);
  const result = spawnSync(process.execPath, [cli, 'docs', 'check', '--json'], {cwd: root, encoding: 'utf8', timeout: 60000});
  return JSON.parse(result.stdout);
}

test('the change flow page marks OpenSpec phases, judge steps and CI outcomes [ACPT-016] [Test-type: Integration] [Case: flow-page] [Coverage: positive]', t => {
  const page = readPage('docs/guide/change-flow.md');
  assert.deepEqual(flowPageProblems(page), []);
  const report = mermaidCheck(t, page);
  assert.equal(report.categories.mermaid.status, 'passed', JSON.stringify(report.findings));
  assert.equal(report.categories.mermaid.checked, 1);
});

test('a flow page without a judge setting or an OpenSpec label is reported [ACPT-016] [Test-type: Integration] [Case: flow-page-incomplete] [Coverage: negative]', () => {
  const page = readPage('docs/guide/change-flow.md')
    .replace('decisionPoints.accept-change.policy', 'policy')
    .replace('["OpenSpec: verify"]', '["Verify"]');
  assert.deepEqual(flowPageProblems(page), ['OpenSpec phase verify is not labeled', 'setting for accept-change is missing']);
});
