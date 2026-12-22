#!/bin/bash
# Builds the fixture: an existing project with code and no specs (brownfield), a bare origin, and
# Automa adopted on top of it. Adoption is itself recorded as a direct run.
# Usage: build-fixture.sh TARGET_DIR   (needs node, git, openspec 2.4.1 on PATH and this repository built)
#
# Copied from add-the-trace-record-command for the oracle run of this change: tools/trace.mjs sends
# `record`, `direct` and `baseline` to the product and every other command to the prototype, so the
# product writes the records of all work and the prototype's check reads them. The prototype is a copy
# that takes the digest of a change folder from the product, whose encoding changed after a review.
set -e
P="$(cd "$(dirname "$0")" && pwd)"; REPO="$(git -C "$P" rev-parse --show-toplevel)"; F="$1"
rm -rf "$F"; mkdir -p "$F" && cd "$F" && F="$(pwd)"
git init -q --bare -b main origin.git
git init -q -b main pricing && cd pricing
git config user.name "Trial Owner"; git config user.email trial@example.invalid; git config core.autocrlf false
git remote add origin "$F/origin.git"
mkdir -p src test
printf 'export const net = gross => Math.round(gross * 80) / 100;\n' > src/price.mjs
cat > test/price.test.mjs <<'EOF'
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {net} from '../src/price.mjs';
test('net removes 20 percent', () => assert.equal(net(100), 80));
EOF
printf '{\n  "private": true,\n  "name": "pricing",\n  "version": "0.1.0",\n  "type": "module",\n  "scripts": {"test": "node --test"}\n}\n' > package.json
printf '# Pricing\n\nComputes net prices form gross prices.\n' > README.md
git add -A; git commit -qm "Pricing as it was before Automa"; git push -q origin main
# Adoption: the change engine, Automa, the trace tool and the lifecycle actions that attach it.
openspec init --tools none --no-animation >/dev/null 2>&1
node "$REPO/dist/cli.js" init --default >/dev/null
PROTO="$REPO/openspec/changes/archive/2026-12-21-design-the-trace-and-flow-check/prototype/trace.mjs"
sed "s#^const folderDigest = .*#const product = await import((await import('node:url')).pathToFileURL('$REPO/dist/trace.js').href); const folderDigest = (rev, folder) => product.folderDigest(process.cwd(), rev, folder);#" "$PROTO" > "$F/prototype.mjs"
grep -q "product.folderDigest" "$F/prototype.mjs"
# Node reads this path from a file, where Git Bash does not translate it, so it is written as Windows needs it.
PROTO="$(cygpath -m "$F/prototype.mjs" 2>/dev/null || echo "$F/prototype.mjs")"
mkdir -p tools .claude
cat > tools/trace.mjs <<EOF3
#!/usr/bin/env node
// Dispatcher for the oracle run: the product writes the records, the prototype does the rest.
import {spawnSync} from 'node:child_process';
const [command, ...rest] = process.argv.slice(2);
const args = ['record', 'direct', 'baseline'].includes(command) ? ['$REPO/dist/cli.js', 'trace', command, ...rest] : ['$PROTO', command, ...rest];
process.exit(spawnSync(process.execPath, args, {stdio: 'inherit'}).status ?? 1);
EOF3
 cp -r "$REPO/.claude/skills" .claude/skills
printf '#!/bin/sh\nexec node "%s/dist/cli.js" "$@"\n' "$REPO" > tools/automa; chmod +x tools/automa
{ printf '\nlifecycle:\n  actions:\n'
  for h in create.completed apply.before apply.completed archive.before archive.completed; do
    printf '    trace-%s:\n      title: Record this step in the Automa trace\n      description: Automa notes what the repository shows at this step.\n      instructions: Run `node tools/trace.mjs record --change <name of this change> --step change.%s` from the project root. If the command prints REFUSED, do what it says and stop. Otherwise continue.\n' "${h/./-}" "$h"
  done
  printf '  triggers:\n'
  for h in create.completed apply.before apply.completed archive.before archive.completed; do printf '    - {on: change.%s, action: trace-%s, mode: auto}\n' "$h" "${h/./-}"; done
} >> openspec/config.yaml
# The carrier of the direct route: a block that Automa manages in the project's own agent files.
cat > AGENTS.md <<'EOF2'
# Pricing

<!-- automa:start -->
## Automa

This project records why each change was made.

- Work that needs a plan goes through the project's OpenSpec workflow.
- A small change without an OpenSpec change, such as a typo, a link or a one-line fix: make the change, then run `node tools/trace.mjs direct --why "<why the change is made>"`, and commit the file it writes together with the change.
<!-- automa:end -->
EOF2
printf '@AGENTS.md\n' > CLAUDE.md
node tools/trace.mjs baseline >/dev/null
node tools/trace.mjs direct --why "Adopt Automa in the existing project: install the change engine, Automa and the trace." >/dev/null
git add -A >/dev/null 2>&1; git commit -qm "Adopt Automa"; git push -q origin main
openspec lifecycle actions --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log('hooks attached:',JSON.parse(s).hooks.length))"
node tools/trace.mjs compliance || true
