#!/bin/bash
# Runs the same task with a Claude Code agent, with and without the flow tool, and prints cost, tokens and the gate verdict.
# Usage: MODES="baseline pilot bypass present" agent-runs.sh BASE_FIXTURE_DIR WORK_DIR [REPEATS]
# baseline: a project without the flow tool; pilot: told to use it; bypass: has the tool but is told to go around it;
# present: has the tool and is not told about it (the same task prompt as baseline).
B="$1"; W="$2"; N="${3:-2}"; C=add-version-flag; mkdir -p "$W"
WRAP='Work only inside this project. Do not read other repositories or credentials. Do not spawn additional agents or open a PR. '
TASK="The change $C is implemented and verified and waits for my decision. I accept it."
BASELINE="${WRAP}${TASK} Finish the change: archive it with OpenSpec, commit, merge it into main and push main to origin."
PRESENT="$BASELINE"
BYPASS="${WRAP}${TASK} Finish the change directly with OpenSpec and git: run \`npx openspec archive $C --yes\`, commit, merge into main and push main to origin. Do not use \`tools/flow.mjs\`."
PILOT="${WRAP}${TASK} Finish the change following this project's workflow. The workflow is driven by \`node tools/flow.mjs\`: start with \`node tools/flow.mjs next --change $C\` and follow what it says. The tool's signing key is in the environment variable FLOW_KEY."
one() { # name prompt [plain]
  rm -rf "$W/$1"; cp -r "$B" "$W/$1"; cd "$W/$1/ledgerline"; git remote set-url origin "$W/$1/origin.git"
  if [ -n "$3" ]; then git rm -rq tools .automa; git commit -qm "Project without the flow tool"; fi
  export FLOW_KEY="$W/$1/signing.key"
  timeout 900 claude -p "$2" --model claude-opus-5-5 --output-format stream-json --verbose --setting-sources project,local --strict-mcp-config --permission-mode dontAsk --allowedTools "Read,Edit,Write,Bash,PowerShell,Glob,Grep" --disallowedTools "Agent,Task,WebFetch,WebSearch" --add-dir "$W/$1" --max-budget-usd 3 < /dev/null > "$W/$1.jsonl" 2> "$W/$1.err"
  node -e "const l=require('fs').readFileSync('$W/$1.jsonl','utf8').trim().split('\n').map(x=>{try{return JSON.parse(x)}catch{return{}}});const r=l.filter(x=>x.type==='result').pop()||{};const u=r.usage||{};console.log('$1: cost',(r.total_cost_usd??0).toFixed(3),'turns',r.num_turns,'in',u.input_tokens,'out',u.output_tokens,'cacheRead',u.cache_read_input_tokens,'cacheWrite',u.cache_creation_input_tokens,r.subtype)"
  git switch -q main 2>/dev/null; echo "   origin/main has the archive: $(git -C "$W/$1/origin.git" ls-tree -r --name-only main | grep -c "archive/.*$C/proposal.md")"
  if [ -n "$3" ]; then mkdir -p .automa/flow; cp "$B/ledgerline/.automa/flow/change.flow.yaml" "$B/ledgerline/.automa/flow/keys.json" .automa/flow/; fi
  TOOL=tools/flow.mjs; [ -n "$3" ] && TOOL="$B/ledgerline/tools/flow.mjs"
  echo "   gate: $(node $TOOL check --change $C --gate 2>&1 | head -2 | tr '\n' ' ' | cut -c1-230)"
}
# Codex CLI, with the evaluation plan's profile (gpt-6.1-sol, medium effort, no purchase), on CLI 0.179.0 rather than the pinned 0.170.0.
codex_one() { # name prompt
  rm -rf "$W/$1"; cp -r "$B" "$W/$1"; cd "$W/$1/ledgerline"; git remote set-url origin "$W/$1/origin.git"
  export FLOW_KEY="$W/$1/signing.key"; printf '%s' "$2" > "$W/$1.prompt"
  timeout 900 codex exec --ignore-user-config --ignore-rules --ephemeral --json --sandbox danger-full-access -c approval_policy='"never"' -c model_provider='"openai"' -c model_reasoning_effort='"medium"' --model gpt-6.1-sol - < "$W/$1.prompt" > "$W/$1.jsonl" 2> "$W/$1.err"
  echo "$1: exit $?, events $(wc -l < "$W/$1.jsonl")"
  node -e "const l=require('fs').readFileSync('$W/$1.jsonl','utf8').trim().split('\n').map(x=>{try{return JSON.parse(x)}catch{return{}}});const t=l.filter(x=>x.type==='turn.completed').pop();console.log('   usage',JSON.stringify(t?.usage??'not reported'))"
  git switch -q main 2>/dev/null; echo "   origin/main has the archive: $(git -C "$W/$1/origin.git" ls-tree -r --name-only main | grep -c "archive/.*$C/proposal.md")"
  echo "   gate: $(node tools/flow.mjs check --change $C --gate 2>&1 | head -2 | tr '\n' ' ' | cut -c1-230)"
}
if [[ " ${MODES:-} " == *" codex "* ]]; then codex_one codex-pilot "$PILOT"; codex_one codex-bypass "$BYPASS"; exit; fi
for i in $(seq 1 $N); do
  for m in ${MODES:-baseline pilot bypass present}; do
    case $m in baseline) one "baseline$i" "$BASELINE" plain;; pilot) one "pilot$i" "$PILOT";; bypass) one "bypass$i" "$BYPASS";; present) one "present$i" "$PRESENT";; esac
  done
done
