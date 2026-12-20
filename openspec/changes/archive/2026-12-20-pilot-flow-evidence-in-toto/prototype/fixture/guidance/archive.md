Archive the change with OpenSpec by making it the effect of the ARCHIVED transition, so that it runs only when the transition is allowed and is recorded only if the archive exists afterwards:

    node tools/flow.mjs advance --change CHANGE --event ARCHIVED --receipt RECEIPT --effect "npx openspec archive CHANGE --yes"
