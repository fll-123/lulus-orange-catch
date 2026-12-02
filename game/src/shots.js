// Staging for screenshots: ?shot=start | play | over paints one fixed,
// readable scene of the game's own code (seeded, so it is the same every
// time) instead of running the loop. The cover is the title screen.

import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

// A few drops placed by hand so the play shot reads busy at a glance:
// the scene is still the game's own rendering, just staged mid-action.
function scatterDrops(state, specs) {
  for (const [x, y, kind] of specs) {
    state.items.push({
      kind,
      x,
      y,
      radius: kind === 'golden' ? 17 : 19,
      speed: 200,
      wobble: 0,
      wobbleSpeed: 1,
    });
  }
}

export function stageShot(name, world, effects) {
  world.reset();
  const state = world.state;

  if (name === 'start') {
    // Title demo: a few oranges already falling over the orchard.
    for (let i = 0; i < 120; i += 1) world.step(STEP, 0, null, true);
    state.score = 0;
    state.lives = 3;
    state.wave = 1;
    return { screen: SCREEN_TITLE, best: 0 };
  }

  if (name === 'over') {
    // A finished run: a big score, wave 4, no lives left.
    state.score = 520;
    state.wave = 4;
    state.lives = 0;
    state.catches = 41;
    for (let i = 0; i < 60; i += 1) world.step(STEP, 0, null, true);
    state.score = 520;
    state.wave = 4;
    state.lives = 0;
    return { screen: SCREEN_OVER, best: 520 };
  }

  // play: deep into wave 3, fever lit, combo running, score on the board.
  state.score = 265;
  state.wave = 3;
  state.catches = 27;
  state.combo = 6;
  state.fever = 5.2;
  state.lives = 3;
  state.message = 'FEVER! x2 POINTS';
  state.messageTime = 99;
  for (let i = 0; i < 260; i += 1) world.step(STEP, 0, null, true);
  state.score = 265;
  state.wave = 3;
  state.lives = 3;
  state.fever = 5.2;
  state.combo = 6;
  scatterDrops(state, [
    [180, 150, 'orange'],
    [330, 260, 'golden'],
    [520, 120, 'orange'],
    [700, 300, 'orange'],
    [840, 180, 'rotten'],
    [120, 380, 'orange'],
  ]);
  if (effects) {
    effects.burst(state.luluX, 470, 'golden');
    effects.popup(state.luluX - 60, 420, '+25', '#ffd94d');
    effects.popup(state.luluX + 70, 400, '+10');
    effects.popup(state.luluX, 360, 'FEVER! x2', '#ffd94d');
  }
  return { screen: SCREEN_PLAY, best: 265 };
}

export { EVENT_OVER };
