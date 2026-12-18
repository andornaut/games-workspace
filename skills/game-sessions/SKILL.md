---
name: game-sessions
description: Recover registered game, kit and games-workspace roles on their current harness by exact session ID, or replace a closed games-workspace session on the same harness. Not for new games (game-create) or harness changes (game-handoff).
---

# Game sessions

Follow the pinned `node_modules/@andornaut/coordination-kit/skills/coordination-session/SKILL.md` for exact-ID recovery and scope checks. `<root>` is the games-workspace checkout. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>` and `dk` is `node <root>/node_modules/@andornaut/delivery-kit/dist/cli.js --root <root>`. Never use npx.

Start registered roles and the root runner only through the workspace launcher. `npm start` from `<root>` resumes every role on its registry harness, confirms the development-channel prompt and starts the managed root runner if it is missing. `<root>/node_modules/.bin/workspace-kit start ADDRESS...` (`APP` for a game's roles, `APP/ROLE` for one) starts only those roles and leaves wakes and the runner alone; `npm start` takes no addresses. Windows and titles follow the [session layout](../../docs/guides/operations.md#sessions-and-handoffs). Each role runs in its app's primary checkout (`cwd` in `ck role list`); `npm start` creates no worktree or branch and reports a missing one as a `working-directory-missing` problem. Keep workers' `.worktrees/<work-id>` branches and WIP.

## Resume existing sessions

1. `<root>/node_modules/.bin/workspace-kit status [ADDRESS...]` (read-only; `--root` selects a checkout) reports each session's pane, conversation and `role check`; a role with no conversation is `unbound`. A Claude session with a `wake-channel-stale` problem (`staleChannels` in `ck status`) gets no wakes until `/mcp` Reconnect or a restart, then an inbox read. Preserve blocked sessions and report why.
2. Verify the exact native ID and cwd, then run `<root>/node_modules/.bin/workspace-kit start ADDRESS` for missing or exited sessions. Replace a runner only through the [package-set procedure](../../docs/guides/operations.md#change-the-package-set).
3. On Claude the launcher confirms only the exact "Loading development channels" prompt with option 1 selected, the role channel listed and no draft. Report any directory-trust prompt to the user.
4. The resumed role runs `ck join` and the bundled session verification, then [rebuilds its state](../../docs/guides/operations.md#resume-a-role). Its owner re-prompts a recorded decision that has no visible prompt with the same options; the record stays pending until the user explicitly answers or cancels.

## Replace a closed games-workspace session

An explicit same-harness replacement request authorizes changing the ID, nothing broader.

1. Verify the old ID natively. A closed conversation does not prove its frontend or jobs stopped; its turn must be terminal or quiescent. Preserve its inbox, unanswered questions and worker worktrees.
2. Verify the user-selected replacement's identity, attach it to the `games-workspace` window and verify pane markers. If the old pane is still occupied, use a separate window; never declare two active owners.
3. From the new conversation, run `ck join games-workspace --replace`, then `ck role check games-workspace`.
4. Reconcile the old inbox with exact IDs and outcomes. Never copy old decisions as answers to new questions.
5. Check `dk status` and verify the next scheduled delivery.

## Close out and report

Apply the [coordination storage rule](../../docs/guides/operations.md#coordination-storage): keep a compact recovery outcome linked to active work and current dependencies, and remove generated recovery payloads once their consumers finish. Report each role as restored, pending or blocked, with its verification limits.
