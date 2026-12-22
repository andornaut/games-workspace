---
name: game-create
description: Create a game repository and register its Art, Gameplay and Tech crews in the games workspace. Use when the user explicitly authorizes a new game. Not for starting, recovering or changing the harness of existing crews.
---

# game-create

`<root>` is the primary games-workspace checkout. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`; `wk` runs `@andornaut/workspace-kit` the same way. Create only the requested infrastructure under the supplied display name. Invent no gameplay, story, assets, licence or publication plan; creation authorizes no production deployment, credentials or resident runner. Existing games, kits, the coordinator, their sessions, holds, questions and cadences stay unchanged.

1. Read `coordination-kit.json`, `workspace-kit.json`, the pinned kit docs and [contracts.md](contracts.md). Use the schemas and commands of the installed releases.
2. Check the slug and checkout against local and remote repositories. Create a public repository only with explicit authorization, using existing authentication, and build the starter per the [repository contract](contracts.md#repository).
3. Register the game per the [registration contract](contracts.md#coordinated-registration) and commit it.
4. On the explicitly authorized harness, or the verified current one, run `wk start APP/CREW --harness HARNESS` for each of the three crews per the [session contract](contracts.md#sessions). Send infrastructure activation once; on continuation, reuse matching acceptance.
5. Never activate the new game or change existing schedules or controls implicitly. Prepare deployment configuration and credential names only when requested.
6. Verify config, scoped readiness, paused status, hooks, smoke tests and build, and track authorized pushes through exact-commit CI. Apply the [coordination storage rule](../../../docs/guides/operations.md#coordination-storage) to scratch and payloads.
7. Report the added scope to `games-workspace` when another crew runs this skill. Report identities, HOLD and activation evidence, controls and remaining approvals.
