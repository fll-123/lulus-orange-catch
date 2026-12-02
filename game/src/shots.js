// Staging for screenshots: ?shot=start | play | over paints one fixed,
// readable scene of the game's own code (seeded, so it is the same every
// time) instead of running the loop. The cover is the title screen.

import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  world.reset();
  const state = world.state;

  if (name === 'start') {
    // Title demo: a few oranges already falling over the orchard.
    for (let i = 0; i < 90; i += 1) world.step(STEP, 0, null, true);
    state.score = 0;
    state.lives = 3;
    state.wave = 1;
    return { screen: SCREEN_TITLE, best: 0 };
  }

  if (name === 'over') {
    // A finished run: a real score, wave 3, no lives left.
    state.score = 340;
    state.wave = 3;
    state.lives = 0;
    state.catches = 25;
    for (let i = 0; i < 60; i += 1) world.step(STEP, 0, null, true);
    state.score = 340;
    state.wave = 3;
    state.lives = 0;
    return { screen: SCREEN_OVER, best: 340 };
  }

  // play: mid-game, score on the board, combo message showing, wave 2.
  state.score = 85;
  state.wave = 2;
  state.catches = 13;
  state.combo = 3;
  state.lives = 2;
  state.message = 'COMBO x3! +15';
  state.messageTime = 99;
  for (let i = 0; i < 150; i += 1) world.step(STEP, 0, null, true);
  state.score = 85;
  state.wave = 2;
  state.lives = 2;
  return { screen: SCREEN_PLAY, best: 85 };
}

export { EVENT_OVER };
