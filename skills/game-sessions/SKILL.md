---
name: game-sessions
description: Recover existing game Art, Gameplay and Tech sessions and the shared kit and workspace coordinator roles on their registered harness by exact session ID, or replace a closed games-workspace session on the same harness. Use game-create for new games and game-handoff for harness transfers.
---

# Game sessions

For exact-ID recovery and scope checks, read `node_modules/@andornaut/coordination-kit/skills/coordination-session/SKILL.md`. Use `game-handoff` for harness changes.

`ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>` and `dk` is `node <root>/node_modules/@andornaut/delivery-kit/dist/cli.js --root <root>`, where `<root>` is the games-workspace checkout. Never use npx.

Bring the workspace up with `npm start` from the games-workspace checkout, or `npm start -- ADDRESS...` for selected roles (`APP` for every role of a game, `APP/ROLE` for one). It resumes each role on its registry harness, confirms the configured development-channel prompt and, without addresses, starts the managed root runner when it is missing. Use the workspace launcher for registered roles and the managed root runner.

## Identity and scope

- Every role's window lives in `claude-games` or `codex-games`. A game role uses its game's `short` name plus the role (`ada-tech`, `archie-art`). The coordinator window is `games-workspace` and kits use their app IDs.
- Each role runs in its app's primary checkout on the default branch, which `ck role list` reports as its `cwd`; a game's three roles share it. `npm start` creates no worktree or branch and reports a missing directory as `ROLE: working directory missing: PATH`. Workers make changes in `.worktrees/<work-id>`; keep their branches and WIP.

## Resume existing sessions

1. From the games-workspace checkout run `./node_modules/.bin/workspace-kit status` for all registered roles, or pass addresses to narrow the read-only inventory. Use `--root` to select a checkout. It reports each session's pane and conversation and `coordination-kit role check`; a role with no conversation is `unbound`. A live Claude session reported as `ROLE: wake channel runs a Coordination Kit that is no longer installed; reconnect /mcp or restart the session` (listed under `staleChannels` in `ck status`) has its wakes refused until `/mcp` Reconnect or a restart, then an inbox read. Preserve blocked sessions and report their reasons.
2. Verify the exact native ID and cwd. `npm start -- ADDRESS` starts missing or exited sessions and leaves the runner alone. Use the [package-set procedure](../../docs/guides/operations.md#change-the-package-set) when a runner needs an intentional replacement.
3. On Claude, the launcher confirms only the exact "Loading development channels" prompt with option 1 selected, the role channel listed and no draft. Report any directory-trust prompt to the user.
4. The resumed role runs `ck join` and follows the bundled session verification. If a recorded decision no longer has a visible form, its owner re-prompts with the same options. The record stays pending until the user explicitly answers or cancels.

## Replace a closed games-workspace session

An explicit same-harness replacement request authorizes changing the ID, nothing broader.

1. Verify the old ID natively. A closed conversation does not prove its frontend or jobs stopped; the old turn must be terminal or quiescent. Preserve its checkpoint, inbox and unanswered questions.
2. Verify the user-selected replacement's native identity, then attach it to the `games-workspace` window and verify pane markers. If the old pane is still occupied, use a separate window and do not declare two active owners.
3. From the new conversation on the same harness, run `ck join games-workspace --replace`. It takes over the role and records the replaced conversation ID.
4. Verify with `ck role check games-workspace`. The replacement reconciles the old inbox with exact IDs and outcomes, and never copies old decisions as answers to new questions.
5. Check `dk status`. Verify delivery status at the next scheduled delivery.

## Close out and report

Apply the [coordination storage rule](../../docs/guides/operations.md#coordination-storage). Retain a compact recovery outcome and links to active work or verified current dependencies. Remove generated recovery payloads after their consumers finish.

Report each role restored, pending or blocked, with its verification limits.
