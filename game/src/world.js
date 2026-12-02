// The world: Lulu, the falling fruit and stones, the score, the combo,
// the waves and the lives. Pure simulation — no canvas, no audio here,
// so the rules can be read (and tested) on their own.
//
// Rules, in one place:
// - Catch a good orange: +10. Catch a golden orange: +25.
// - Every 3rd catch in a row without a miss pays a +15 combo bonus.
// - Every 6th catch in a row lights FEVER for 6 seconds: every point
//   doubles while it lasts. One miss ends the streak and the fever.
// - Shift (or a double-tap of an arrow key) dashes Lulu sideways to
//   rescue a far orange; 1.2 s cooldown.
// - A rotten orange or a stone that hits Lulu costs 1 life.
// - A good orange that falls past Lulu costs 1 life.
// - 12 catches raise the wave: drops fall faster and come closer together.
// - From wave 3 the trees sometimes shake loose a fruit rain: three
//   drops at once.
// - 0 lives ends the game.

import {
  CATCHES_PER_WAVE,
  COMBO_BONUS,
  COMBO_EVERY,
  DASH_COOLDOWN,
  DASH_SECONDS,
  DASH_SPEED,
  FALL_PER_WAVE,
  FALL_START,
  FEVER_EVERY,
  FEVER_SECONDS,
  GROUND_Y,
  LULU_HEIGHT,
  LULU_SPEED,
  LULU_START_LIVES,
  LULU_WIDTH,
  POINTS_GOLDEN,
  POINTS_ORANGE,
  SPAWN_MIN,
  SPAWN_START,
  VIEW_WIDTH,
} from './config.js';

export const EVENT_CATCH = 1;
export const EVENT_GOLDEN = 2;
export const EVENT_COMBO = 4;
export const EVENT_BAD = 8;
export const EVENT_MISS = 16;
export const EVENT_OVER = 32;
export const EVENT_WAVE = 64;
export const EVENT_FEVER = 128;
export const EVENT_DASH = 256;

const KIND_ORANGE = 'orange';
const KIND_GOLDEN = 'golden';
const KIND_ROTTEN = 'rotten';
const KIND_STONE = 'stone';

function rollKind(random) {
  const roll = random.next();
  if (roll < 0.62) return KIND_ORANGE;
  if (roll < 0.74) return KIND_GOLDEN;
  if (roll < 0.88) return KIND_ROTTEN;
  return KIND_STONE;
}

function fallSpeed(wave, random) {
  return FALL_START + (wave - 1) * FALL_PER_WAVE + random.range(-14, 26);
}

function spawnGap(wave, random) {
  return Math.max(SPAWN_MIN, SPAWN_START - (wave - 1) * 0.09) * random.range(0.85, 1.15);
}

