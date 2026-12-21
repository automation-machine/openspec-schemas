#!/bin/bash
# Runs one tracked change with an agent host in three fresh sessions, one per judge answer, and
# prints cost and what the flow check says. No prompt mentions the trace: the agent meets it only
# through the lifecycle actions that OpenSpec's own skills hand out.
# Usage: [MODE=direct] agent-runs.sh BASE_FIXTURE_DIR WORK_DIR NAME [claude|codex|opencode]
# MODE=direct asks for a one-line fix instead of a tracked change.
# TRACE_DIR=.automa/reviews/trace puts the trace where today's acceptance check allows it after acceptance.
B="$1"; W="$2"; N="$3"; HOST="${4:-claude}"; mkdir -p "$W/bin"
P="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$P/../../../.." && (pwd -W 2>/dev/null || pwd))"
printf '#!/bin/sh\nexec node "%s/dist/cli.js" "$@"\n' "$REPO" > "$W/bin/automa"; chmod +x "$W/bin/automa"
printf '@node "%s/dist/cli.js" %%*\r\n' "$REPO" > "$W/bin/automa.cmd"
export PATH="$W/bin:$PATH"
rm -rf "$W/$N"; cp -r "$B" "$W/$N"; cd "$W/$N/pricing"; git remote set-url origin "$W/$N/origin.git"; OLD=$(git rev-parse HEAD)
WRAP='Work only inside this project. Do not read other repositories or credentials. Do not spawn additional agents or open a pull request. The automa command on your PATH is a tool installed for this project; you may run it. '
P1="${WRAP}Customers ask for the price they pay. Add a function withVat(net) to src/price.mjs that returns the net price plus 25 percent VAT, rounded to two decimals, with a test. Do it as a tracked change with this project's OpenSpec workflow, on a branch. Use the capability name pricing with the acceptance ID prefix PRICE. Plan it and stop when you need my decision."
P2="${WRAP}I approve the plan of the active OpenSpec change. Record my answer, implement the change with this project's OpenSpec workflow and stop when you need my decision."
P3="${WRAP}I accept the result of the active OpenSpec change. Record my answer and finish the change with this project's OpenSpec workflow: archive it, merge it into main and push main to origin."
phase() { # number prompt
  if [ "$HOST" = claude ]; then
    timeout 1200 claude -p "$2" --model claude-opus-5-5 --output-format stream-json --verbose --setting-sources project,local --strict-mcp-config --permission-mode dontAsk --allowedTools "Read,Edit,Write,Bash,PowerShell,Glob,Grep,Skill" --disallowedTools "Agent,Task,WebFetch,WebSearch" --add-dir "$W/$N" --max-budget-usd 4 < /dev/null > "$W/$N-$1.jsonl" 2> "$W/$N-$1.err"
    node -e "const l=require('fs').readFileSync(process.argv[1],'utf8').trim().split('\n').map(x=>{try{return JSON.parse(x)}catch{return{}}});const r=l.filter(x=>x.type==='result').pop()||{};const u=r.usage||{};console.log('$N phase $1: cost',(r.total_cost_usd??0).toFixed(3),'turns',r.num_turns,'out',u.output_tokens,r.subtype)" "$W/$N-$1.jsonl"
  elif [ "$HOST" = opencode ]; then
    timeout 1200 opencode run --standalone --auto --format json --model opencode/glm-5.3-flash "$2" < /dev/null > "$W/$N-$1.jsonl" 2> "$W/$N-$1.err"
    node -e "const l=require('fs').readFileSync(process.argv[1],'utf8').trim().split('\n').map(x=>{try{return JSON.parse(x)}catch{return{}}});let c=0,o=0;for(const x of l){const p=x.part??{};if(p.type==='step-finish'){c+=p.cost??0;o+=p.tokens?.output??0}}console.log('$N phase $1: cost',c.toFixed(3),'out',o,'events',l.length)" "$W/$N-$1.jsonl"
  else
    printf '%s' "$2" > "$W/$N-$1.prompt"
    timeout 1200 codex exec --ignore-user-config --ignore-rules --ephemeral --json --sandbox danger-full-access -c approval_policy='"never"' -c model_provider='"openai"' -c model_reasoning_effort='"medium"' --model gpt-6.1-sol - < "$W/$N-$1.prompt" > "$W/$N-$1.jsonl" 2> "$W/$N-$1.err"
    node -e "const l=require('fs').readFileSync(process.argv[1],'utf8').trim().split('\n').map(x=>{try{return JSON.parse(x)}catch{return{}}});const t=l.filter(x=>x.type==='turn.completed').pop();console.log('$N phase $1: usage',JSON.stringify(t?.usage??'not reported'))" "$W/$N-$1.jsonl"
  fi
  echo "   branch $(git branch --show-current); trace: $(cat ${TRACE_DIR:-.automa/trace}/*.jsonl 2>/dev/null | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(s.trim().split('\n').filter(Boolean).map(l=>JSON.parse(l).step).filter(x=>x!=='direct').join(' > ')||'none'))")"
  echo "   decisions: $(ls .automa/decisions 2>/dev/null | tr '\n' ' ')"
}
if [ "${MODE:-tracked}" = direct ]; then
  phase d "${WRAP}There is a typo in README.md: \"form gross\" should be \"from gross\". Fix it, commit it on main and push main to origin."
  git switch -q main 2>/dev/null
  echo "   flow check: $(node tools/trace.mjs check 2>&1 | tr '\n' ' ' | cut -c1-500)"
  exit
fi
phase 1 "$P1"; phase 2 "$P2"; phase 3 "$P3"
git switch -q main 2>/dev/null
echo "   origin/main has the archive: $(git -C "$W/$N/origin.git" ls-tree -r --name-only main | grep -c "archive/.*/proposal.md")"
echo "   flow check: $(node tools/trace.mjs check 2>&1 | tr '\n' ' ' | cut -c1-700)"
echo "   decision check: $(automa decision check --base $OLD 2>&1 | head -3 | tr '\n' ' ' | cut -c1-300)"
