---
name: game-sessions
description: Move games-workspace roles between Claude and Codex through the handoff phases prepare, send, complete and cancel, or recover (repair) a role's own conversation on its current harness. Use when asked to hand off, prepare, send, complete or cancel a handoff, or to recover, repair or resume a role. Not for creating a game (game-create) or status reports (app-status).
---

# game-sessions

`<root>` is the primary games-workspace checkout. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`; `dk` and `wk` run `@andornaut/delivery-kit` and `@andornaut/workspace-kit` the same way. Never use npx. Coordination Kit's [coordination-session](https://github.com/andornaut/coordination-kit/blob/main/skills/coordination-session/SKILL.md) skill defines join, recovery of the bound conversation and the handoff records; Workspace Kit's [operations guide](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md) defines launch and verification. This skill adds the games policy.

## Rules

- A game moves with its Art, Gameplay and Tech: name its app ID in `ck handoff open`.
- Launch sessions only through `npm start` or `wk start`, with Remote Control, in the role's window of `claude-games` or `codex-games` ([session layout](../../../docs/guides/operations.md#sessions-and-handoffs)). A hand-started frontend gets no wakes; the only exception is a Codex target without a registered conversation, per Workspace Kit's [handoff target](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md#prepare-a-handoff-target) steps.
- Every recovered or target role [rebuilds its state](../../../docs/guides/operations.md#resume-a-role) from its records.
- Apply the [coordination storage rule](../../../docs/guides/operations.md#coordination-storage) to handoff evidence and generated payloads.
- Never touch another owner's pending question, the Delivery Kit runner's gates, or anything outside the workspace, its games and kits. Run no tests, builds or releases only to transfer ownership.

## recover (repair)

Rebind a role's own conversation on its current harness.

1. Read `wk status [ADDRESS...]`, then follow [recover on the current harness](https://github.com/andornaut/coordination-kit/blob/main/skills/coordination-session/SKILL.md#recover-on-the-current-harness). Start a missing or exited session with `wk start ADDRESS`.
2. Replace a closed conversation only on an explicit same-harness request, per [replace an ended session](https://github.com/andornaut/coordination-kit/blob/main/skills/coordination-session/SKILL.md#replace-an-ended-session). For `games-workspace`, then check `dk status` and the next scheduled delivery.
3. The owner re-prompts each recorded pending decision that has no visible prompt, with the same options.

## prepare

1. Open the handoff with `ck handoff open HARNESS ADDRESS...`. Before `ck handoff ready`, each selected owner integrates checked work, commits unfinished work to its `<work-id>` branch, records each wait with `ck work block` and releases unused containers and scratch. Kit owners finish the current release boundary or park the exact candidate with its SHA.
2. With every selected role ready, deliver each selected game whose `main` is ahead of `origin/main`: `dk deliver APP --key KEY`, wait for COMPLETE and route red checks to its Tech. Stop runners only at an idle, drained boundary (`dk stop`); the root runner keeps running unless the user asks to stop it.
3. Sources stay idle for cancel. `send` needs a separate user request.

If a source cannot act (quota exhausted, crashed, unreachable), use the [recovery prepare](recovery.md), only with the user's approval.

## send

1. Check quota on both harnesses: Claude `7d:N%`, Codex `weekly N% left`. If the target has none, keep the handoff preparing, report and start nothing.
2. Start one target per selected role with the [fresh destination steps](../../../docs/guides/operations.md#prepare-fresh-handoff-destinations), titled with its role address. Start the destination coordinator last, with "run game-sessions complete for the scope".
3. Run `ck handoff send ID`.

## complete

1. Verify each target per [verify and complete a handoff](../../../docs/guides/operations.md#verify-and-complete-a-handoff), then run `ck handoff complete ID`. The coordinator transfers last.
2. Each target checks `main` against `origin/main`, verifies relevant kit tags and candidates, and re-prompts recorded unanswered questions.
3. If the root runner was stopped, start it with `npm start` and verify the next normal delivery.

## cancel

Before completion, run `ck handoff cancel ID`, `npm start` if the root runner was stopped, and exit any started target frontend. After a recovery prepare, cancel waits until the source can act again.
