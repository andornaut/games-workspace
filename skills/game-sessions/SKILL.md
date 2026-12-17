---
name: game-sessions
description: Recover existing game Art, Gameplay and Tech sessions and the shared kit and workspace coordinator roles on their registered harness by exact session ID, or replace a closed games-workspace session on the same harness. Use game-create for new games and game-handoff for harness transfers.
---

# Game sessions

For exact-ID recovery and scope checks, read `node_modules/@andornaut/coordination-kit/skills/coordination-recovery/SKILL.md`. Use `game-handoff` for harness changes.

`ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>` and `dk G` is `DELIVERY_KIT_ROOT=<root> node <game>/node_modules/@andornaut/delivery-kit/dist/cli.js`, where `<root>` is the games-workspace checkout. Never use npx.

Bring the workspace up with `npm start` from the games-workspace checkout, or `npm start -- --role ROLE` for selected roles. It resumes each role on its registry harness, confirms the configured development-channel prompt and starts missing managed runners. Use the workspace launcher for registered roles and its configured runners.

## Identity and scope

- Every role's window lives in `claude-games` or `codex-games`. A game role uses the first word of the game's name plus the role (`ada-tech`, `archie-art`). The coordinator window is `games-workspace` and other shared roles use their registered names.
- Native cwd is the game root (game roles) or the games-workspace root (shared roles). Edit scope is `.worktrees/art|gameplay|tech` (games) or `.worktrees/coordinator` (kits). Keep their branches and WIP.

## Resume existing sessions

1. From the games-workspace checkout run `./node_modules/.bin/workspace-kit check` for all registered roles, or repeat `--role ROLE` to narrow the read-only inventory. Use `--root` to select a checkout. A slot is `live` when the exact frontend is present, `missing` when it has no pane or process, `dead` when its exact marked pane has exited or returned to the shell, or `blocked` when the binding is missing or ambiguous. Preserve blocked slots and report their reasons.
2. Verify the exact native ID and cwd. `npm start -- --role ROLE` resumes eligible slots and preserves incumbent runners. A selected role can start a missing managed runner when the role is its registered bus owner. Use the [runner replacement procedure](../../docs/guides/operations.md#update-a-runner) when a runner needs an intentional replacement.
3. On Claude, the launcher confirms only the exact "Loading development channels" prompt with option 1 selected, the role channel listed and no draft. Report any directory-trust prompt to the user.
4. The resumed role follows the bundled session-start verification. If a recorded decision no longer has a visible form, its owner re-prompts with the same options. The record stays pending until the user explicitly answers or cancels.

## Replace a closed games-workspace session

An explicit same-harness replacement request authorizes changing the ID, nothing broader.

1. Verify the old ID natively. A closed conversation does not prove its frontend or jobs stopped; the old turn must be terminal or quiescent. Preserve its checkpoint, inbox and unanswered questions.
2. Verify the user-selected replacement's native identity, then attach it to the `games-workspace` window and verify pane markers. If the old slot is still occupied, use a separate window and do not declare two active owners.
3. Update only this role's ID for the current harness through the revision-checked registry API. Preserve unknown fields.
4. The replacement runs `ck session start`, reconciles the old inbox with exact IDs and outcomes, and never copies old decisions as answers to new questions.
5. Check `dk G status --app G` for each game. Recovery may complete while scheduled coverage stays pending until the next genuine :30 review.

## Close out and report

Apply the [coordination storage rule](../../docs/guides/operations.md#coordination-storage). Retain a compact recovery outcome and links to active work or verified current dependencies. Remove generated recovery payloads after their consumers finish.

Report each role restored, pending or blocked, with its verification limits. Never claim scheduled review coverage from frontend presence alone.
