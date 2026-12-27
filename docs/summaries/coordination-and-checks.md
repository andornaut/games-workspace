---
title: Coordination and checks
read-when: You change where coordination state lives, what goes into Git, how finished work is cleaned up, who documents game rules, container limits, check entry points or Dependabot
---

## Current state

Coordination Kit keeps messages and questions in one journal, and the session registry beside it, under ignored `.coordination-kit/`. Work files live in Git with the project they concern. Each role writes only its own records. [Architecture](../design/architecture.md#where-state-lives) lists the locations and [Operations](../guides/operations.md) the procedures.

## Decisions

### Coordination state

- The live store sits in this primary checkout only; a game or kit checkout holds only a link to it. Backups belong outside the checkout (gc-0014).
- Shared configuration, policy, designs and decisions are committed; live messages, questions and private evidence are not (gc-0014).
- `store prune` runs under standing approval, without asking again: losing the text of closed messages is accepted, open messages and questions stay (gc-0050). Before pruning, put a decision that only a message holds into its work file (gc-0015).
- Approved work goes ahead when the work, its owner and its state are clear. A missing old record does not hold it; current facts that conflict go to the owner or the user (gc-0072).
- No timer reviews the workspace. Inbox wakes, owner updates, delivery failures, review requests and the reports of `coordination-kit/watchdog` start a [review](../guides/operations.md#monitoring) (gc-0087, gc-0088).

### Cleanup

- Merged, superseded and abandoned branches go with their worktrees once the owner releases them and nothing uses them, uncommitted changes included, and no patch or archive is saved first. Work in progress stays (gc-0044, gc-0035).
- Point to a commit, release or work ID instead of keeping a copy, and delete generated proof when its last use ends: the shipped source leads back to the work (gc-0051).
- The role that creates scratch removes it. `npm run storage:check` measures `.coordination-kit/`, `.delivery-kit/` and `.worktrees/` of this checkout, because an earlier check of one folder missed most of the waste (gc-0083). [Coordination storage](../guides/operations.md#coordination-storage) has the limits.

### Roles

- Every session runs in `bypass` mode ([configuration](../../coordination-kit.json)), because sessions in different permission modes hold each other's messages (gc-0097).
- Gameplay writes exact rules, values and copy into the design docs together with the implementation, and keeps proposals apart from decided rules (Gameplay role instructions, gc-0003).

### Documentation

- `docs/README.md` is the only file directly under `docs/`; pages sit in folders that each have a README, here and in every game and kit ([layout](../design/game-policies.md#design-and-work-files), gc-0039, gc-0041).

### Checks

- Every container started for the workspace must have a memory ceiling of 4 GiB. The check scripts of the games, Game Kit, Art Kit and this workspace refuse a higher value ([resource admission](../design/game-policies.md#resource-admission), gc-0019).
- The hosted source checks and the local checks use the same entry point, `make check` here (gc-0043). It lints; this workspace has no test suite, because the kits test the behaviour they own (gc-0082).
- `make check` takes its Node version from `.nvmrc` (gc-0066) and pins ShellCheck by digest (gc-0084).
- Dependabot covers GitHub Actions and npm in this workspace, the games, Game Kit and Art Kit (whose npm has two directories, `/` and `/node`), and the check image in `tests/container` of each game (gc-0031).

## Limits

- `npm run storage:check` does not measure the `.worktrees/` of the games and kits, where their workers' scratch is ([script](../../scripts/storage-check.mjs)).
