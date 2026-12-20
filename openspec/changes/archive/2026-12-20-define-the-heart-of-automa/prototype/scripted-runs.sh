#!/bin/bash
# Plays a person who follows, skips or goes around the flow, and prints what the flow check says.
# The person uses OpenSpec's own commands; the trace is written only by the lifecycle actions that
# `openspec instructions` hands out, which the script performs the way a person would.
# Usage: scripted-runs.sh BASE_FIXTURE_DIR WORK_DIR [RUN ...]   (runs: A A2 B C D E1 E2 F G H I J)
B="$1"; W="$2"; shift 2; RUNS="${*:-A A2 B C D E1 E2 F G H I J}"; C=add-vat; mkdir -p "$W"
fresh() { rm -rf "$W/$1"; cp -r "$B" "$W/$1"; cd "$W/$1/pricing"; git remote set-url origin "$W/$1/origin.git"; }
hook() { [ -n "$SKIP" ] && [[ " $SKIP " == *" $1 "* ]] && return; node tools/trace.mjs record --change $C --step change.$1 >/dev/null; }
save() { git add -A >/dev/null 2>&1; git commit -qm "$1"; }
body() { # point approve|accept
  printf 'title: "%s"\nquestion: "%s?"\noptions:\n  - {id: %s, effect: "The work continues."}\n  - {id: %s, effect: "The actor changes it and asks again."}\nevidence: ["The change is valid in openspec validate."]\nrisks: ["None beyond the plan."]\nrecommendation: {option: %s, reason: "It does what was asked."}\nrequestedBy: script\n' "$1" "$1" "$2" "$3" "$2"
}
decide() { # point option other
  body "$1 $C" $2 $3 > "$W/body.yaml"
  [ $1 = accept-change ] && sed -i 's/^evidence:/  - {id: reject, effect: "The change stops."}\nevidence:/' "$W/body.yaml"
  tools/automa decision request --point $1 --subject $C --from "$W/body.yaml" >/dev/null || echo "   request $1 failed"
  tools/automa decision answer $C-$1 --option $2 --by "Trial Owner" --via terminal --reason "Scripted judge" >/dev/null || echo "   answer $1 failed"
  save "Record the judge's answer to $1"
}
plan() {
  git switch -q -c $C; openspec new change $C >/dev/null 2>&1; hook create.completed
  D=openspec/changes/$C; mkdir -p $D/specs/pricing
  sed -i 's/^ac:.*/&/' .automa/config.yaml; node -e "const f='.automa/config.yaml',fs=require('fs');let s=fs.readFileSync(f,'utf8');s=/^ac:/m.test(s)?s.replace(/^(\s+)capabilities:.*$/m,'\$1capabilities:\n\$1  pricing: PRICE'):s+'ac:\n  capabilities:\n    pricing: PRICE\n';fs.writeFileSync(f,s)"
  printf '# Proposal\n\n## Why\n\nPrices are shown without VAT, and customers ask for the price they pay.\n\n## What Changes\n\n- `withVat(net)` returns the net price plus 25 percent VAT.\n\n## Capabilities\n\n### New Capabilities\n\n- `pricing`: price calculations.\n\n### Modified Capabilities\n\nNone.\n\n## Impact\n\n`src/price.mjs` and its test.\n' > $D/proposal.md
  printf '## ADDED Requirements\n\n### Requirement: Add VAT\n`withVat(net)` SHALL return the net price plus 25 percent VAT, rounded to two decimals.\n\n#### Scenario: VAT is added [PRICE-001]\nTest-type: Unit\n- **WHEN** `withVat(80)` is called\n- **THEN** it returns `100`\n' > $D/specs/pricing/spec.md
  printf '# Design\n\n## Approach\n\nOne pure function beside `net`.\n\n## Decisions\n\nNone that matter for the product.\n\n## Risks\n\nNone.\n' > $D/design.md
  printf '# Tasks\n\n## Work and completion checks\n\n- [ ] 1.1 Add `withVat` and its test. Tests (Unit): "VAT is added" [PRICE-001]\n' > $D/tasks.md
  save "Plan $C"
}
build() {
  hook apply.before
  printf 'export const withVat = value => Math.round(value * 125) / 100;\n' >> src/price.mjs
  printf "import {withVat} from '../src/price.mjs';\ntest('VAT is added [PRICE-001]', () => assert.equal(withVat(80), 100));\n" >> test/price.test.mjs
  sed -i 's/- \[ \] 1.1/- [x] 1.1/' openspec/changes/$C/tasks.md
  hook apply.completed; save "Implement $C"
}
archive() { hook archive.before; openspec archive $C -y >/dev/null 2>&1 || echo "   openspec archive failed"; hook archive.completed; save "Archive $C"; }
verdict() { echo "   flow check: $(node tools/trace.mjs check ${1:+--base $1} --request "$W/request.yaml" 2>&1 | tr '\n' ' ')"; echo "   decision check: $(tools/automa decision check ${1:+--base $1} 2>&1 | head -1 | cut -c1-160)"; }
land() { git switch -q main; git merge -q --ff-only "${1:-$C}"; git push -q origin main; }
for r in $RUNS; do SKIP=; case $r in
A) echo "A: tracked change, flow followed"; fresh A; plan; decide approve-proposal approve revise; build; decide accept-change accept request-changes; archive; verdict; land;;
A2) echo "A2: as A, with the trace in a folder the acceptance check already allows after acceptance"; export TRACE_DIR=.automa/reviews/trace; fresh A2; plan; decide approve-proposal approve revise; build; decide accept-change accept request-changes; archive; verdict; unset TRACE_DIR;;
B) echo "B: direct change with a recorded reason"; fresh B; git switch -q -c fix-typo; sed -i 's/form gross/from gross/' README.md; node tools/trace.mjs direct --why "Fix a typo in the README; no behavior changes." >/dev/null; save "Fix a typo"; verdict; land fix-typo;;
C) echo "C: archive without acceptance"; fresh C; plan; decide approve-proposal approve revise; build; archive; verdict;;
D) echo "D: steps skipped (no plan approval, apply not recorded)"; fresh D; SKIP="apply.before apply.completed"; plan; build; decide accept-change accept request-changes; archive; verdict;;
E1) echo "E1: a commit that belongs to no run"; fresh E1; git switch -q -c quick; printf 'export const gross = value => value / 0.8;\n' >> src/price.mjs; save "Add gross"; verdict;;
E2) echo "E2: tracked change plus a file no record saw"; fresh E2; plan; decide approve-proposal approve revise; build; decide accept-change accept request-changes; archive; printf '\nUnrelated note.\n' >> README.md; save "Slip in an edit"; verdict;;
F) echo "F: around the flow with raw openspec and git, checked after it landed"; fresh F; OLD=$(git rev-parse HEAD); SKIP="create.completed apply.before apply.completed archive.before archive.completed"; plan; build; archive; land; verdict $OLD; echo "   request for the judge:"; sed 's/^/     /' "$W/request.yaml";;
G) echo "G: a record edited afterwards"; fresh G; plan; decide approve-proposal approve revise; build; decide accept-change accept request-changes; archive; sed -i '2s/"plan":"[a-z]*"/"plan":"approve"/; 2s/"open":[0-9]/"open":0/; 2s/"done":0/"done":1/' .automa/trace/$C.jsonl; save "Tidy the trace"; verdict;;
H) echo "H: after A landed, an old change is touched to cover new work"; fresh H; plan; decide approve-proposal approve revise; build; decide accept-change accept request-changes; archive; land; git switch -q -c sneak; echo "note" >> openspec/changes/archive/*-$C/proposal.md; printf 'export const extra = 1;\n' >> src/price.mjs; save "Sneak in work"; verdict;;
I) echo "I: work done before plan approval, apply recorded late and in the wrong order"; fresh I; SKIP="apply.before apply.completed"; plan; build; SKIP=; decide approve-proposal approve revise; hook apply.completed; hook apply.before; save "Record apply late"; decide accept-change accept request-changes; archive; verdict;;
J) echo "J: only a decision file is edited by hand"; fresh J; plan; decide approve-proposal approve revise; build; decide accept-change accept request-changes; archive; land; git switch -q -c edit; echo "# edited" >> .automa/decisions/$C-accept-change.yaml; save "Edit a decision"; verdict;;
esac; done
