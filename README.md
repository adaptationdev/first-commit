# First Commit

**Play it: https://adaptationdev.github.io/first-commit/**. Add `?user=YOUR_USER` to run your own history.

Run your GitHub history backwards, from today to your first commit, while a dark tide chases you.

- **Your data is the level.** Busy days are ground, empty days are gaps, short breaks are flights.
- **Long silences fight back.** Two weeks or more without commits is a mini boss. Beat it to fly to your next contribution.
- **Two views that swap every quarter.** A side-scroller, and a third-person run over your real contribution matrix: 7 lanes, one per weekday.
- **English by default, Spanish in the settings**, with volume control, a playable tutorial, and an autoplay bot.
- **No backend, login or API key.** Music and effects are synthesised in the browser.

## Run it

Needs Node 20 or later.

```bash
npm start
```

Open http://localhost:5173, or go straight to a profile: http://localhost:5173/?user=YOUR_USER

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Jump | Space or ↑ | Tap |
| Higher jump, or fly | Hold Space | Hold |
| Change lane (third person) | ← → | Swipe |
| Pause menu (resume, restart, settings, exit) | Esc or P | Settings button |
| Mute | M | Sound button |
| Language and volume | | Settings button |

## Test it

```bash
npm install
npm run test:install
npm test
```

## Publish on GitHub Pages

1. Push this folder to a public repository.
2. In **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. Open `https://YOUR_USER.github.io/first-commit/?user=YOUR_USER`.

## Data

Contribution history comes from the public [github-contributions-api](https://github.com/grubersjoe/github-contributions-api). If it can't be reached, the menu lets you paste the history by hand.

Not affiliated with GitHub.

## License

[MIT](LICENSE)
