# Handoff

Last updated: 2026-12-29. Keep this file current: it is how the next session picks up the work.

## Goal

A small, visual browser game to show on X (Twitter). It must be understood in 5 seconds of silent video and tried with one click. The story hook is reaching your first commit. GitHub Pages publishes every push to `main`.

## Current state

Playable from start to finish. All 15 tests pass.

| Area | State |
|---|---|
| Side view and third person, swapping every quarter | Done |
| The Silence, a mini boss for long blank runs, and the trip | Done, difficulty not yet judged by the owner |
| New models for the bugs and the boss | Done (2026-12-29), not yet seen by the owner |
| Tutorial (9 steps) and one-time hints | Done |
| English by default, Spanish, settings (language and volume) | Done |
| Pause menu with exit (Esc) | Done |
| Shared links open the profile directly, with one tip | Done |
| Anime look: cel shading, ink outlines, chibi hero, tide with a face | Done |
| Synthwave music and effects | Done, not yet reviewed by ear |
| Published at https://adaptationdev.github.io/first-commit/ (repo `adaptationdev/first-commit`) | Done, live API checked there on 2026-12-29 |
| Share card, boss | Not started |

## Not verified yet

1. **How the music sounds.** Only signal and clipping were measured. The owner has to listen to it.
2. **Speed on a real phone.** The game lowers its look in steps when most frames take longer than 20 ms. That was never tried on a real phone. 
3. **Feel of the controls.** Jump, speed, lane changes and tide pressure still need the owner's opinion.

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
- **No map on long silences**, at the owner's request (2026-12-29). Hologram ground was removed. His profile has 33 active days in 2942 and 13 runs of 14 or more empty days, so blank ground was over half the course. The first version had 12 bosses in his profile, and he found them too many. Now bosses are at least half a year of history apart (6 in his profile, over 8 years), and days with commits are longer.
- **Silences are playable zones**, at the owner's request (2026-12-29): he wanted more play time where there are few commits. Floating islands replace the short flights, so blank days have map again, but it looks different from commits. A clean run of his profile takes about 4 minutes in the side view and 2 in third person.
- **The view can't be chosen** and swaps every quarter, at the owner's request. A quarter lasts about 15 s in the side view and 4 s in third person when there are no fights.
- **The owner likes the side view as it is.** Third person was added next to it, not in its place.
- **No clip mode.** It was built and removed on 2026-12-29: the owner will make the video for X with Remotion.
- **No comments in the code**, at the owner's request (2026-12-29). The notes that matter are in `AGENTS.md`.
- **MIT license**, chosen by the owner on 2026-12-29.
- **One HTML file without a build step**, so it can be uploaded to GitHub Pages directly.
- **Bundled history** for `moiseshernandez26` (`SAVED` in `index.html`), a snapshot from 2026-12-29. It is used only when the API can't be reached. The deployed page works with the live API, so it can be deleted when the owner agrees (the tests use it).

## Next steps

Agree the order with the owner.

1. **Video for the post**, made with Remotion, outside the game code.
2. **Boss on your best day.** When the player reaches the day with most contributions in the whole history (for the owner, 2022-05-14 with 39), a short fight. Needs a tutorial hint, a bot that can win, and tests.
3. **Final scene** on reaching the first commit. Today it is only a panel.
4. **Share card.** A 1200x675 PNG with username, score, year reached and mini board.
5. **Colour consistency.** In 3D a lighter block means more commits; on the board a darker cell does. Pick one.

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
