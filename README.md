# Diamond Rush — Browser Edition

A faithful, self-contained HTML5 / CSS3 / JavaScript recreation of the classic 2006 Nokia feature-phone puzzle-adventure **Diamond Rush**, playable directly in any modern browser with crisp procedural pixel-art graphics and synthesized retro audio.

## Story & Worlds

Step into the boots of the classic explorer on a quest to recover three legendary elemental gems and restore the **Ancient Seal**:

1. **Angkor Wat (The Jungle Temple)** — 5 stages + 1 Secret Vault (`S-1`). Introduces jungle bushes, falling boulders, cobras, spiders, fire traps, switches, checkpoints, the **Mystic Hammer**, and **Boss: The Great Anaconda** guarding the **Fire Diamond**.
2. **Bavaria (The Haunted Castle)** — 4 stages + 1 Secret Vault (`S-2`). Introduces Teutonic Knights, timed floor spikes, castle keys & locked doors, deep chasms, the **Mystic Grappling Hook**, and **Boss: The Evil Teutonic Knight** guarding the **Silver Diamond**.
3. **Tibet (The Frozen Peaks)** — 4 stages + 1 Secret Vault (`S-3`). Introduces slippery ice sliding physics, falling icicles, patrolling Yetis, and **Final Boss: The Ancient Yeti** guarding the **Ice Diamond**.

## How to Play

No build step or dependencies required — simply open `index.html` in your browser (or serve the folder with any static HTTP server).

### Controls

| Action | Keyboard | Mobile / On-Screen |
|---|---|---|
| Move & Push Boulders | `Arrow Keys` / `W A S D` / `2 4 6 8` | D-Pad |
| Use Equipped Tool (Hammer / Hook) | `Space` / `Enter` / `5` | Center `5` or `Use Tool` |
| Switch Tool | `Q` / `Tab` | `Switch Tool` |
| Restart Chamber | `R` / `*` | `Reset (*)` |
| Mute / Unmute Audio | `M` | Top-bar Sound button |
| World Map | `Esc` | Top-bar Map button |

> **Classic Nokia Secret Menu:** Type `#4772` on the Title Screen to unlock the classic debug/cheat menu!

## Project Structure

Keep it lightweight — just 6 clean files:

- `index.html` — Title screen, World Map, Canvas viewport, HUD, touch controls, and modals
- `styles.css` — Responsive stone-temple retro theme
- `js/audio.js` — Zero-asset Web Audio API chiptune SFX synthesizer
- `js/sprites.js` — Crisp procedural 32×32 tile, character, hazard, and boss renderer
- `js/levels.js` — All 16 chambers (3 worlds, 3 boss fights, 3 secret vaults)
- `js/engine.js` — Core 60 FPS game loop, Boulder Dash gravity, ice sliding, tools, boss AI, compass, and `localStorage` save system
