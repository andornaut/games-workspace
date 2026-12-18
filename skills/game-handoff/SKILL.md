---
name: game-handoff
description: Move selected game, kit or coordinator roles between Claude and Codex in three phases (prepare parks the source, send starts held destinations, complete transfers authority). Use game-sessions for same-harness recovery.
---

# Game handoff

Run the prepare, send and complete phases for the selected roles or the whole workspace. A game moves with its Art, Gameplay and Tech. The workspace coordinator manages the handoff; each selected role acts from its own brief. Follow the pinned `node_modules/@andornaut/coordination-kit/skills/coordination-session/SKILL.md` for READY, acceptance, completion and cancellation, and `ck handoff open --help` for role selection.

`<root>` is the games-workspace checkout. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>` and `dk` is `node <root>/node_modules/@andornaut/delivery-kit/dist/cli.js --root <root>`. Take IDs and cwd from the registry. Never use npx or duplicate an owner. Status: `ck handoff show [ID]`, `dk status [G]`.

## Launch rules

- Launch every session through `npm start` or the Workspace Kit CLI (`start ADDRESS...`, or `start --handoff ID` for held targets); a hand-started frontend has no `coordination-kit` wake channel and gets no wakes. Exception: a fresh Codex destination starts by hand until `handoff complete`, then is relaunched through Workspace Kit ([fresh destinations](../../docs/guides/operations.md#prepare-fresh-handoff-destinations)).
- Every launch uses Remote Control (Claude: `claude.remoteControl: true` in `workspace-kit.json` adds `--remote-control <window>`; Codex attaches to the Remote Control app-server socket, which Workspace Kit does not manage) and runs in the role's window of `claude-games` or `codex-games` ([session layout](../../docs/guides/operations.md#sessions-and-handoffs)).
- Before recording acceptance, verify each destination pane's session, window, `--remote-control` flag and live Remote Control connection. Relaunch a pane missing any of them.
- Title each destination conversation after its role (`games-workspace`, the kit slug, or the game role key such as `ada-the-navigator/tech`) and use its exact role address for messages and the handoff scope.

## prepare (source)

1. Follow the generic READY procedure. Before READY, each owner integrates checked work, commits unfinished work to its `<work-id>` branch, records each wait, including consumer adoption, with `ck work block` and releases unused containers and scratch. Kit owners finish the current release boundary or park the exact candidate with its SHA and archive digest. Preserve exact prompt options and recommendations. Link revisions and evidence per the [coordination storage rule](../../docs/guides/operations.md#coordination-storage).
2. With every selected role READY, request delivery for each selected game whose `main` is ahead of `origin/main` with `dk deliver G --key KEY`. Wait for COMPLETE, route red checks to Tech and keep delivery pauses. The root runner serves every game and resolves each recipient's harness at send time; leave it running unless the user asks to stop it (`dk stop` at an idle, drained boundary). Stop handoff-owned loops.
3. Leave source sessions idle for rollback. Send needs a separate user request.

If a source session cannot run its checklist (quota exhausted, crashed, unreachable), use the [recovery prepare](recovery.md), only with the user's approval.

## send (source to target)

1. Check source and target quota: Claude `7d:N%`, Codex `weekly N% left`. If the target has none, keep the handoff preparing without `handoff send`, report and start nothing. If the source cannot finish `complete` or rollback, continue only after a user-approved recovery prepare.
2. Create one fresh conversation per selected role with the [fresh destination procedure](../../docs/guides/operations.md#prepare-fresh-handoff-destinations) (`workspace-kit start --handoff ID --new` for Claude targets, without `--new` for Codex); each runs `ck join ADDRESS` to register as the handoff target. Reuse a destination ID only to retry this exact handoff.
3. Start each destination with the exact handoff ID, a link to [Resume a role](../../docs/guides/operations.md#resume-a-role) and a held instruction that forbids work and inbox collection but allows the registering `ck join ADDRESS`. After `ck handoff complete ID`, each target collects its inbox with `ck msg inbox` and resumes work. On Claude, confirm only the exact "Loading development channels" prompt with option 1 highlighted, the role channel listed and no draft text. Report a directory-trust prompt to the user.
4. Start the destination workspace coordinator last with "run `game-handoff complete` for the scope". Run `ck handoff send ID` (every role must be ready).

## complete (target)

Verify every target role's exact identity and acceptance with the [handoff procedure](../../docs/guides/operations.md#verify-and-complete-a-handoff), then run `ck handoff complete ID`, which switches every role's harness, releases the handoff holds and wakes each role.

1. Follow the generic completion and activation procedure and send the activation checklist through the durable store. Each target checks `main` against `origin/main`, verifies relevant kit tags and candidates, and re-prompts recorded unanswered questions as in [game-sessions](../game-sessions/SKILL.md#resume-existing-sessions).
2. If the root runner was stopped, start it with `npm start` at its authorized boundary. Verify one lock holder, a supported Coordination Kit CLI and the next normal delivery.
3. Follow the [source closeout procedure](../../docs/guides/operations.md#verify-and-complete-a-handoff) for exit receipts and completion. Keep a compact outcome with canonical links and remove generated transfer payloads once their consumers finish.

## Rollback (before completed)

Run `ck handoff cancel ID` (every role stays on its source harness and the holds release), `npm start` if the root runner was stopped, and `/exit` any started target frontend. After a recovery prepare, rollback waits until the source can act again.

Never touch another owner's pending question, the Delivery Kit runner and its gates, or anything outside the games-workspace and its games and kits. Run no tests, builds or releases only to transfer ownership.
