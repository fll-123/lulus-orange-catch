# Lulu's Orange Catch

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/fll-123/lulus-orange-catch/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/fll-123/lulus-orange-catch/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game for the make.fun "Make the best arcade game" bounty.
Lulu is a chubby golden capybara with an orange on her head, standing under
her orange trees. Fruit falls from the sky — catch the good oranges before
they hit the grass.

## How to play

- **Move:** ← → or A / D, or move the mouse. Lulu follows in the same frame.
- **Catch a good orange:** +10 points. **Golden orange:** +25 points.
- **Combo:** every 3rd catch in a row without a miss pays a +15 bonus.
- **Fever:** every 6th catch in a row lights a 6-second fever — every point
  doubles while it lasts. One miss ends the streak and the fever.
- **Dash:** Shift, or double-tap ← →, bursts Lulu sideways to rescue a far
  orange (1.2 s cooldown).
- **Fruit rain:** from wave 3 the trees sometimes shake loose three drops
  at once.
- **Danger:** a rotten orange or a stone that hits Lulu costs 1 life — and so
  does a good orange you let fall past her. 3 lives.
- **Waves:** every 12 catches raises the wave; the fruit falls faster and
  comes closer together.
- **Start / restart:** click, tap, Space, or press R any time. P pauses.

## Sounds

Small WebAudio beeps synthesised in code (`game/src/sound.js`) — a bright
chirp for a catch, a two-note chime for a golden orange, a low buzz for a
bad hit. No audio files, no network requests, no external assets at all:
every sprite is drawn in canvas code.

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

Screenshot scenes: `?shot=start`, `?shot=play`, `?shot=over` (add `&seed=1`
for a fixed falling pattern).

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
