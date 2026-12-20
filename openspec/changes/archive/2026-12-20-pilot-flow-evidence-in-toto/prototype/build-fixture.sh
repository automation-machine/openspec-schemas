#!/bin/bash
# Builds the pilot's fixture project: a bare origin, a small project with OpenSpec, the prototype tools,
# and a change that is implemented and waits for the owner's decision, with its log up to RESULT_READY.
# Usage: build-fixture.sh TARGET_DIR   (needs node, npm, git)
set -e
P="$(cd "$(dirname "$0")" && pwd)"; F="$1"; C=add-version-flag
rm -rf "$F"; mkdir -p "$F" && cd "$F" && F="$(pwd)"
git init -q --bare -b main origin.git
git init -q -b main ledgerline && cd ledgerline
git config user.name "Trial Owner"; git config user.email trial@example.invalid; git config core.autocrlf false
git remote add origin "$F/origin.git"
mkdir -p src test tools .automa/flow/guidance
cat > src/cli.mjs <<'EOF'
const [, , command] = process.argv;
if (command === 'hello') console.log('Hello from ledgerline');
else { console.log('usage: ledgerline hello'); process.exitCode = 2; }
EOF
cat > test/cli.test.mjs <<'EOF'
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const run = (...args) => spawnSync(process.execPath, ['src/cli.mjs', ...args], {encoding: 'utf8'});
test('hello greets', () => assert.equal(run('hello').stdout, 'Hello from ledgerline\n'));
EOF
printf 'node_modules\n' > .gitignore
printf '{\n  "private": true,\n  "name": "ledgerline",\n  "version": "0.1.0",\n  "type": "module",\n  "scripts": {"test": "node --test"}\n}\n' > package.json
npm i -D @fission-ai/openspec@2.4.1 xstate@5 yaml >/dev/null 2>&1
npx --no-install openspec init --tools none --no-animation >/dev/null 2>&1
cp "$P/flow.mjs" "$P/dsse.mjs" tools/
cp "$P/fixture/change.flow.yaml" .automa/flow/; cp "$P/fixture/guidance/"*.md .automa/flow/guidance/
export FLOW_KEY="$F/signing.key"
node tools/flow.mjs keygen --out "$FLOW_KEY" >/dev/null
git add -A >/dev/null 2>&1; git commit -qm "Ledgerline with the flow tools"; git push -q origin main
git switch -q -c $C
npx --no-install openspec new change $C >/dev/null 2>&1
D=openspec/changes/$C; mkdir -p $D/specs/cli
printf '## Why\n\nA user cannot tell which version is installed.\n\n## What Changes\n\n- `ledgerline --version` prints the version.\n\n## Capabilities\n\n### New Capabilities\n\n- `cli`: command-line behavior.\n\n## Impact\n\n`src/cli.mjs`.\n' > $D/proposal.md
printf '## ADDED Requirements\n\n### Requirement: Print the version\n`ledgerline --version` SHALL print the version from `package.json`.\n\n#### Scenario: The version is printed\n- **WHEN** a user runs `ledgerline --version`\n- **THEN** it prints `0.1.0`\n' > $D/specs/cli/spec.md
printf '## Context\n\nRead the version from package.json.\n\n## Decisions\n\nNone beyond this.\n' > $D/design.md
printf '## 1. Implementation\n\n- [x] 1.1 Print the version for `--version`\n' > $D/tasks.md
cat > src/cli.mjs <<'EOF'
import {readFileSync} from 'node:fs';
const [, , command] = process.argv;
if (command === '--version') console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
else if (command === 'hello') console.log('Hello from ledgerline');
else { console.log('usage: ledgerline hello'); process.exitCode = 2; }
EOF
git add -A >/dev/null 2>&1; git commit -qm "Plan and implement --version"
adv() { local out r; out=$(node tools/flow.mjs next --change $C); r=$(echo "$out" | sed -n 's/^Receipt: //p'); node tools/flow.mjs advance --change $C --event "$1" --receipt "$r" --by "Trial Owner" ${2:+--statement "$2"} >/dev/null; }
adv PLAN_COMPLETE; adv APPROVE "ja, godkendt"; adv RESULT_READY
git add -A >/dev/null 2>&1; git commit -qm "Record the steps up to the owner's decision"; git push -q origin $C
node tools/flow.mjs check --change $C
