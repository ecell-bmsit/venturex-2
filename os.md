# VentureX OS — implementation plan and feature specification

Updated: 7 December 2026.

## Purpose

Make the presentation screen a working, playful desktop inspired by Windows 95/98/XP. Visitors should discover the event, play short games, draw, write, and explore familiar applications. This is a browser-based desktop simulation, not a bootable operating system or access to the visitor’s computer.

## Non-negotiable constraints

- All apps, menus, dialogs, and maximized windows stay inside the presentation screen. Do not restore Expand screen or browser fullscreen.
- Keep the supplied composition: level board at the back, halftone listeners at lower left, presenter on the right pointing inward.
- Preserve the blue Y2K frame, restrained border flicker, and the established site typography outside the OS.
- Event facts come from the existing site. Games must not invent prizes, eligibility, deadlines, sponsors, or leaderboard participants.
- No sign-in, server, or new dependency is necessary for the first release.
- Desktop exploration must never block the main registration link or normal page scrolling.
- Every visible app or menu item must work. Future features belong in this document, not as dead controls in the interface.

## Existing baseline

The initial implementation contains a Start menu, taskbar, India-time clock, draggable overlapping windows, minimize/maximize/restore/close controls, My Computer, About, Timeline, Brick Breaker, Notepad, and Display settings. Notepad saves locally; other preferences initially do not. Windows can maximize only within the screen. The fullscreen feature was removed at the user's request.

## Current delivery scope

This implementation pass adds a Games folder with Minesweeper, Snake, and the existing Brick Breaker; Paint; Calculator; and a Help app. It also introduces locally bundled pixel icons, persistent wallpaper selection, and activity-aware game pausing. Exact delivery status and verification are recorded at the bottom after implementation.

## Visual language

Use blue active title bars, muted blue inactive title bars, warm gray application surfaces, inset fields, raised buttons, compact menu strips, and familiar illustrated desktop folders. Keep the existing colored computer/folder/document icons. New game and utility icons use pixelarticons on colored retro-style tiles. Avoid modern rounded dashboard cards, oversized labels, and emoji as application icons.

Windows should feel like applications: a title bar, relevant controls, an actual content surface, and a short status line. Avoid fake File/Edit/View labels unless their menus are implemented. Games use beveled controls, LED-like counters, and high-contrast play areas. Each app must remain understandable when the available screen is small.

## Desktop and window manager

### Desktop

Keep six primary shortcuts: My Computer, About VentureX, Timeline, Games, Notepad, and Display. Additional apps are available through My Computer and Start. One click/tap opens an app; keyboard Enter and Space work through native buttons. Do not require double-clicking for essential actions.

### Windows

- One instance per app; reopening focuses and restores the existing instance.
- Clicking a window raises it without resetting its state.
- Drag the title bar with mouse or touch; capture the pointer and release on cancel.
- Constrain the full window to the desktop bounds. Re-clamp after resizing the browser.
- Minimize preserves app state. Closing discards transient game state, but retains explicitly saved content.
- Maximize fills the desktop work area above the taskbar. Restore returns to the previous placement.
- Closing/minimizing the active window should activate the top visible window.
- Taskbar buttons restore minimized apps and minimize an already active app.
- Keep shell layers separate from window stacking so repeated focusing cannot cover Start or the taskbar.
- Future resize handles must respect per-app minimum dimensions and offer a keyboard-accessible alternative.

### Start and taskbar

Start lists functional programs, with games and accessories clearly named. Show desktop minimizes every window. The clock uses Asia/Calcutta and updates without a per-frame loop. Clicking outside dismisses Start; Escape dismisses transient menus. Opening a program closes Start. Keep taskbar items scrollable if many windows are open.

### Small-screen behavior

Use an in-screen maximized layout for play when helpful. Never escape the board. Allow app content to scroll independently while keeping title-bar controls visible. Use compact game boards that fit their container, not a desktop canvas scaled until labels become unreadable. Touch direction buttons, flag mode, and explicit tool controls must replace hover or right-click dependencies.

