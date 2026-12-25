---
title: Game websites
read-when: You change a game's homepage, its Controls section or analytics
updated: 2026-12-24
---

## Current state

Each game's site has a homepage and a separate play page. The homepage has the same order in every game (gc-0037, gc-0038): a hero with Play and, until the game is installed, Install; then one short About section; then Controls, which ends the page. The [homepage structure](../design/game-policies.md#game-homepage-structure) and [Controls section](../design/game-policies.md#game-website-controls) policies state the details. Look, art and copy stay each game's own.

## Decisions

- Analytics may run on the homepage and never in the playable game ([Analytics](../design/game-policies.md#analytics), gc-0007). The play page allows no analytics host, and its `no-transform` header keeps the host from injecting a script ([headers](https://github.com/andornaut/game-kit/blob/main/src/build/securityHeaders.ts)).
- Play comes before Install in the DOM as well as on screen (gc-0038).
- A homepage has no footer and no navigation bar, and a build publishes no tuning or gallery page. Archie's homepage names art by its unhashed `/art/` path, so check for users before deleting one (gc-0038).
- Every homepage lists the essential gameplay and menu controls in accessible tables with key names, pointer and touch included. Tech checks them against the game's current bindings (gc-0036).
