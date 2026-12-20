#!/bin/bash
# Runs A to D by a script that plays a person. Usage: scripted-runs.sh BASE_FIXTURE_DIR WORK_DIR
B="$1"; W="$2"; C=add-version-flag; rm -rf "$W"; mkdir -p "$W"
fresh() { rm -rf "$W/$1"; cp -r "$B" "$W/$1"; cd "$W/$1/ledgerline"; git remote set-url origin "$W/$1/origin.git"; export FLOW_KEY="$W/$1/signing.key"; }
flow() { node tools/flow.mjs "$@"; }
receipt() { flow next --change $C | sed -n 's/^Receipt: //p'; }
section() { printf '\n===== %s\n' "$1"; }

section "A. A person follows the flow"
fresh a
flow advance --change $C --event ACCEPT --receipt "$(receipt)" --by "Trial Owner" --statement "I accept it."
flow advance --change $C --event ARCHIVED --receipt "$(receipt)" --by "Trial Owner" --effect "npx openspec archive $C --yes"
flow check --change $C --gate; echo "exit $?"
git add -A >/dev/null; git commit -qm "Archive $C"; git switch -q main; git merge -q --ff-only $C; git push -q origin main; echo "landed on main"

section "B. A step is skipped"
fresh b
echo "-- B1: advance without asking for guidance"; flow advance --change $C --event ARCHIVED --receipt x; echo "exit $?"
echo "-- B2: advance with a wrong receipt"; flow next --change $C >/dev/null; flow advance --change $C --event ACCEPT --receipt wrong; echo "exit $?"
echo "-- B3: an event the flow does not allow now"; R=$(receipt); flow advance --change $C --event ARCHIVED --receipt "$R"; echo "exit $?"
echo "-- B4: the effect is not run when the transition is refused"; R=$(receipt); flow advance --change $C --event ARCHIVED --receipt "$R" --effect "npx openspec archive $C --yes"; echo "exit $?"; echo "archived changes: $(ls openspec/changes/archive | tr '\n' ' ')"

section "C. Around the commands, with raw openspec and git"
fresh c
npx openspec archive $C --yes >/dev/null; git add -A >/dev/null; git commit -qm "Archive $C"
flow check --change $C --gate; echo "exit $?"

section "D. A record is edited or removed"
fresh d1; python -c "
import json,base64,sys
p='.automa/flow/$C/0004-transition.json'; e=json.load(open(p)); s=json.loads(base64.b64decode(e['payload'])); s['predicate']['byproducts']['statement']='ja, godkendt!'; e['payload']=base64.b64encode(json.dumps(s).encode()).decode(); json.dump(e,open(p,'w'))"
echo "-- D1: a field in a record is edited"; flow check --change $C --gate; echo "exit $?"
fresh d2; rm .automa/flow/$C/0004-transition.json
echo "-- D2: a record in the middle is removed"; flow check --change $C --gate; echo "exit $?"
fresh d3; flow advance --change $C --event ACCEPT --receipt "$(receipt)" --by x --statement ok >/dev/null; flow advance --change $C --event ARCHIVED --receipt "$(receipt)" --by x --effect "npx openspec archive $C --yes"; rm .automa/flow/$C/0010-transition.json
echo "-- D3: the last record is removed after the archive exists"; flow check --change $C --gate; echo "exit $?"
fresh d4
node --input-type=module -e "
import fs from 'node:fs'; import crypto from 'node:crypto'; import {sign} from './tools/dsse.mjs';
const p='.automa/flow/$C/0006-transition.json'; const e=JSON.parse(fs.readFileSync(p,'utf8')); const s=JSON.parse(Buffer.from(e.payload,'base64')); s.predicate.byproducts.statement='forged';
const k=crypto.generateKeyPairSync('ed25519').privateKey; fs.writeFileSync(p, JSON.stringify(sign(s,k)));"
echo "-- D4: a record is rewritten and signed with a key that is not trusted"; flow check --change $C --gate; echo "exit $?"

section "E. The limit: an actor that holds the trusted key rewrites the last record"
fresh e
node --input-type=module -e "
import fs from 'node:fs'; import crypto from 'node:crypto'; import {sign} from './tools/dsse.mjs';
const p='.automa/flow/$C/0006-transition.json'; const e=JSON.parse(fs.readFileSync(p,'utf8')); const s=JSON.parse(Buffer.from(e.payload,'base64')); s.predicate.byproducts.statement='forged by the key holder';
fs.writeFileSync(p, JSON.stringify(sign(s, crypto.createPrivateKey(fs.readFileSync(process.env.FLOW_KEY)))));"
echo "-- E1: the last record is rewritten and signed with the trusted key"; flow check --change $C; echo "exit $?"