## Games

### Games folder

A small launcher shows game name, short instructions, and launch action. Games open in their own windows. Scores are personal to this browser; no global rankings or fabricated competitors. Keep a game paused when its window is minimized, inactive, or the document is hidden. Explicit Start/Resume gives users time to learn controls.

### Minesweeper — first release

- Beginner board: 8 × 8 cells, 10 mines.
- Generate mines after the first reveal; the first cell and neighboring cells are safe.
- Reveal connected empty cells and their numbered boundary using flood fill.
- Left-click/tap reveals. Right-click flags; a persistent Flag mode provides equivalent touch/keyboard behavior.
- Flags are toggleable and cannot be placed on revealed cells. Flagged cells do not reveal until unflagged.
- Show remaining mine estimate, elapsed active-play time, and clear win/loss status.
- Win requires all non-mine cells to be revealed; correctly flagging alone is insufficient.
- Loss reveals the mines and freezes input except New game.
- New game resets board, time, flags, and status.
- Each cell is a native button with row/column and revealed/flagged state in its accessible label.
- Later: intermediate difficulty, chord reveal, seeded daily board, and local best times.

### Snake — first release

- 16 × 16 logical board, high-contrast snake and food, score counter.
- Arrow keys and WASD work while the playfield has focus; provide on-screen direction buttons.
- One accepted turn per simulation step. Reject direct reversals to prevent accidental self-collision.
- Food never spawns inside the snake; eating grows the body and increments the score.
- Wall or body collision ends the round. Moving into the departing tail is legal when not growing.
- Filling the entire board is a win.
- Start, Pause/Resume, and New game controls; save the personal best locally.
- Backgrounding/minimizing pauses rather than allowing an unseen death.
- Later: difficulty selector, optional wraparound mode, and a monochrome LCD theme.

### Brick Breaker — retain and improve

Keep the existing paddle-and-bricks game and score. Support focused arrow-key input and pointer movement. Pause simulation when inactive or hidden; preserve ball and brick state while minimized. Provide explicit Start/Pause/Resume and Restart. Account for the rendered playfield's aspect ratio when translating pointer coordinates. Later improvements: three lives, progressive levels, local best score, and predictable collision normals.

### Solitaire — planned

Implement Klondike with a standard 52-card deck, alternating-color descending tableau, ascending same-suit foundations, draw-one stock, waste recycling, legal move checks, and victory detection. Provide click-source/click-destination as well as dragging, Undo, New deal, and rules. Do not ship before testing all move constraints and face-down reveal behavior. Card faces should be original, locally rendered assets.

### Memory — planned

A compact matching-pairs game with 12 pairs, move count, an optional timer, and replay. Use original or licensed icons. Lock additional selections while mismatched cards are resolving; support reduced motion.

### Pinball — later exploration

A small original table with ball physics, flippers, bumpers, scoring, and three balls. Use Space to launch and left/right controls for flippers, plus touch buttons. This is a separate physics project; do not label a static animation as a playable pinball game.

## Accessories

### Paint — first release

A fixed-resolution drawing surface with pencil, eraser, color palette, brush size, Undo, Clear, and Save PNG. Pointer capture must continue a stroke outside the canvas and finish on pointer-up/cancel. Convert CSS coordinates into canvas coordinates. Keep a bounded undo history. Clear is undoable. Export only after a user presses Save; generate the file locally. The drawing survives minimizing and switching windows within the session. Reload persistence is a later feature. Identify the canvas as a drawing surface; keyboard users can choose tools, undo, clear, and export, but freehand drawing currently requires a pointer.

### Calculator — first release

Four-function calculator with decimal entry, sign toggle, clear, backspace, and keyboard input. Perform explicit arithmetic; never use eval or Function. Support chained operations, show the pending operation, prevent duplicate decimal points, limit input precision, and handle division by zero with a recoverable error. Define repeated equals consistently; first release may leave the result unchanged. Input shortcuts only apply inside Calculator.

