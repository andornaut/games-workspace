---
title: Game screens and saves
read-when: You change a menu, modal, control, setting, cheat, save or loading rule that applies to more than one game
---

## Current state

The [cross-game policies](../design/game-policies.md) state the shared rules for Ada the Navigator, Archie and Chibi. Game Kit draws the shared controls; each game supplies skin, labels, placement and callbacks, and its Tech adopts a changed rule. A player opens Pause while the game can pause and Menu otherwise, opens Settings and Cheats from there, and returns one layer at a time.

## Decisions

### Menus and modals

- The entry control says Pause when the current screen can pause, not when the game has started: a story screen or map that cannot pause shows Menu ([Pause and Menu navigation](../design/game-policies.md#pause-and-menu-navigation), gc-0010).
- Every Pause or Menu outside Start/title has Back to title directly above its bottom Resume or Close, and Back to title keeps the save, settlement and exit-confirmation guards (gc-0005).
- The primary action is last in a vertical stack and rightmost in a row, so Resume sits below Back to title. Moving it changes no callback, dismissal or order of the secondary actions (gc-0009).
- Everything outside the top modal, including top controls and the HUD, stays painted and laid out but dimmed and inactive, except in Chibi, which hides the room behind a gift-room conversation and shows its stage and zone summary on black. A click on it dismisses the modal once when the modal can be closed; a mandatory choice stays ([Modal background isolation](../design/game-policies.md#modal-background-isolation), gc-0011).
- At most one action per screen or modal looks primary, and a modal counts apart from the screen below it. On Ada's Station the primary is Undock, so the pager's Next is secondary there ([Product consistency](../design/game-policies.md#product-consistency), gc-0060).
- A vertical stack is as wide as its widest label plus padding, not as wide as the card (gc-0059). The buttons in Archie's two Cheats columns fill their column instead ([source](https://github.com/andornaut/archies-dog-walks/blob/main/src/cheats/cheatsView.ts)).
- Two actions in a footer are centred as one group (gc-0045). Previous and Next without a page count sit at the edges instead, and a pager with a page count is centred (gc-0048).

### Back and Escape

- Back returns one step to the page or modal that opened the current one. A page opened from Pause leaves the game paused until Resume ([Back, Close and Resume](../design/game-policies.md#back-close-and-resume), gc-0016).
- Escape opens Pause during play, and arrows, Space and Enter work throughout Pause (gc-0016).
- The phone's own Back on Start asks Exit or Cancel wherever the browser lets Game Kit guard it, also after a return from play. The user first let it leave directly after such a return and reversed that the same day (gc-0042).
- Archie opens Cheats and Settings as full-screen pages, because its modals are only 328 px wide; Ada and Chibi use a modal for Cheats (gc-0030).
- A modal without a safe way to cancel keeps blocking until the user approves one for it; there is no general rule to add one (gc-0016).
- Previous in a conversation goes to the page's parent, not to the page shown last. Where branches rejoin, the parent is the branch page the player took, so Ada, whose conversations rejoin, saves that choice ([Dialogue navigation](../design/game-policies.md#dialogue-navigation), gc-0065).
- Cancel leaves a confirmation (Archie's End walk and Quit prompts name the choice instead, such as Keep walking), Back leaves a detail view that has a parent, and Close leaves one that stands alone (gc-0111).

### Controls

- Game Kit draws standard text and icon buttons, Retry included, so games build none of their own; Retry is as wide as its label plus padding (gc-0018).
- Keyboard focus crosses a row in the order shown, with a modal's X last (gc-0046). Holding a key that moves focus repeats the move; holding Enter or Space does not repeat the action (gc-0064).
- A button's dark bottom lip is one full-width rectangle whenever it shows, and the lower corners are square in every state (gc-0040).
- Holding a discrete control does what a click does, once, after 500 ms, and suppresses the click on release, unless the control has its own hold action. Archie keeps its own timing for drags that target no control ([Hold](../design/game-policies.md#controls-and-input), gc-0008).
- An outline means keyboard focus only ([gc-0062](../work/gc-0062.md)). It is drawn in the game's own style instead of the browser's ring, and stays visible in forced-colors mode (gc-0017). It has one colour, with a dark edge only where the art behind it needs the contrast ([Focus and press](../design/game-policies.md#controls-and-input), gc-0079).

### Layout

- Check layouts in two views only: the base view and a real notched phone in the game's orientation. A smaller view of the same shape shows the same layout, so it adds nothing. The canvas stays full-screen on a notched phone, and controls and page content keep clear of its insets ([Layout views and safe areas](../design/game-policies.md#layout-views-and-safe-areas), gc-0063).
- An icon beside a setting lines up with its label, and the help text starts in the label's column (gc-0055).
- A divider between groups of content has 12 logical px of clear space on each side, in every view and not only in Settings (gc-0057).

### Settings, cheats and saves

- Each toggle shows its state below it, Shown or Hidden for visibility and On or Off otherwise. Archie's top-bar Sound toggle shows none (gc-0023).
- The FPS counter setting says "Shows FPS in the bottom right." in every game (gc-0058).
- Cheats act on the real save: there is no cheat session, and cheated runs save, bank and earn like normal play. A Chibi run link saves completion only for a stage the map already opens ([Saves and cheats](../design/game-policies.md#saves-and-cheats), gc-0025).
- Archie clears progress with Reset save, only in Cheats (gc-0027). Ada and Chibi offer Restart on Start instead, and Chibi also on its finish celebration; Restart keeps what each game's rules list (gc-0025).
- First-time tips show once per save; no menu offers to show them again (gc-0022).
- Settings has one Install button, without a caption or standing help, and hides it once the game is installed; until then it opens the browser's prompt or steps, also where the steps say the browser cannot install ([Installs](../design/game-policies.md#installs), gc-0024).

### Loading and updates

- An update downloads without a prompt. One that is complete at the next cold launch activates by itself; one that completes during a session asks first, unless a newer save requires it, and Cancel returns to the same view, focus and pause state ([Updates](../design/game-policies.md#updates), gc-0021).
- Required assets load before the screen that needs them. A recoverable failure shows the approved text and Retry, readable without the game's font, starts at most one attempt at a time, and keeps saves and optional placeholders ([Loading failures](../design/game-policies.md#loading-failures), gc-0004).

## Limits

- Ada's focus outline is unverified on a physical phone with a display cutout (gc-0017).
- The Install rollout recorded no check with a real browser prompt: Ada's used a synthetic event, and Archie's and Chibi's covered only the browser steps (gc-0024).
- The update flow and the phone's Back were accepted on browser and source evidence, without a test in an installed app or on a physical phone (gc-0021, gc-0042).
