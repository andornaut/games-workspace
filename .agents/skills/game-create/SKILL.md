---
name: game-create
description: Create a game repository and register its Art, Gameplay and Tech roles in the games workspace. Use when the user explicitly authorizes a new game. Not for recovering or handing off existing roles (workspace-handoff).
---

# game-create

`<root>` is the primary games-workspace checkout. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`; `wk` runs `@andornaut/workspace-kit` the same way. Create only the requested infrastructure under the supplied display name. Invent no gameplay, story, assets, licence or publication plan; creation authorizes no production deployment, credentials or resident runner. Existing games, kits, the coordinator, harness bindings, holds, questions and cadences stay unchanged.

1. Read `coordination-kit.json`, `workspace-kit.json`, `.coordination-kit/registry.json`, the pinned kit docs and [contracts.md](contracts.md). Use the schemas and commands of the installed releases.
2. Check the slug and checkout against local and remote repositories. Create a public repository only with explicit authorization, using existing authentication, and build the starter per the [repository contract](contracts.md#repository).
3. Create the three roles on the explicitly authorized harness, or the verified current one, after verifying its creation and Remote Control capability. Codex follows the [native identity transaction](contracts.md#native-identity-transaction), Claude the [Claude path](contracts.md#claude-path). Never invent an ID or start a daemon without approval.
4. Each verified conversation runs `ck role join APP/ROLE` per the [registration contract](contracts.md#coordinated-registration). Start each role with `wk start ADDRESS`, which sends its startup instructions from `docs/roles/`; for recovery, follow Workspace Kit's [recover a role](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md#recover-a-role). Journal and send infrastructure activation once; on continuation, reuse matching acceptance.
5. Never activate the new game or change existing schedules or controls implicitly. Prepare deployment configuration and credential names only when requested.
6. Verify config, scoped readiness, paused status, hooks, smoke tests and build, and track authorized pushes through exact-commit CI. Apply the [coordination storage rule](../../../docs/guides/operations.md#coordination-storage) to scratch and payloads.
7. Tell the workspace coordinator the added scope and confirm handling. Report identities, HOLD and activation evidence, controls and remaining approvals.
