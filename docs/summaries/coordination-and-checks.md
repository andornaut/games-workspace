---
title: Coordination and checks
read-when: You change where coordination state lives, what goes into Git, who documents game rules, container limits, check entry points or Dependabot
updated: 2026-12-24
---

## Current state

Coordination Kit keeps messages, questions and session records in one journal under ignored `.coordination-kit/`. Work files live in Git with the app they concern. Each crew writes only its own records. [Architecture](../design/architecture.md#where-state-lives) lists the locations and [Operations](../guides/operations.md) the procedures.

## Decisions

### Coordination state

- The live store sits in this primary checkout only; a game, kit or worktree checkout holds none. Commands name it with `--root`, because the kit otherwise uses the working directory. Backups belong outside the checkout (gc-0014).
- Shared configuration, policy, designs and decisions are committed; live messages, questions and private evidence are not (gc-0014).

### Crews

- Gameplay writes exact rules, values and copy into the design docs together with the implementation, and keeps proposals apart from decided rules ([Gameplay](../crews/gameplay.md), gc-0003).

### Checks

- Every container started for the workspace must have a memory ceiling of 4 GiB. The check scripts of the games, Game Kit, Art Kit and this workspace refuse a higher value ([resource admission](../design/game-policies.md#resource-admission), gc-0019).
- Hosted checks and local checks use the same entry point, `make check` here (gc-0043).
- Dependabot covers GitHub Actions and npm in this workspace, the games, Game Kit and Art Kit (whose npm has two directories, `/` and `/node`), and the check image in `tests/container` of each game (gc-0031).
