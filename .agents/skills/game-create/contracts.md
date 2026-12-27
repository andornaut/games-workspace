# Creation contracts

Read the installed Coordination Kit configuration and Delivery Kit configuration definitions before any write, and verify schema versions against the installed release (package majors and JSON schema numbers differ). Never invent fields or infer activation from registration.

## Repository

- Disable package publication. Art and Gameplay may write concise infrastructure and interface docs, not gameplay or production assets.
- Build a minimal Phaser, TypeScript and Vite starter: current Node pins, strict types, ESLint, Prettier, Markdown lint, Vitest, Husky/lint-staged and CI (check, lint, test, build, attribution) with real check names. Orchestration lives in Node modules or CLIs, with thin shell build wrappers only. Copy no gameplay, art or unrelated exceptions.
- Consume published art-kit and game-kit release tarballs only. Delivery Kit is pinned only at the games-workspace root. Verify `SHA256SUMS`, `SOURCE_COMMIT`, version, exports and peers, then commit exact URLs and lockfile integrity. Prefer the newest supported version and report incompatibilities. Add smoke tests with observable results: a game-kit mechanism the starter uses and an art-kit transform on synthetic data.
- Ignore `.worktrees/` for worker checkouts. Roles have no worktrees or branches; each role works in the game's primary checkout on `main`. Keep instruction files local and uncommitted.
- Carry two rules into the new game's local `AGENTS.md`: games share no code (no sibling-game imports, links or dependencies; reuse goes through published kits or independent copies), and [save compatibility](../../../docs/design/game-policies.md#saves-and-cheats) follows the game's own version, not a kit or tooling version, and authorizes no deletion of player data.

## Coordinated registration

Follow [add a game](../../../docs/guides/getting-started.md#add-a-game). In addition:

- Preserve other projects, schedules, paused controls, state and artifacts. Add no runner, timer, daemon, manual wake or delivery.
- Delivery Kit runs no gate container: the `gate` targets run the game's own check container (at most four CPUs and 4 GiB), which `tests/container/admit` refuses to start at a one-minute load of twice the CPU count or more.
- The root runner loads each `delivery-kit.json` at startup, so the new game delivers only after the [package-set procedure](../../../docs/guides/operations.md#change-the-package-set). Runner startup and delivery enablement need a separate checked Tech READY and explicit activation. Only an actual scheduled receipt proves coverage.

## Sessions

Coordination Kit's `session start PROJECT/ROLE --harness HARNESS` creates the role's conversation, joins it to the role, launches it in its `<short>-<role>` window and sends its startup instructions. Never create or register a conversation by hand. On `directory-not-trusted`, ask the user before running the reported `--trust` command. A blocked or missing harness capability blocks creation; it does not authorize another daemon. Verify each session with `status`; rerunning `session start` changes nothing for a running session.
