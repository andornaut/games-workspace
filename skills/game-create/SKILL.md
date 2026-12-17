---
name: game-create
description: Create a new game repository and its permanent Art, Gameplay and Tech sessions within the existing Workspace Kit and shared-kit architecture. Use for authorized new-game infrastructure, not recovery (game-sessions) or transfers (game-handoff).
---

# Create a game

Create only the requested infrastructure under the supplied display name. Do not invent gameplay, story, assets, a licence or a publication plan. Creation does not authorize production deployment, credentials or a resident runner. Art and Gameplay may write concise infrastructure and interface docs, not gameplay or production assets.

## Scope

- Read `coordination-kit.json`, `workspace-kit.json`, `.coordination-kit/registry.json`, the pinned kit docs and [contracts.md](contracts.md) before creating or registering identities. Use schemas and commands from the coordinator-installed releases. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`, where `<root>` is the games-workspace checkout.
- Create the three roles on the explicitly authorized harness, or the verified current one. Existing games, kits, the workspace coordinator, holds, questions and cadences stay unchanged. Preserve the existing harness bindings and reuse shared roles. A new role's harness is the harness it first joins from.

## Repository

- Check the slug and checkout against local and remote repositories first. Explicit public-repository authorization permits creating one. Use existing authentication. Disable package publication.
- Build a minimal Phaser, TypeScript and Vite starter with current Node pins, strict types, ESLint, Prettier, Markdown lint, Vitest, Husky/lint-staged and CI (check, lint, test, build, attribution) with real check names. Orchestration lives in Node modules or CLIs, with thin shell build wrappers only. Do not copy gameplay, art or unrelated exceptions.
- Games share no code. No sibling-game imports, links or dependencies. Reuse goes through published kits or independent copies. Carry this into the new game's local role instructions and briefs.
- Consume published art-kit and game-kit release tarballs only. The Delivery Kit runner is pinned only at the games-workspace root; pin it in the game only when the game imports one of its libraries. Verify `SHA256SUMS`, `SOURCE_COMMIT`, version, exports and peers, then commit exact URLs and lockfile integrity. Prefer the newest supported version and report incompatibilities. Add smoke tests that assert observable results: a game-kit mechanism the starter uses and an art-kit transform on synthetic data.
- Before version 1.0, saves need no compatibility or migration code. From 1.0, published save schemas need backward compatibility or a migration. The milestone is the game's version, not a kit or tooling version. Carry this into role instructions and briefs. It does not authorize deleting player data.
- Create ignored `.worktrees/art`, `.worktrees/gameplay` and `.worktrees/tech` from `main` on distinct role branches with `git worktree add`. These are the worktrees Coordination Kit derives for the roles, and each role's native cwd is its worktree. Workspace Kit `start` creates a missing one. Keep instruction files local and uncommitted.

## Identities and frontends

- Verify the harness's creation capability and effective Remote Control capability first. Codex: verify the installed app-server API and managed daemon, then create one project and three root conversations with explicit project and the role worktree as cwd; persist each returned ID before naming or launch. Claude: create each role's conversation in its role worktree, in its `<short>-<role>` window; its first action is `ck join APP/ROLE`, which binds it and sets its harness. See [contracts.md](contracts.md#native-identity-transaction). Reconcile ambiguous results against the creation journal before retrying. Never invent an ID or start a daemon without approval.
- Each verified conversation registers itself with `ck join APP/ROLE` under `contracts.md` before helper launch; use `start ADDRESS --held` to avoid a separate orientation message. Use game-sessions for canonical grouping, exact-ID recovery, trust handling and Remote Control verification; do not duplicate its launch procedure.
- Apply the [coordination storage rule](../../docs/guides/operations.md#coordination-storage) to creation and role startup. Link scratch and handoffs to active work IDs or verified current purposes. After verified creation, remove generated payloads once their consumers finish and retain a compact outcome with registry and source references.
- Record the exact infrastructure approval, verified owner bindings and any unresolved worker lineage. After authorized activation, each role runs its own `ck join` and records approved work by ID. For initial held orientation, run `./node_modules/.bin/workspace-kit brief ADDRESS` from the games-workspace checkout for each new role. Include the reported generated artifact once in the initial HOLD request, alongside exact identity, worktree and blockers. The artifact carries the role's brief from `docs/roles/`, which supplies shared role, policy, Art-review and ledger guidance; do not copy it into another startup template. Only actual replies confirm HOLD. Journal and send infrastructure activation once; reuse matching acceptance on continuation instead of repeating it. Preserve independent questions and limits.

## Register and verify

- Apply the registration transaction, paused-control initialization and affected-resident adoption in `contracts.md`. Use the role briefs in `docs/roles/` for current source and operational ownership. Never activate a new game or change existing schedules/controls implicitly.
- Prepare deployment configuration and credential names only when requested.
- Verify config, scoped readiness, paused status, hooks, smoke tests and build. Track authorized pushes through exact-commit CI. Tell the workspace coordinator the added scope and confirm handling; report identities, HOLD/activation evidence, controls and remaining approvals.
