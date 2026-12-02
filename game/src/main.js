// Boot and the one loop for Lulu's Orange Catch. Input is read every
// frame, the world advances in fixed 1/60 s steps (several in a slow frame,
// none in a fast one), and the renderer paints what is there. The game moves
// between four screens: title, play, paused and game over.
//
// ?seed=N fixes the falling pattern. ?shot=start|play|over (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BAD, EVENT_CATCH, EVENT_COMBO, EVENT_DASH, EVENT_FEVER, EVENT_GOLDEN, EVENT_MISS, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createSound } from './sound.js';
import { createEffects } from './effects.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();
const effects = createEffects();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world, effects);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, false, effects);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let hurtUntil = 0;

  // Screen readers (and anyone watching the page's text) hear the screen changes and each hit.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    sound.unlock();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. 3 lives.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    sound.gameOver();
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Game over. Final score ${world.state.score}. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_RESTART && (screen === SCREEN_PLAY || screen === SCREEN_OVER || screen === SCREEN_PAUSED)) {
      startGame();
      return;
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function playSoundFor(events) {
    if (events & EVENT_GOLDEN) sound.catchGolden();
    else if (events & EVENT_CATCH) sound.catchOrange();
    if (events & EVENT_COMBO) sound.combo();
    if (events & EVENT_FEVER) sound.fever();
    if (events & EVENT_DASH) sound.dash();
    if (events & EVENT_BAD) sound.badHit();
    if (events & EVENT_MISS) sound.miss();
  }

  // Turn world events into visible juice at Lulu's basket.
  function showEffectsFor(events, feverWasOn) {
    const x = world.state.luluX;
    const y = 470;
    if (events & EVENT_GOLDEN) {
      effects.burst(x, y, 'golden');
      effects.popup(x, y - 40, feverWasOn ? '+50' : '+25', '#ffd94d');
    } else if (events & EVENT_CATCH) {
      effects.burst(x, y, 'orange');
      effects.popup(x, y - 40, feverWasOn ? '+20' : '+10');
    }
    if (events & EVENT_FEVER) {
      effects.burst(x, y, 'golden');
      effects.popup(x, y - 80, 'FEVER! x2', '#ffd94d');
    }
    if (events & EVENT_DASH) effects.dust(x, 560);
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, 0, null, true);
      return;
    }
    const feverWasOn = world.state.fever > 0;
    const events = world.step(STEP, input.direction(), input.mouseX(), false, input.dashPressed());
    if (events & (EVENT_BAD | EVENT_MISS)) hurtUntil = performance.now() + 220;
    playSoundFor(events);
    showEffectsFor(events, feverWasOn);
    if (events & EVENT_OVER) endGame();
    else if (events & EVENT_BAD) announce(`Hit. ${world.state.lives} ${world.state.lives === 1 ? 'life' : 'lives'} left.`);
    else if (events & EVENT_MISS) announce(`Missed one. ${world.state.lives} ${world.state.lives === 1 ? 'life' : 'lives'} left.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const frameDt = Math.min((now - last) / 1000, MAX_FRAME);
    accumulator += frameDt;
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
      effects.update(frameDt);
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, now < hurtUntil, effects);
  }

  // Leaving the tab pauses a running game rather than letting fruit fall unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce("Lulu's Orange Catch. Press Space or click to start.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
