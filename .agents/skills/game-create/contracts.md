# Creation contracts

Read the installed Coordination Kit configuration and Delivery Kit configuration definitions before any write, and verify schema versions against the installed release (package majors and JSON schema numbers differ). Never invent fields or infer activation from registration.

## Repository

- Disable package publication. Art and Gameplay may write concise infrastructure and interface docs, not gameplay or production assets.
- Build a minimal Phaser, TypeScript and Vite starter: current Node pins, strict types, ESLint, Prettier, Markdown lint, Vitest, Husky/lint-staged and CI (check, lint, test, build, attribution) with real check names. Orchestration lives in Node modules or CLIs, with thin shell build wrappers only. Copy no gameplay, art or unrelated exceptions.
- Consume published art-kit and game-kit release tarballs only. Delivery Kit is pinned only at the games-workspace root. Verify `SHA256SUMS`, `SOURCE_COMMIT`, version, exports and peers, then commit exact URLs and lockfile integrity. Prefer the newest supported version and report incompatibilities. Add smoke tests with observable results: a game-kit mechanism the starter uses and an art-kit transform on synthetic data.
- Ignore `.worktrees/` for worker checkouts. Crews have no worktrees or branches; each crew works in the game's primary checkout on `main`. Keep instruction files local and uncommitted.
- Carry two rules into the new game's local agent instructions and crew instructions: games share no code (no sibling-game imports, links or dependencies; reuse goes through published kits or independent copies), and [save compatibility](../../../docs/design/game-policies.md#saves-and-cheats) follows the game's own version, not a kit or tooling version, and authorizes no deletion of player data.

## Coordinated registration

- Add the app to `coordination-kit.json` with `"crews": ["art", "gameplay", "tech"]`, `"defaultCrew": "tech"` and a `short` name, per [add a game](../../../docs/guides/getting-started.md#add-a-game). Preserve other apps and schedules.
- The startup instructions come from `docs/crews/` and carry crew, policy, Art-review and work lifecycle guidance; copy them into no other startup template.
- Commit the configuration change, with the game's checkout in place, before any session starts. Only Coordination Kit writes `.coordination-kit/registry.json`.
- Add the game's `delivery-kit.json` per [add a game](../../../docs/guides/getting-started.md#add-a-game): the approved `cron` minute, a `gate` list of the game's Make targets and no `deploy` object, so Delivery Kit does not deploy. Delivery Kit runs no gate container; the targets run the game's own check container (at most four CPUs and 4 GiB) under the default `loadLimit`. Preserve current cadences and paused control.
- The root runner loads each `delivery-kit.json` at startup, so the new game delivers only after an idle, drained runner replacement under the [package-set procedure](../../../docs/guides/operations.md#change-the-package-set). Preserve existing schedules, state and artifacts. Add no runner, timer, daemon, manual wake or delivery. A fresh CLI probe does not prove residency; an actual scheduled receipt proves coverage.
- Runner startup and delivery enablement need a separate checked Tech READY and explicit activation. After that and before runner startup, the game's Tech initializes `paused` control with the [delivery control command](../../../docs/guides/operations.md#delivery-control) and verifies status before runner approval. The command owns `control.lock` and durable control state; never handcraft observations.

## Sessions

`wk start APP/CREW --harness HARNESS` creates the crew's conversation, joins it to the crew, launches it in its `<short>-<role>` window and sends its startup instructions. Never create or register a conversation by hand. On `directory-not-trusted`, ask the user before running the reported `--trust` command. A blocked or missing harness capability blocks creation; it does not authorize another daemon. Verify each session with `wk status`; rerunning `start` changes nothing for a running session.
