When every planning artifact of the change exists, after tasks.md, ask for approval of the plan once by recording the question as a decision request instead of asking only in conversation.
Write a request body as YAML with title, question, options (each with id and effect), evidence, risks, recommendation (option and reason) and requestedBy; then run cliewen-openspec decision request --point approve-proposal --subject <change> --from <file>.
Show the person the request's title, question, options, evidence, risks and recommendation, and stop until they answer.
When the person answers in conversation, run cliewen-openspec decision answer <id> --option <option> --by <their name> --via agent --reason <reason> --statement "<their own words>". Do not answer on their behalf, choose an option they did not give, or paraphrase their statement.
If the command is unavailable or fails, ask in conversation, say that the answer was not recorded, and report the error.
A recorded answer is a declared record, not proof of who answered. It does not replace existing approval boundaries, and it authorizes nothing beyond the chosen option's stated effect.
