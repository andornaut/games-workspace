---
title: Game screens and saves
read-when: You change a menu, modal, control, setting, cheat, save or loading rule that applies to more than one game
updated: 2026-12-24
---

## Current state

The [cross-game policies](../design/game-policies.md) state the shared rules for Ada the Navigator, Archie and Chibi. Game Kit draws the shared controls; each game supplies skin, labels, placement and callbacks, and its Tech adopts a changed rule. A player opens Pause while the game can pause and Menu otherwise, opens Settings and Cheats from there, and returns one layer at a time.

## Decisions

### Menus and modals

- The entry control says Pause when the current screen can pause, not when the game has started: a story screen or map that cannot pause shows Menu ([Pause and Menu navigation](../design/game-policies.md#pause-and-menu-navigation), gc-0010).
- Every Pause or Menu outside Start/title has Back to title directly above its bottom Resume or Close, and Back to title keeps the save, settlement and exit-confirmation guards (gc-0005).
- The primary action is last in a vertical stack and rightmost in a row, so Resume sits below Back to title. Moving it changes no callback, dismissal or order of the secondary actions (gc-0009).
- Everything outside the top modal, including top controls and the HUD, stays painted and laid out but dimmed and inactive. A click on it dismisses the modal once when the modal can be closed; a mandatory choice stays ([Modal background isolation](../design/game-policies.md#modal-background-isolation), gc-0011).

### Controls

- Holding a discrete control does what a click does, once, after 500 ms, and suppresses the click on release, unless the control has its own hold action. Archie keeps its own timing for drags that target no control ([Hold](../design/game-policies.md#controls-and-input), gc-0008).
- An outline means keyboard focus only ([gc-0062](../work/gc-0062.md)). It is drawn in the game's own style instead of the browser's ring, and stays visible in forced-colors mode (gc-0017).

### Settings, cheats and saves

- Cheats act on the real save: there is no cheat session, and cheated runs save, bank and earn like normal play. A Chibi run link saves completion only for a stage the map already opens ([Saves and cheats](../design/game-policies.md#saves-and-cheats), gc-0025).
- Archie clears progress with Reset save, only in Cheats (gc-0027). Ada and Chibi offer Restart on Start instead, and Chibi also on its finish celebration; Restart keeps what each game's rules list (gc-0025).
- First-time tips show once per save; no menu offers to show them again (gc-0022).
- Settings has one Install button, without a caption or standing help, and hides it once the game is installed; until then it opens the browser's prompt or steps, also where the steps say the browser cannot install ([Installs](../design/game-policies.md#installs), gc-0024).

### Loading

- Required assets load before the game starts. A recoverable failure shows the approved text and Retry, readable without the game's font, starts at most one attempt at a time, and keeps saves and optional placeholders ([Loading failures](../design/game-policies.md#loading-failures), gc-0004).

## Limits

- Ada's focus outline is unverified on a physical phone with a display cutout (gc-0017).
- The Install rollout recorded no check with a real browser prompt: Ada's used a synthetic event, and Archie's and Chibi's covered only the browser steps (gc-0024).