### Notepad — existing, retain

Plain-text editor with a locally saved draft. Avoid executing or rendering typed HTML. Retain the existing storage key for compatibility. If storage is unavailable, keep editing in memory and say so rather than promising a successful save. Later: explicit New, Save TXT, word wrap, and find. Export should be a user-triggered download, not an external upload.

### Help — first release

Explain opening programs, window controls, game controls, where local data lives, and that maximizing stays inside the screen. Help is reachable from Start and My Computer. Explain that Paint has session-only history and that scores/drafts are device-local.

### Additional accessories — planned

- Clock/calendar: real local date, month navigation, and the verified event date marked.
- Run: allowlisted commands such as `notepad`, `calc`, `paint`, and `minesweeper`; no real shell access.
- Recycle Bin: reversible deletion of virtual user files only; never manipulate the host filesystem.
- Sound Recorder: only if explicitly scoped later; microphone permission must be initiated by the user.
- Media Player: only original or licensed local tracks; no autoplay, explicit mute/volume, accurate duration.

## Event applications

About and Timeline remain useful, factual applications. Later add an FAQ viewer using the site's existing FAQ content, a team directory linked to the existing team route, and a registration shortcut using the existing registration URL. Do not duplicate facts into multiple conflicting sources; extract shared event data when adding these apps.

## Display and personality

Persist the existing hills, blue, and night wallpaper choices. Later add a classic gray theme, original screensaver preview, optional startup sound, and pointer themes. Sound is off by default and starts only after a user gesture. Screensavers must be opt-in, confined to the screen, dismissible, and suspended during play or drawing. Respect reduced motion; never add rapid large-area flashing.

## Technical design

Keep `PresentationScene.jsx` responsible for the board, halftone figures, and existing Brick Breaker integration. `VentureOS.jsx` owns the app registry, shell, window state, Start, and taskbar. Extract additional apps into `src/os/` with scoped styles. Use pure functions for game rules and calculator operations so meaningful edge cases can be tested without browser automation.

Suggested app contract: `id`, `label`, `icon`, `desktop`, and a renderer receiving `active`. Preserve each app component's identity while switching windows. Pass activity explicitly rather than inspecting CSS visibility. Use a page-visibility hook to suspend timers. Keep imports lightweight; split the additional apps into lazy-loaded modules so the hero does not eagerly load every game.

Recommended persistence keys: `venturex-notepad` (existing), `venturex-os-wallpaper`, and `venturex-os-snake-best`. Validate stored values and catch storage failures. Avoid persisting live window coordinates until responsive restoration and schema migration are designed. Cap drawing history and discard expired animation frames on unmount.

Use scoped `.os-*` and `.retro-*` selectors; do not change global `button`, `header`, `footer`, `canvas`, or heading rules. Keep decoration pointer-transparent. App windows, Start, and desktop must share one reliable stacking context. The presenter and audience must not cover actionable controls.

## Icon sources and attribution

Use the MIT-licensed free pixelarticons collection by Gerrit Halfmann: https://github.com/halfmage/pixelarticons . Selected SVGs are downloaded into `src/assets/os-icons/` with the original LICENSE and source manifest. Serve local files; do not depend on a runtime CDN. Preserve attribution. The existing colored folder/computer/document illustrations remain original project SVGs. The new assets are pixel-style UI icons, not extracted Microsoft artwork.

## Accessibility and performance

- Native buttons with specific names for minimize, maximize, close, tools, and game actions.
- Visible focus and sensible tab order; no global keyboard hijacking.
- Announce game outcomes through status text, not every animation frame.
- Stop hidden game timers and remove event handlers on unmount.
- Do not create an animation loop for static desktops, Paint, Calculator, or Minesweeper cells.
- Contrast must survive both blue and night backgrounds; don't rely only on color for flags or selected tools.
- Prefer 24px or larger compact controls; aim for 32px on touch where the screen permits.
- Keep page scrolling outside dedicated game/drawing surfaces.
- Avoid claiming complete accessibility for a pointer-only drawing canvas or a spatial action game.

