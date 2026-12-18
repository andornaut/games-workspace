# Recovery prepare

When a source session cannot act (quota exhausted, crashed, unreachable), the target coordinator prepares it from durable records, only with the user's approval. Cancel stays unavailable until the source can act again.

- Run `ck handoff ready ADDRESS` for each ended source from any bound session or a plain shell. Never type into, interrupt or exit a source pane before closeout.
- Read the role's [records](../../../docs/guides/operations.md#resume-a-role) and pane scrollback for its last in-flight state. Preserve uncommitted tracked changes without touching the tree: `git stash create`, then `git branch handoff-wip/<role>-<date> <sha>`. Name the branch, SHA and work item in one message to the role's address (`ck msg send --to ADDRESS --body-file FILE`), which the target collects. List untracked files by path.
- List the role's open messages without collecting them: `ck msg history ADDRESS` for IDs, `ck msg show ID` for each body. Record a visible, unrecorded prompt with `ck question open`, keeping its exact text and options, and each wait on another role with `ck work block`.
- List the role's running containers in the handoff evidence.
- A runner that is not idle keeps running; rebind it at complete.
