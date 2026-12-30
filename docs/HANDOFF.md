# Handoff

Last updated: 2026-12-29. Keep this file current: it is how the next session picks up the work.

## Goal

A small, visual browser game to show on X (Twitter). It must be understood in 5 seconds of silent video and tried with one click. The story hook is reaching your first commit. The owner deploys it himself on GitHub Pages.

## Current state

Playable from start to finish. All 13 tests pass.

| Area | State |
|---|---|
| Side view, third person and mixed view | Done |
| Blank zones for quiet profiles | Done |
| Tutorial (8 steps) and one-time hints | Done |
| English by default, Spanish, settings (language and volume) | Done |
| Pause menu with exit (Esc) | Done |
| Shared links open the profile directly, with one tip | Done |
| Anime look: cel shading, ink outlines, chibi hero, tide with a face | Done |
| Synthwave music and effects | Done, not yet reviewed by ear |
| Share card, boss | Not started |

## Not verified yet

1. **The deployed page.** The live API works from `localhost` in a real browser, CORS included, and its data matches the bundled copy (2026-12-29). GitHub Pages itself is still to be tried.
2. **How the music sounds.** Only signal and clipping were measured. The owner has to listen to it.
3. **Speed on a real phone.** The game lowers its look in steps when most frames take longer than 20 ms. That was never tried on a real phone. 
4. **Feel of the controls.** Jump, speed, lane changes and tide pressure still need the owner's opinion.

## Decisions and why

- **Browsers without the graphics card.** With hardware acceleration off, Chrome draws in software: about 40 fps in the side view and 32 in third person, against 60 with a card. The menu shows a yellow notice in that case. The owner confirmed on 2026-12-29 that the game now runs smoothly.
- **Holes in third person are falls.** They used to cost a hit and throw the hero up, which looked like the jetpack.
- **No WebAssembly.** The simulation takes about 0.004 ms per frame. The cost was drawing, so the work went there: instanced enemies, fewer triangles and hidden blocks skipped (2026-12-29). In software rendering, at 1280x720, the side view went from 4 to 28 fps and third person from 5 to 16.
- **Items never force a risk**, at the owner's request. Stars no longer need a jump.
- **The bot jumps a barrier if its next lane needs it.** Before, it lost about 1 in 600 random third-person levels, which made the test fail now and then.
- **English first**, at the owner's request (2026-12-29). Spanish is chosen in the settings or with `?lang=es`.
- **Shared links skip the tutorial**, so a visitor from X sees the profile in one click.
- **Backwards in time**, because plain runners based on the contribution graph already exist (Commit Dash, git.gp). The first commit is the ending.
- **Commits are always safe** in third person, so the real data is the good path and blank days are the danger.
- **Blank days are part of the game.** The owner's profile has 33 active days since December 2018. Long silences are compressed, announced ("112 blank days") and can be filled with gold cubes.
- **The owner likes the side view as it is.** Third person was added next to it, not in its place.
- **No clip mode.** It was built and removed on 2026-12-29: the owner will make the video for X with Remotion.
- **One HTML file without a build step**, so it can be uploaded to GitHub Pages directly.
- **Bundled history** for `moiseshernandez26` (`SAVED` in `index.html`), a snapshot from 2026-12-29. It is used only when the API can't be reached. It can be deleted once the deployed page is confirmed to work.

## Next steps

Agree the order with the owner.

1. **Video for the post**, made with Remotion, outside the game code.
2. **Boss on your best day.** When the player reaches the day with most contributions in the whole history (for the owner, 2022-05-14 with 39), a short fight. Needs a tutorial hint, a bot that can win, and tests.
3. **Final scene** on reaching the first commit. Today it is only a panel.
4. **Share card.** A 1200x675 PNG with username, score, year reached and mini board.
5. **Colour consistency.** In 3D a lighter block means more commits; on the board a darker cell does. Pick one.
6. **License.** None chosen yet. MIT was suggested; the owner decides.

## Draft post for X

> Convertí mi historial de GitHub en un videojuego.
>
> Corres hacia atrás, desde hoy hasta tu primer commit. Los días sin commits son huecos.
>
> Responde con tu usuario y juego el tuyo.

Put the video in the post and the link in the first reply.

## Prompt to continue

```text
Read AGENTS.md and docs/HANDOFF.md. Run `npm start` and check that the game loads at
http://localhost:5173/?user=moiseshernandez26 using the live API, not the bundled copy.
Tell me in Spanish what works and what does not. Then propose the plan for the next step
in the handoff and wait for my OK before changing code.
```