export function createWorld(random) {
  const state = {
    luluX: VIEW_WIDTH / 2,
    items: [],
    score: 0,
    best: 0,
    lives: LULU_START_LIVES,
    wave: 1,
    catches: 0,
    combo: 0,
    fever: 0, // seconds of double points left
    dashUntil: 0, // world time until the dash burst ends
    dashReadyAt: 0, // world time when the next dash is allowed
    squash: 0, // seconds of catch squash left (the renderer reads this)
    shake: 0, // seconds of screen shake left after a bad hit
    message: '',
    messageTime: 0,
    time: 0,
  };
  let spawnIn = 0.6;

  function reset() {
    state.luluX = VIEW_WIDTH / 2;
    state.items = [];
    state.score = 0;
    state.lives = LULU_START_LIVES;
    state.wave = 1;
    state.catches = 0;
    state.combo = 0;
    state.fever = 0;
    state.dashUntil = 0;
    state.dashReadyAt = 0;
    state.squash = 0;
    state.shake = 0;
    state.message = '';
    state.messageTime = 0;
    state.time = 0;
    spawnIn = 0.6;
  }

  function spawn() {
    const kind = rollKind(random);
    const radius = kind === KIND_STONE ? 15 : kind === KIND_GOLDEN ? 17 : 19;
    state.items.push({
      kind,
      x: random.range(40, VIEW_WIDTH - 40),
      y: -30,
      radius,
      speed: fallSpeed(state.wave, random),
      wobble: random.range(0, Math.PI * 2),
      wobbleSpeed: random.range(0.8, 2.2),
    });
  }

  function flash(text) {
    state.message = text;
    state.messageTime = 1.4;
  }

  function loseLife() {
    state.lives -= 1;
    state.combo = 0;
    state.fever = 0;
    if (state.lives <= 0) return EVENT_OVER;
    return 0;
  }

  // Advance the world one fixed step. `move` is -1/0/+1 from the keys;
  // `mouseX` (or null) glides Lulu toward the pointer instead; `dash` is
  // a one-shot dash request for this step. `attract` runs the title-screen
  // demo: Lulu drifts, nothing can hurt her.
  function step(dt, move, mouseX, attract, dash) {
    let events = 0;
    state.time += dt;
    if (state.messageTime > 0) state.messageTime -= dt;
    if (state.fever > 0) state.fever = Math.max(0, state.fever - dt);
    if (state.squash > 0) state.squash = Math.max(0, state.squash - dt);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);

    if (dash && state.time >= state.dashReadyAt) {
      state.dashUntil = state.time + DASH_SECONDS;
      state.dashReadyAt = state.time + DASH_COOLDOWN;
      events |= EVENT_DASH;
    }
    const dashing = state.time < state.dashUntil;
    const speed = dashing ? DASH_SPEED : LULU_SPEED;

    if (mouseX !== null && mouseX !== undefined) {
      const target = Math.max(LULU_WIDTH / 2, Math.min(VIEW_WIDTH - LULU_WIDTH / 2, mouseX));
      const delta = target - state.luluX;
      state.luluX += Math.max(-speed * dt, Math.min(speed * dt, delta));
    } else if (move !== 0) {
      state.luluX += move * speed * dt;
    }
    state.luluX = Math.max(LULU_WIDTH / 2, Math.min(VIEW_WIDTH - LULU_WIDTH / 2, state.luluX));

    spawnIn -= dt;
    if (spawnIn <= 0) {
      spawn();
      // From wave 3 the trees sometimes shake loose a fruit rain.
      if (state.wave >= 3 && random.next() < 0.18) {
        spawn();
        spawn();
      }
      spawnIn = spawnGap(state.wave, random) * (state.fever > 0 ? 0.85 : 1);
    }

    const catchTop = GROUND_Y - LULU_HEIGHT - 6;
    const catchBottom = GROUND_Y + 8;
    const half = LULU_WIDTH / 2 + 6;
    for (let i = state.items.length - 1; i >= 0; i -= 1) {
      const item = state.items[i];
      item.y += item.speed * dt;
      item.wobble += item.wobbleSpeed * dt;
      item.x += Math.sin(item.wobble) * 14 * dt;

      const caught = item.y + item.radius >= catchTop && item.y - item.radius <= catchBottom
        && Math.abs(item.x - state.luluX) <= half;
      if (caught) {
        state.items.splice(i, 1);
        if (item.kind === KIND_ORANGE || item.kind === KIND_GOLDEN) {
          const fever = state.fever > 0;
          const points = (item.kind === KIND_GOLDEN ? POINTS_GOLDEN : POINTS_ORANGE) * (fever ? 2 : 1);
          state.score += points;
          state.catches += 1;
          state.combo += 1;
          state.squash = 0.18;
          events |= item.kind === KIND_GOLDEN ? EVENT_GOLDEN : EVENT_CATCH;
          if (state.combo % COMBO_EVERY === 0) {
            state.score += COMBO_BONUS * (fever ? 2 : 1);
            flash(`COMBO x${state.combo}! +${COMBO_BONUS * (fever ? 2 : 1)}`);
            events |= EVENT_COMBO;
          }
          if (state.combo % FEVER_EVERY === 0) {
            state.fever = FEVER_SECONDS;
            flash('FEVER! x2 POINTS');
            events |= EVENT_FEVER;
          }
          if (state.catches % CATCHES_PER_WAVE === 0) {
            state.wave += 1;
            flash(`WAVE ${state.wave} — FASTER!`);
            events |= EVENT_WAVE;
          }
        } else if (!attract) {
          events |= EVENT_BAD;
          state.shake = 0.25;
          flash(item.kind === KIND_ROTTEN ? 'ROTTEN ORANGE!' : 'OUCH — STONE!');
          events |= loseLife();
        }
        continue;
      }

      if (item.y - item.radius > GROUND_Y + 30) {
        state.items.splice(i, 1);
        if ((item.kind === KIND_ORANGE || item.kind === KIND_GOLDEN) && !attract) {
          events |= EVENT_MISS;
          state.shake = 0.25;
          flash('MISSED A GOOD ORANGE!');
          events |= loseLife();
        }
      }
    }
    return events;
  }

  return { state, reset, step };
}