## Delivery sequence

1. Document the scope and source icons with attribution.
2. Add game-rule modules and test first-click safety, flood reveal, snake turns/collisions, and calculator arithmetic.
3. Implement Games, Minesweeper, Snake, Paint, Calculator, and Help; wire them into Start/My Computer.
4. Add persistence and lifecycle pausing; preserve all existing event apps and the no-fullscreen constraint.
5. Inspect compact desktop, mobile-width screen, maximized games, Start, and app switching.
6. Fix material issues once, run the build, and record the actual shipped scope below.
7. Treat Solitaire, Pinball, additional accessories, richer filesystem, themes, and sounds as future work until explicitly implemented and verified.

## Acceptance checklist

- [x] `npm run build` succeeds.
- [x] Game-rule tests pass.
- [ ] Every registered application opens from Start or My Computer.
- [ ] Windows stay within the screen, including maximize/restore.
- [ ] Switching/minimizing pauses running games without losing their round.
- [ ] Minesweeper first reveal is safe; flags, flood fill, win/loss, and restart work.
- [ ] Snake input, food, collision, pause, and new game work.
- [ ] Paint draws, erases, undoes, clears, and exports PNG.
- [ ] Calculator arithmetic, decimals, clear, and division-by-zero handling work.
- [ ] Notepad and wallpaper survive reload when storage is available.
- [x] No Expand screen control or browser-fullscreen API exists.
- [x] Imported icons and their license are local.
- [x] Remaining limitations are explicitly recorded.

## Delivery record

### Implemented in this pass

- Games launcher, Minesweeper, Snake, Paint, Calculator, and Help.
- Existing Brick Breaker retained, with Start/Pause/Resume and activity-aware simulation.
- Wallpaper persistence, local Snake best score, and truthful Notepad storage-failure status.
- Automatic in-screen maximization for games, Paint, and Calculator on compact screens.
- Bounded window dimensions, normalized stacking, and activation of the next visible window after closing/minimizing.
- Lazy-loaded games/accessories, original existing icons, and 18 locally bundled pixelarticons with LICENSE and SOURCES.md.

### Verification completed

- Six Node tests cover every Minesweeper first-click position, mine count, flood reveal/flags, a complete safe-cell reveal, Snake collisions/growth/food placement, and calculator arithmetic/error cases.
- Browser checks: opening Games; Minesweeper reveal and in-screen maximize; Snake Start/Pause; Calculator 7 + 2 = 9; Paint pointer stroke, Undo, Clear, and Save PNG confirmation.
- Inspected the compact browser layout and the 1280px desktop breakpoint. The full Minesweeper board fits its maximized content area.
- No captured browser console errors during the app checks.
- Production build and mechanical style scan run at delivery. Build success does not imply every acceptance scenario above was browser-tested.

### Remaining limitations and follow-up

- The unchecked acceptance items remain broader regression work: not every app, persistence reload, lifecycle transition, and game outcome was manually exercised end-to-end.
- Solitaire, Memory, Pinball, richer virtual files, Run, media playback, sounds, and screensavers are planned only.
- Paint has session-only drawing state and requires a pointer for freehand drawing. Export is implemented; inspecting the downloaded PNG bytes is not part of the recorded browser check.
- Some accessory content scrolls within the compact window. Minesweeper cells are small inside this deliberately constrained board.
- Display preferences and personal scores silently fall back to memory if storage is blocked; Notepad explicitly reports its save status.
- Brick Breaker pauses its simulation when inactive, but retains its existing animation scheduling. Suspending all inactive rendering is a future performance refinement.
- Window resizing handles, keyboard window movement, and full game accessibility remain future work.
