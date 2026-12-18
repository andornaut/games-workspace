---
name: game-create
description: Create a new game repository and register its Art, Gameplay and Tech roles in the games workspace, with explicit authorization. Not for recovery (game-sessions) or harness transfers (game-handoff).
---

# Create a game

Create only the requested infrastructure under the supplied display name. Invent no gameplay, story, assets, licence or publication plan. Creation authorizes no production deployment, credentials or resident runner. Art and Gameplay may write concise infrastructure and interface docs, not gameplay or production assets.

`<root>` is the games-workspace checkout and `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`. Before creating or registering identities, read `coordination-kit.json`, `workspace-kit.json`, `.coordination-kit/registry.json`, the pinned kit docs and [contracts.md](contracts.md), and use the schemas and commands of the installed releases. Existing games, kits, the coordinator, harness bindings, holds, questions and cadences stay unchanged; reuse shared roles.

## Repository

- Check the slug and checkout against local and remote repositories. Create a public repository only with explicit authorization, using existing authentication. Disable package publication.
- Build a minimal Phaser, TypeScript and Vite starter: current Node pins, strict types, ESLint, Prettier, Markdown lint, Vitest, Husky/lint-staged and CI (check, lint, test, build, attribution) with real check names. Orchestration lives in Node modules or CLIs, with thin shell build wrappers only. Copy no gameplay, art or unrelated exceptions.
- Consume published art-kit and game-kit release tarballs only. Delivery Kit is pinned at the games-workspace root; pin it in the game only if the game imports one of its libraries. Verify `SHA256SUMS`, `SOURCE_COMMIT`, version, exports and peers, then commit exact URLs and lockfile integrity. Prefer the newest supported version and report incompatibilities. Add smoke tests with observable results: a game-kit mechanism the starter uses and an art-kit transform on synthetic data.
- Ignore `.worktrees/` for worker checkouts. Roles have no worktrees or branches; each role's cwd is the game's primary checkout on `main`. Keep instruction files local and uncommitted.
- Carry two rules into the new game's local role instructions and briefs: games share no code (no sibling-game imports, links or dependencies; reuse goes through published kits or independent copies), and [save compatibility](../../docs/design/game-policies.md#saves-and-cheats) follows the game's own version, not a kit or tooling version, and authorizes no deletion of player data.

## Identities

- Create the three roles on the explicitly authorized harness, or the verified current one; a new role's harness is the one it first joins from. First verify the harness's creation capability and effective Remote Control capability.
- Codex: follow the app-server [native identity transaction](contracts.md#native-identity-transaction). Claude: follow the [Claude path](contracts.md#claude-path). Reconcile ambiguous results against the creation journal before retrying. Never invent an ID or start a daemon without approval.
- Each verified conversation registers itself with `ck join APP/ROLE` ([coordinated registration](contracts.md#coordinated-registration)) before helper launch. Start a held new role by hand: `workspace-kit start ADDRESS` sends its startup brief, and Workspace Kit holds only handoff targets. Relaunch it with `workspace-kit start ADDRESS` at activation so it gets wakes. Use game-sessions for grouping, exact-ID recovery, trust handling and Remote Control verification.
- For held orientation, run `<root>/node_modules/.bin/workspace-kit brief ADDRESS` for each new role and include the generated artifact once in the initial HOLD request, with exact identity, working directory and blockers. The brief, from `docs/roles/`, carries role, policy, Art-review and ledger guidance; copy it into no other startup template. Only actual replies confirm HOLD. Journal and send infrastructure activation once; on continuation, reuse matching acceptance.
- Record the exact infrastructure approval, verified owner bindings and any unresolved worker lineage. After authorized activation, each role runs its own `ck join` and records approved work by ID.

## Register and verify

- Apply the [registration transaction](contracts.md#coordinated-registration), including paused-control initialization and runner adoption. Never activate the new game or change existing schedules or controls implicitly.
- Prepare deployment configuration and credential names only when requested.
- Verify config, scoped readiness, paused status, hooks, smoke tests and build. Track authorized pushes through exact-commit CI.
- Apply the [coordination storage rule](../../docs/guides/operations.md#coordination-storage): link scratch and handoffs to active work, remove generated payloads once their consumers finish and keep a compact outcome with registry and source references.
- Tell the workspace coordinator the added scope and confirm handling. Report identities, HOLD and activation evidence, controls and remaining approvals.
