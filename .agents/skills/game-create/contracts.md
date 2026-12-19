# Creation contracts

Read the installed Coordination Kit registry and Delivery Kit configuration definitions before any write, and verify configuration and registry schema versions against the installed release (package majors and JSON schema numbers differ). A role's effective harness is the one it first joined from, changed only by a completed handoff. Never invent fields, switch unselected owners or infer activation from registration. Reuse shared roles; shared-role transfers need explicit authority and go through a [handoff](../../../docs/guides/operations.md#hand-off-roles).

## Repository

- Disable package publication. Art and Gameplay may write concise infrastructure and interface docs, not gameplay or production assets.
- Build a minimal Phaser, TypeScript and Vite starter: current Node pins, strict types, ESLint, Prettier, Markdown lint, Vitest, Husky/lint-staged and CI (check, lint, test, build, attribution) with real check names. Orchestration lives in Node modules or CLIs, with thin shell build wrappers only. Copy no gameplay, art or unrelated exceptions.
- Consume published art-kit and game-kit release tarballs only. Delivery Kit is pinned at the games-workspace root; pin it in the game only if the game imports one of its libraries. Verify `SHA256SUMS`, `SOURCE_COMMIT`, version, exports and peers, then commit exact URLs and lockfile integrity. Prefer the newest supported version and report incompatibilities. Add smoke tests with observable results: a game-kit mechanism the starter uses and an art-kit transform on synthetic data.
- Keep project skills in `.agents/skills/` with a committed `.claude/skills` link to `../.agents/skills`, and commit the Coordination Kit skills that `ck role join` installs there. `role join` refuses another layout with `skills-layout-invalid` and a missing checkout with `skills-install-failed`.
- Ignore `.worktrees/` for worker checkouts. Roles have no worktrees or branches; each role's cwd is the game's primary checkout on `main`. Keep instruction files local and uncommitted.
- Carry two rules into the new game's local agent instructions and role instructions: games share no code (no sibling-game imports, links or dependencies; reuse goes through published kits or independent copies), and [save compatibility](../../../docs/design/game-policies.md#saves-and-cheats) follows the game's own version, not a kit or tooling version, and authorizes no deletion of player data.

## Coordination store

Game registration uses the coordinator's shared file journal. For a fresh coordinator or store recovery, use [register the coordinator](../../../docs/guides/getting-started.md#register-the-coordinator). After verifying scope and activation, each owner runs `ck role join` in its bound conversation and records approved work by ID with the installed store commands. Record the exact infrastructure approval and verified owner bindings. Questions, holds and unresolved worker lineage stay under their owning role.

## Native identity transaction

Verify the harness runtime and native capability first. A missing capability blocks creation; it does not authorize another daemon. These steps are the Codex app-server path.

1. Persist a creation journal in the games-workspace's ignored `.coordination-kit/` with slug, normalized game root, display name, authorization, a stable project idempotency key, the role working directory and per-step states. Reconcile any existing creation journal before resuming an interrupted creation. Each transition writes a temp file, fsyncs, renames and fsyncs the directory.
2. Reconcile journaled project IDs through `project/read` and paginated `project/list`. `project/create` takes `idempotencyKey`, `name` and `roots: [{path: absoluteGameRoot}]`; reuse the key after an ambiguous response. Persist `response.project.id` before the next write. Reject conflicting roots or multiple candidates.
3. For each role, persist creation intent and a native listing baseline. `thread/start` sets `projectId`, `cwd: absoluteGameRoot` (the role's `cwd` in `ck role list`) and `ephemeral: false`, creating a root conversation, not a spawned worker. Persist `response.thread.id` before `thread/name/set` or another start. Title it with the full role key, such as `ada-the-navigator/tech`. Read back project association, cwd and parentage through supported metadata APIs, and store the role-to-ID mapping in the journal.
4. Thread creation has no idempotency key. If a response is lost, mark it ambiguous and reconcile paginated `thread/list` (explicit project and cwd) and `thread/read` against the baseline and recorded intent. Verify that empty persistent threads are visible through supported metadata before treating a listing as complete. Adopt only an unambiguously identified root thread; incomplete visibility or multiple candidates go to parent or user reconciliation. Never blindly retry or silently archive a possible duplicate.
5. Each returned thread registers itself with `ck role join APP/ROLE` ([coordinated registration](#coordinated-registration)) before `wk start APP/ROLE` launches its frontend. Native creation, registration and activation stay distinct.

### Claude path

1. Persist the creation journal as in step 1.
2. Create each role's Claude conversation in the game's primary checkout, in its `<short>-<role>` window of `claude-games`. Its first action is `ck role join APP/ROLE` ([coordinated registration](#coordinated-registration)). Verify the native session ID and cwd before marking the step done.
3. After an ambiguous launch, reconcile the conversation natively before creating another. Never bind two conversations to one role.

## Coordinated registration

Use the installed validators and writers. The registry is the role identity source; preserve unknown fields and keep the verified native project identity in the creation journal.

- Add the app to `coordination-kit.json` with roles `art`, `gameplay` and `tech`, `"defaultRole": "tech"` and a `short` window name, per [add a game](../../../docs/guides/getting-started.md#add-a-game). Preserve other apps, roles and schedules.
- The startup instructions come from `docs/roles/` and carry role, policy, Art-review and work lifecycle guidance; copy them into no other startup template.
- Commit the configuration change, with the game's checkout in place, before the roles join. `.coordination-kit/registry.json` (schema 1) is written only by Coordination Kit: each new role's conversation runs `ck role join APP/ROLE`, which records its `<slug>/<role>` entry and harness. Preserve `harness`, `host`, existing conversations, holds and transfers. Never fabricate transfer or activation evidence. A changed registry revision during `role join` is `registry-conflict`; run it again.
- Journal any multi-file transaction. After an interruption, reconcile the exact recorded writes before continuing; never overwrite concurrent changes or roll back unrelated state.
- Add the game's schema-1 `delivery-kit.json` per [add a game](../../../docs/guides/getting-started.md#add-a-game): the approved `cron` minute, a `gate` list of the game's Make targets and no `deploy` object, so Delivery Kit does not deploy. Delivery Kit runs no gate container; the targets run the game's own check container (at most four CPUs and 4 GiB) under the default `loadLimit`. Preserve current cadences and paused control.
- The root runner loads each `delivery-kit.json` at startup, so the new game delivers only after an idle, drained runner replacement under the [package-set procedure](../../../docs/guides/operations.md#change-the-package-set). Preserve existing schedules, state and artifacts. Add no runner, timer, daemon, manual wake or delivery. A fresh CLI probe does not prove residency; an actual scheduled receipt proves coverage.
- Runner startup and delivery enablement need a separate checked Tech READY and explicit activation. After that and before runner startup, the game's Tech initializes `paused` control with the [delivery control command](../../../docs/guides/operations.md#delivery-control) and verifies status before runner approval. The command owns `control.lock` and durable control state; never handcraft observations.
