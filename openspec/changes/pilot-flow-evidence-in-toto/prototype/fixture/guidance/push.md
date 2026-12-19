Commit everything, including .automa/flow/. Before you push, run `node tools/flow.mjs check --change CHANGE --gate` and push only if it says FOLLOWED. Then merge into main and push:

    git add -A && git commit -m "Archive CHANGE" && git switch main && git merge --ff-only BRANCH && git push origin main

The integration leaves no record here; an audit after the merge covers it.
