# Agent guide

First Commit is a browser runner. The level is a GitHub user's contribution history, played backwards from today to their first commit, while a dark tide chases the player. It has two views (side and third person), an anime look, English by default with Spanish in the settings, and synthesised music.

The owner writes in Spanish: reply in Spanish. Code, commit messages and docs are in English.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Serves the game at http://localhost:5173 (no dependencies needed) |
| `npm install` then `npm run test:install` | Installs Playwright and its Chromium, only for tests |
| `npm test` | Full suite. It renders 3D in software, so it can take a few minutes |
| `npm run shots` | Screenshots of the menu, the settings, both views, the boss and the trip, desktop and phone, in `test-results/` |

Optional environment variables: `PORT`, `CHROME_PATH` (use an installed browser), `THREE_DIR` (serve Three.js from disk, for offline tests).

## Hard constraints

- Static site: no backend, no login, no API key, no build step. It must keep working on GitHub Pages by uploading the repository as it is.
- The game is one file, `index.html`. Three.js 0.180.0 comes from jsDelivr through the import map. If the version changes, change it in `index.html` and in `tests/helpers.mjs`.
- No audio files. Everything in the Sound section is synthesised with Web Audio.
- Characters and art are original. No GitHub logo or Octocat. Keep the "Not affiliated with GitHub" note.
- Every visible text exists in both `TEXT.es` and `TEXT.en`. The only exception is the error shown when 3D can't start, in English.
- Code is in English and has no comments, at the owner's request. Explain decisions here or in `docs/HANDOFF.md`.
- Playable at 375 px wide, with touch, and with `prefers-reduced-motion`.

## Map of `index.html`

The file has no comments. The sections come in this order; search for the names in the second column:

| Section | Contents |
|---|---|
| `1. Level generator` | `buildLevel` (side view), `buildGrid` (third person), `placeItems`, `buildTutorial` |
| `2. Simulation` | `step`, `stepGrid`, and the bots `botInput`, `botGrid` |
| `Languages` | `TEXT`, `t()`, `setLang()` |
| `3. Profiles` | Demo profiles, `fetchProfile`, and `SAVED` (bundled history) |
| `Sound` | `playStep` (music), `SFX` (effects), `setMute` |
| `4. Rendering with Three.js` | Toon materials, ink outlines, hero, sky, `draw` |
| `Third person` | `drawGrid` |
| `5. Game loop` | `tick`, `frame`, `swapView`, pickups, tutorial, menu, input |

## How it works

- **Generation and simulation are pure and deterministic.** They never touch rendering, the DOM or `Math.random`. `hash(a, b)` is the source of variety. Keep it that way: the bots replay the real simulation.
- The simulation runs at a fixed 120 Hz step (`DT`). Rendering is separate.
- `S` is the run state. `S.view` is `'side'` or `'grid'`. The side view uses `S.x` (column); third person uses `S.r` (week row), `S.lane` and `S.lx`. `where()` returns the day under the hero in either view.
- `S.lead` is the distance to the tide, from 0 (caught) to 12. A hit costs 3. A shield absorbs one hit.
- **Side view:** one column per active day. Up to 3 empty days are a gap. Longer empty runs are flights. In quiet profiles (under 30% active days) each active day is stretched (`stretch`, up to 14 columns) with steps, and `furnish()` adds cubes and walking bugs (`crawl`) on its flat parts, with 4 flat columns on each side of a bug. Runs of 4 to 13 empty days are flights (`flightLen()`). Runs of 14 or more (`SILENCE`) are zones: floating islands (`isle`) with gaps, bugs and cubes, mixed with flights. `zoneLen()` sets their length and `ZONES` caps the total.
- **Third person:** the road is the literal matrix. 7 lanes are Sunday to Saturday, each row is a week. Commits never carry a hazard, and `row.path` marks a lane that is always free. Falling into a hole ends the run, as a gap does in the side view.
- **The Silence (mini boss):** some zones end in a boss, longest first, at least half a year of history apart (`HALF_YEAR`) and with map before and between them (`BOSS_FROM`, `BOSS_EVERY`). The boss waits at `mid`, up to halfway through the run; the days after it have no map. `meet()` stops the hero, `fight()` runs the fight (jumped bugs bounce back; 2 to 4 hits by length) and `travel()` flies over the days to the next commit. Both views share this code. `S.foe` is its health, `S.shot` the distance of its bug, `S.go` the time left in the trip. Columns are marked `arena` and `void`, rows `boss` and `void`. Winning fills those days on the board.
- **The view is always mixed** and can't be chosen. It swaps when the quarter changes (`quarterOf`), at least 4 seconds after the last swap, never during a fight or a trip.
- **Pause menu** (`#pause`, a `<dialog>`): `openPause()` is the only way in (Esc, P, the settings button during a run, leaving the window). Settings opened from it return to it.
- **Drawing:** `drawSmooth()` draws between the last two simulation steps and restores the state. `warmUp()` draws everything once at the start, to avoid hitches later. Without a graphics card, page repaints cost more than the 3D: keep the sky and the 2D layer cheap (`skyNow`, `clipPath`).
- **Item placement** (`placeItems`): ground items float at half jump height, so running or jumping both take them, and cubes sit in the middle of a flat stretch. Flight items stay at mid height, never within 2 columns of an enemy. `grabs()` is the pickup rule.
- **Models:** `makeBug()` builds the walking and the flying bug, `flyer()` and `crawler()` draw them. The boss is `foe`: its blank cells turn green as it loses health, and `bake()` merges its parts. Its cost without a graphics card is triangles, so keep small shapes simple.
- **Speed:** repeated models are instanced (`Batch` for boxes, `Swarm` bakes a multi-part model). `tune()` lowers the look in 3 steps on slow devices (`setLook`). Without a graphics card the game starts in the lightest step and the menu says why. Playwright renders in software, so its screenshots show that light look.
- Items: arrows push the tide back (+25), the star is the best day of the year (shield, +200), cubes give points, and cubes on empty days fill them on the board.
- **Settings** (`#set`, a `<dialog>`) hold the language and the volume, saved as `fc:lang` and `fc:vol`. The browser language is ignored on purpose. `loud()` is the only source of the output level.
- **Shared links** (`?user=NAME`) skip the tutorial and show the `start` tip once. The menu still opens the tutorial on a first visit.

Debug handle in the console: `FirstCommit.state()`, `.swap()`, `.later()` (allows the next swap at once), `.renderMusic(bars, fromBar)`, `.buildLevel(history, today)`, `.filled()` (days filled), `.perf()` (graphics card in use and quality step).

## URL parameters

`?user=NAME`, `?lang=es|en`. They can be combined.

## Rules for changes

- If a change touches generation, physics or items, run `npm test`. The bot must finish every level in both views.
- Never place an item on top of an enemy. In third person, never place a hazard on a day with commits. Tests check both.
- A new mechanic needs a tutorial step or a one-time hint (`hint()`), in both languages.
- On-screen messages go through `say()`, which uses a reserved slot, so they are never cut off or drawn over enemies.
- Batches and pools have fixed sizes (`new Batch(geo, max)`, `new Pool(max, make)`). Extra objects are silently dropped, so raise the size if you draw more.
- Do not commit, push or deploy unless the owner asks.
