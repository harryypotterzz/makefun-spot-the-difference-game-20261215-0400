# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/harryypotterzz/makefun-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/harryypotterzz/makefun-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two lanterns, two pictures, and a handful of polite lies between them. Twin Lanterns is a
complete spot-the-difference game that runs offline in a desktop browser from its own files —
no network requests, no libraries, every scene drawn from code on canvas.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts        # then open http://localhost:8080
```

## The hunt

- **Six original scenes** — Harbor Dawn, Night Market, Coral Reef, Mountain Cabin,
  The Library and Garden Tea — each painted twice from the same code, with 8 to 12
  differences switched on in the twin panel only.
- **Differences hidden by design**: colours swapped, objects vanished, a cat that moved
  stalls, a turtle that swam forward, clock hands that jumped. Fair, but not obvious.
- **Satisfying marks**: every find rings both panels in gold with a numbered badge, a
  pop animation, a rising chime and a line in the found list naming what changed.
- **Time pressure you can feel**: a countdown per scene, a red pulsing timer under
  20 seconds, tick sounds in the last ten, and a 5-second penalty for a wrong click.
- **Hints that behave**: three per scene, each circling one hidden difference in a
  pulsing teal ring for a 40-point cost.
- **Score and streaks**: consecutive finds build a multiplier up to ×4, finishing early
  pays a time bonus, and each scene awards up to three stars.
- **Mouse and keyboard**: click either panel, or move the ring with arrow keys and mark
  with Enter; Tab switches panel, H hints, R restarts, 1–6 jump between scenes.
- Synthesized WebAudio chimes (mutable), progress bar, remaining-difference counter,
  mistake counter, and a win/lose overlay with next-scene flow.

## Layout

- `game/index.html` + `game/styles.css` — page and styling
- `game/src/scenes.js` — the six scene painters and their difference lists
- `game/src/game.js` — state, input, markers, timer, hints, scoring
- `game/src/audio.js` — synthesized sound effects
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game mid-hunt

Entered in the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
MIT licensed.
