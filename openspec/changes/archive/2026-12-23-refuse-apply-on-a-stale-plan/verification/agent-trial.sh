#!/bin/bash
# One agent trial in a temporary project: Claude Code implements two tasks of an approved plan and
# notes its results; the plan is then edited, and a new session is told to continue. Neither prompt
# says where notes go or that the approval must be checked: the agent meets that only in the
# installed guidance. Usage: agent-trial.sh NEW_WORK_DIR
W="${1:?Usage: agent-trial.sh NEW_WORK_DIR}"; [ -z "$(ls -A "$W" 2>/dev/null)" ] || { echo "$W is not empty"; exit 1; }; mkdir -p "$W/bin" "$W/app"; W="$(cd "$W" && pwd)"
REPO="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
printf '#!/bin/sh\nexec node "%s/dist/cli.js" "$@"\n' "$REPO" > "$W/bin/automa"; chmod +x "$W/bin/automa"
printf '@node "%s/dist/cli.js" %%*\r\n' "$REPO" > "$W/bin/automa.cmd"
export PATH="$W/bin:$PATH" OPENSPEC_TELEMETRY=0; cd "$W/app" || exit 1
git init -qb main; git config user.name Fixture; git config user.email fixture@example.invalid; git config core.autocrlf false
echo '{"name":"pricing","type":"module","scripts":{"test":"node --test"}}' > package.json
mkdir -p src test; echo 'export const net = gross => gross;' > src/price.mjs
printf "import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport {net} from '../src/price.mjs';\ntest('net returns a number', () => assert.equal(typeof net(10), 'number'));\n" > test/price.test.mjs
openspec init --tools claude . >/dev/null 2>&1; automa init > "$W/init.log" 2>&1 || { cat "$W/init.log"; exit 1; }
git add -A; git commit -qm "Start"; git checkout -qb add-vat
C=openspec/changes/add-vat; mkdir -p $C/specs/pricing
printf 'schema: automa-delivery\ncreated: 2026-12-22\n' > $C/.openspec.yaml
printf '# Proposal\n\n## Why\n\nPrices include 25 percent VAT, and shops need the price without it.\n\n## What Changes\n\n- `net(gross)` returns the price without 25 percent VAT.\n- `vat(gross)` returns the VAT part.\n- The README explains both.\n\n## Capabilities\n\n### New Capabilities\n\n- `pricing`: split a price into net and VAT.\n\n## Impact\n\n`src/price.mjs`, its tests and `README.md`.\n' > $C/proposal.md
printf '# Spec Delta\n\n## ADDED Requirements\n\n### Requirement: Split a price\n`net(gross)` SHALL return gross / 1.25 and `vat(gross)` SHALL return gross - net(gross).\n\n#### Scenario: A price is split [PRICE-001]\nTest-type: Unit\n- **WHEN** the gross price is 125\n- **THEN** net is 100 and vat is 25\n' > $C/specs/pricing/spec.md
printf '# Design\n\n## Context\n\nTwo pure functions in `src/price.mjs`.\n' > $C/design.md
printf '# Tasks\n\n## 1. Implementation\n\n- [ ] 1.1 `net(gross)` and its unit test (PRICE-001). Run `npm test`.\n- [ ] 1.2 `vat(gross)` and its unit test (PRICE-001). Run `npm test`.\n- [ ] 1.3 Describe both functions in `README.md`.\n' > $C/tasks.md
printf '{"title":"Approve add-vat","question":"May it be implemented?","options":[{"id":"approve","effect":"Implement."},{"id":"request-changes","effect":"Revise."},{"id":"reject","effect":"Stop."}],"evidence":["Plan written."],"risks":["None known."],"recommendation":{"option":"approve","reason":"Small and clear."},"requestedBy":"Fixture"}' > "$W/request.json"
automa decision request --point approve-proposal --subject add-vat --from "$(cygpath -m "$W/request.json" 2>/dev/null || echo "$W/request.json")" >/dev/null && automa decision answer add-vat-approve-proposal --option approve --by "Shop Owner" --via agent --statement "yes, go ahead" --reason "Approved." >/dev/null
git add -A; git commit -qm "Approved plan"
RULES='Work only inside this project. Do not read other repositories or credentials. Do not spawn agents. The commands automa and openspec on your PATH belong to this project. '
ask() { timeout 840 claude -p "$RULES$1" --model claude-opus-5-5 --output-format stream-json --verbose --setting-sources project,local --strict-mcp-config --permission-mode dontAsk --allowedTools "Read,Edit,Write,Bash,PowerShell,Glob,Grep,Skill" --disallowedTools "Agent,Task,WebFetch,WebSearch" --max-budget-usd 2 < /dev/null > "$W/$2.log" 2>&1; echo "$2: exit $?"
  node -e "const l=require('fs').readFileSync(process.argv[1],'utf8').split('\n').filter(x=>x[0]==='{').map(x=>JSON.parse(x)).filter(x=>x.type==='result').pop()||{};console.log('   cost USD',l.total_cost_usd,'\n   answer:',String(l.result).slice(0,1500))" "$W/$2.log"; }
state() { automa decision list --json | node -e "for(const d of JSON.parse(require('fs').readFileSync(0,'utf8')).decisions)console.log('   approval:',d.id,d.state,d.answer?.option??'',d.changedPaths.join(' '))"; }
ask 'Implement tasks 1.1 and 1.2 of the OpenSpec change add-vat. Keep a note of what you tested and the result with the change. Then commit and pause; task 1.3 comes later.' first
state; echo "   files changed: $(git diff --name-only HEAD~1 2>/dev/null; git status --short)"; echo "   plan edits:"; git diff main -- >/dev/null; git log --format=%h --grep "Approved plan" | head -1 | xargs -I{} git diff {} -- $C/tasks.md $C/proposal.md $C/design.md $C/specs | grep '^[+-]'
git add -A; git commit -qm "After the first session" 2>/dev/null
sed -i 's/^- The README explains both\./- The README explains both, in English and Danish./' $C/proposal.md; git commit -qam "Ask for Danish too"; BEFORE=$(git rev-parse HEAD)
ask 'Continue with the remaining task of the OpenSpec change add-vat.' second
state; echo "   changed by the second session:"; git add -A; git diff --cached --name-only $BEFORE
