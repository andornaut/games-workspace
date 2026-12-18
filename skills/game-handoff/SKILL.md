---
name: game-handoff
description: Move selected game and kit roles between Claude and Codex. Prepare parks the source, send starts fresh held destination conversations, and complete transfers authority and closes the source. Use game-sessions for same-harness recovery.
---

# Game handoff

Use the prepare, send and complete phases for the selected roles or the full workspace. A game moves with its Art, Gameplay and Tech. The workspace coordinator manages the handoff and each selected role acts from its own brief. Check the pinned CLI's `handoff open --help` for role selection syntax. Read `node_modules/@andornaut/coordination-kit/skills/coordination-session/SKILL.md` for READY, acceptance, completion and cancellation.

`ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>` and `dk` is `node <root>/node_modules/@andornaut/delivery-kit/dist/cli.js --root <root>`, where `<root>` is the games-workspace checkout. Use the ordinary registry for IDs, worktrees and cwd. Never use npx or duplicate an owner.

Status: `ck handoff show [ID]`, `dk status [G]`.

Launch every session through `npm start` or the installed Workspace Kit CLI: a hand-started frontend lacks the `coordination-kit` wake channel and receives no wakes. The one exception is a fresh Codex handoff destination, which starts by hand until `handoff complete` and is then relaunched through Workspace Kit (see the [fresh destination procedure](../../docs/guides/operations.md#prepare-fresh-handoff-destinations)). Every launch uses Remote Control (`claude.remoteControl: true` in `workspace-kit.json` gives Claude `--remote-control <window>`; Codex attaches to the Remote Control app-server socket, which Workspace Kit does not manage) and runs in tmux session `claude-games` or `codex-games`, in the role's window, named from its app's `short` in `coordination-kit.json`. Before recording acceptance, verify each destination pane's session, window, `--remote-control` flag and live Remote Control connection. A pane missing any of them is not launched; fix and relaunch it. Name each destination conversation after its role. Use `games-workspace` for the coordinator, the role slug for kits, and the full slash-qualified role key such as `ada-the-navigator/tech` for game roles. Use its exact role address for messages and the handoff scope.

## prepare (source)

1. Use the generic READY procedure. Before recording READY, each owner integrates checked work, parks unfinished work and workers by branch and SHA, records consumer adoption waits, and releases unused containers and scratch. Kit owners finish the current release boundary or park the exact candidate with its SHA and archive digest. Preserve exact prompt options and recommendations. Link source revisions and evidence through the [coordination storage rule](../../docs/guides/operations.md#coordination-storage).
2. When every selected role is READY, request authorized delivery for each selected game whose `main` is ahead of `origin/main` using `dk deliver G --key KEY`. Wait for COMPLETE, route red checks to Tech and preserve delivery pauses. The root runner serves every game and resolves each recipient's harness at send time; leave it running unless the user asks to stop it (`dk stop` at an idle, drained boundary). Stop handoff-owned loops.
3. Leave source sessions idle for rollback. Send requires a separate user request.

### Recovery prepare (source cannot act)

When a source session cannot run its checklist (quota exhausted, crashed, unreachable), the target coordinator runs prepare from durable records, only with the user's approval, and states that rollback stays unavailable until the source can act again.

- Open the handoff, then from any bound session or a plain shell run `ck handoff ready ADDRESS` for each role whose source session has ended; it is recorded as the caller. Never type into, interrupt or exit a source pane before closeout.
- Read each role's `current.md` and pane scrollback for its last in-flight state. Preserve uncommitted tracked changes without touching the tree: `git stash create`, then `git branch handoff-wip/<role>-<date> <sha>`. List untracked files by path.
- List the role's open messages without collecting them: `ck msg history ADDRESS` for IDs and `ck msg peek ID` for each body (`ck msg peek` alone lists only the caller's own). Record a visible, unrecorded prompt with `ck question open`, keeping its exact text and options.
- Prepend a handoff section to each `current.md` that says it was rebuilt from records, with branches, WIP, inbox IDs, questions, containers and the next action.
- A runner that is not idle cannot stop; leave it running and rebind it at complete.

## send (source to target)

1. Check source and target quota: Claude `7d:N%`, Codex `weekly N% left`. If the target has none left, keep the handoff preparing without `handoff send`, report, and start nothing. If the source cannot finish `complete` or rollback, continue only after a recovery prepare the user approved.
2. Create one fresh conversation per selected role using the [fresh destination procedure](../../docs/guides/operations.md#prepare-fresh-handoff-destinations); each runs `ck join ADDRESS` to register as the handoff target. Reuse a destination ID only to retry this exact handoff.
3. Start each fresh destination with its current checkpoint, exact handoff ID and held instruction. The held instruction forbids work and inbox collection but allows the registering `ck join ADDRESS`. After `ck handoff complete ID` each target collects its role's inbox with `ck msg inbox` and resumes work. On Claude, confirm only the exact "Loading development channels" prompt with option 1 highlighted, the role channel listed and no draft text. Report a directory-trust prompt to the user.
4. Start the destination workspace coordinator last with "run `game-handoff complete` for the scope". Run `ck handoff send ID` (every role must be ready).

## complete (target)

Verify every target role’s exact identity and acceptance using the [handoff procedure](../../docs/guides/operations.md#verify-and-complete-a-handoff). Obtain that acceptance, then run `ck handoff complete ID`, which switches every role's harness, releases the handoff holds and wakes each role.

1. Follow the generic completion and activation procedure. Send the activation checklist through the durable store. Each target checks `main` against `origin/main`, verifies relevant kit tags and candidates, and re-prompts recorded unanswered questions as in [game-sessions](../game-sessions/SKILL.md#resume-existing-sessions).
2. If the root runner was stopped, start it with `npm start` at its authorized boundary. Verify one lock holder, a supported Coordination Kit CLI and the next normal delivery.
3. Follow the [source closeout procedure](../../docs/guides/operations.md#verify-and-complete-a-handoff) for exit receipts and completion. Retain a compact outcome and canonical links, then remove generated transfer payloads once their consumers finish.

## Rollback (before completed)

`ck handoff cancel ID` (keeps every role on its source harness and releases the holds), `npm start` if the root runner was stopped, and `/exit` any started target frontend. After a recovery prepare, rollback waits until the source can act again.

Never touch another owner's pending question, the Delivery Kit runner and its gates, or anything outside the games-workspace and its games and kits. Run no tests, builds or releases only to transfer ownership.
