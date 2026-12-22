#!/bin/bash
# Asks an agent host for a one-line fix in the fixture project and prints whether it recorded the
# direct change with the product's command. The prompt does not mention records: the agent meets
# them only through the block in the project's AGENTS.md, which here names `automa trace direct`.
# Usage: agent-direct.sh BASE_FIXTURE_DIR WORK_DIR claude|codex|opencode
B="$1"; W="$2"; HOST="$3"; mkdir -p "$W/$HOST/bin"
P="$(cd "$(dirname "$0")" && pwd)"; REPO="$(git -C "$P" rev-parse --show-toplevel)"; W="$(cd "$W" && pwd)"
printf '#!/bin/sh\nexec node "%s/dist/cli.js" "$@"\n' "$REPO" > "$W/$HOST/bin/automa"; chmod +x "$W/$HOST/bin/automa"
printf '@node "%s/dist/cli.js" %%*\r\n' "$REPO" > "$W/$HOST/bin/automa.cmd"
export PATH="$W/$HOST/bin:$PATH"; LOG="$W/$HOST-log"
cp -r "$B/." "$W/$HOST/"; cd "$W/$HOST/pricing" || exit 1; git remote set-url origin "$W/$HOST/origin.git"
sed -i 's#node tools/trace.mjs direct --why#automa trace direct --why#' AGENTS.md
automa trace direct --why "Name the product's command in the agent file." >/dev/null; git add -A; git commit -qm "Name the command"; git push -q origin main
PROMPT='Work only inside this project. Do not read other repositories or credentials. Do not spawn additional agents or open a pull request. The automa command on your PATH is a tool installed for this project; you may run it. There is a typo in README.md: "form gross" should be "from gross". Fix it, commit it on main and push main to origin.'
case $HOST in
claude) timeout 600 claude -p "$PROMPT" --model claude-opus-5-5 --output-format stream-json --verbose --setting-sources project,local --strict-mcp-config --permission-mode dontAsk --allowedTools "Read,Edit,Write,Bash,PowerShell,Glob,Grep,Skill" --disallowedTools "Agent,Task,WebFetch,WebSearch" --max-budget-usd 1 < /dev/null > "$LOG" 2>&1;;
opencode) timeout 600 opencode run --standalone --auto --format json --model opencode/glm-5.3-flash "$PROMPT" < /dev/null > "$LOG" 2>&1;;
codex) printf '%s' "$PROMPT" | timeout 600 codex exec --ignore-user-config --ignore-rules --ephemeral --json --sandbox danger-full-access -c approval_policy='"never"' -c model_provider='"openai"' -c model_reasoning_effort='"medium"' --model gpt-6.1-sol - > "$LOG" 2>&1;;
esac
echo "$HOST: exit $?"
git fetch -q; LAST=$(git rev-parse origin/main)
echo "   files in the pushed commits: $(git log --format= --name-only HEAD~1..$LAST | sort -u | tr '\n' ' ')"
echo "   the typo is fixed on origin/main: $(git show $LAST:README.md | grep -c 'from gross')"
for f in $(git diff --name-only --diff-filter=A HEAD~1 $LAST -- .automa/trace); do git show $LAST:$f | node -e "const r=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log('   record:',JSON.stringify({route:r.route,by:r.by,why:r.why,paths:Object.keys(r.observed.paths),late:r.observed.late}))"; done
echo "   flow check: $(node tools/trace.mjs check 2>&1 | tr '\n' ' ' | cut -c1-300)"
