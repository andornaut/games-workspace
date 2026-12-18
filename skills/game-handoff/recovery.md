# Recovery prepare (source cannot act)

When a source session cannot run its prepare checklist (quota exhausted, crashed, unreachable), the target coordinator runs prepare from durable records, only with the user's approval, and states that rollback stays unavailable until the source can act again.

- Open the handoff, then from any bound session or a plain shell run `ck handoff ready ADDRESS` for each role whose source session has ended; it is recorded as the caller. Never type into, interrupt or exit a source pane before closeout.
- Read each role's `current.md` and pane scrollback for its last in-flight state. Preserve uncommitted tracked changes without touching the tree: `git stash create`, then `git branch handoff-wip/<role>-<date> <sha>`. List untracked files by path.
- List the role's open messages without collecting them: `ck msg history ADDRESS` for IDs and `ck msg peek ID` for each body (`ck msg peek` alone lists only the caller's own). Record a visible, unrecorded prompt with `ck question open`, keeping its exact text and options.
- Prepend a handoff section to each `current.md` stating that it was rebuilt from records, with branches, WIP, inbox IDs, questions, containers and the next action.
- A runner that is not idle cannot stop; leave it running and rebind it at complete.
