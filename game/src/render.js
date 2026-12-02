// Everything the player sees: the orchard, Lulu the capybara, the falling
// fruit and stones, the HUD (score top centre, hearts top right, wave
// top left) and the title / pause / game-over screens. Canvas 2D only,
// every sprite drawn in code — no image files.

import { FEVER_SECONDS, GROUND_Y, LULU_HEIGHT, LULU_WIDTH, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const GOLD = '#f7c531';
const GOLD_DARK = '#e8a91c';
const ORANGE = '#ff8d12';
const ORANGE_DARK = '#e06f00';
const CREAM = '#fff3c4';
const INK = '#3a2a12';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawOrchard(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, '#7ec8f2');
  sky.addColorStop(0.55, '#bfe8a8');
  sky.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // Distant hills, so the sky is not one flat gradient.
  ctx.fillStyle = '#a5d98e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(180, 380, 380, 460);
  ctx.quadraticCurveTo(560, 530, 760, 450);
  ctx.quadraticCurveTo(880, 410, VIEW_WIDTH, 470);
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8ccb76';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(240, 440, 480, 500);
  ctx.quadraticCurveTo(720, 545, VIEW_WIDTH, 495);
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Sun with a slow pulse.
  ctx.fillStyle = '#fff176';
  ctx.beginPath();
  ctx.arc(830, 86, 44 + Math.sin(time * 1.4) * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffdf3d';
  ctx.beginPath();
  ctx.arc(830, 86, 34, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [base, y, size] of [[120, 90, 46], [420, 60, 36], [660, 130, 40]]) {
    const x = ((base + time * 12) % (VIEW_WIDTH + 200)) - 100;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.arc(x + size * 0.9, y + 6, size * 0.7, 0, Math.PI * 2);
    ctx.arc(x - size * 0.9, y + 8, size * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orange trees framing the playfield.
  drawTree(ctx, 52, GROUND_Y, 92);
  drawTree(ctx, VIEW_WIDTH - 52, GROUND_Y, 104);
  drawTree(ctx, 150, GROUND_Y + 6, 62);

  // Grass strip Lulu runs on.
  ctx.fillStyle = '#5da24a';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = '#6fb457';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
  ctx.fillStyle = '#4c8a3c';
  for (let x = 14; x < VIEW_WIDTH; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 34);
    ctx.lineTo(x + 5, GROUND_Y + 18);
    ctx.lineTo(x + 10, GROUND_Y + 34);
    ctx.fill();
  }

  // Wildflowers along the grass, and two butterflies drifting by.
  const flowers = [[90, 606, '#ff8fb3'], [210, 622, '#ffffff'], [330, 604, '#ffd94d'], [560, 620, '#ff8fb3'], [700, 606, '#ffffff'], [820, 622, '#ffd94d'], [905, 604, '#ff8fb3']];
  for (const [fx, fy, color] of flowers) {
    ctx.fillStyle = color;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffdf3d';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [base, y, speed, color] of [[300, 220, 26, '#ff9ecf'], [640, 170, 19, '#b79cff']]) {
    const bx = ((base + time * speed) % (VIEW_WIDTH + 120)) - 60;
    const by = y + Math.sin(time * 2.1 + base) * 14;
    const flap = Math.sin(time * 14 + base) * 0.7;
    ctx.fillStyle = color;
    ctx.save();
    ctx.translate(bx, by);
    ctx.beginPath();
    ctx.ellipse(-5, 0, 6, 4 + flap * 2, -0.5, 0, Math.PI * 2);
    ctx.ellipse(5, 0, 6, 4 + flap * 2, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTree(ctx, x, baseY, size) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 9, baseY - size * 0.55, 18, size * 0.55);
  ctx.fillStyle = '#3f8f3a';
  ctx.beginPath();
  ctx.arc(x, baseY - size * 0.75, size * 0.5, 0, Math.PI * 2);
  ctx.arc(x - size * 0.32, baseY - size * 0.5, size * 0.36, 0, Math.PI * 2);
  ctx.arc(x + size * 0.32, baseY - size * 0.5, size * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ORANGE;
  for (const [dx, dy] of [[-18, -62], [14, -78], [2, -48], [-30, -40]]) {
    ctx.beginPath();
    ctx.arc(x + (dx * size) / 92, baseY + (dy * size) / 92, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLulu(ctx, x, time, hurt, squash, fever) {
  const top = GROUND_Y - LULU_HEIGHT;
  const bob = Math.sin(time * 6) * 2;
  const blink = (time % 3.4) < 0.14;
  ctx.save();
  ctx.translate(x, top + bob);
  if (hurt) ctx.globalAlpha = 0.55;

  // Fever glow: a warm gold halo while double points are on.
  if (fever) {
    const glow = ctx.createRadialGradient(0, 36, 10, 0, 36, 100);
    glow.addColorStop(0, 'rgba(255, 215, 0, 0.55)');
    glow.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 36, 100, 0, Math.PI * 2);
    ctx.fill();
  }

  // Catch squash: Lulu squashes down on a catch, then springs back.
  const squashAmount = squash > 0 ? squash / 0.18 : 0;
  ctx.translate(0, LULU_HEIGHT);
  ctx.scale(1 + 0.16 * squashAmount, 1 - 0.2 * squashAmount);
  ctx.translate(0, -LULU_HEIGHT);

  // Feet.
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.ellipse(-34, LULU_HEIGHT - 6, 16, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(34, LULU_HEIGHT - 6, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body: a chubby golden capybara.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.ellipse(0, LULU_HEIGHT - 34, LULU_WIDTH / 2, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.ellipse(0, LULU_HEIGHT - 22, 34, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = GOLD_DARK;
  ctx.beginPath();
  ctx.ellipse(-LULU_WIDTH / 2 + 12, LULU_HEIGHT - 44, 12, 20, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Pointed ears.
  ctx.fillStyle = GOLD_DARK;
  ctx.beginPath();
  ctx.moveTo(-42, 8);
  ctx.lineTo(-30, -14);
  ctx.lineTo(-18, 8);
  ctx.closePath();
  ctx.moveTo(42, 8);
  ctx.lineTo(30, -14);
  ctx.lineTo(18, 8);
  ctx.closePath();
  ctx.fill();

  // Head, muzzle, bead eyes, nose, smile.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.ellipse(0, 18, 40, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f9d976';
  ctx.beginPath();
  ctx.ellipse(0, 28, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  if (blink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, 14); ctx.lineTo(-10, 14);
    ctx.moveTo(10, 14); ctx.lineTo(18, 14);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(-14, 14, 4.5, 0, Math.PI * 2);
    ctx.arc(14, 14, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-12.5, 12.5, 1.6, 0, Math.PI * 2);
    ctx.arc(15.5, 12.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath();
  ctx.ellipse(0, 26, 6, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6, 33, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.arc(6, 33, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // The orange on her head, with a green stem.
  ctx.fillStyle = ORANGE;
  ctx.beginPath();
  ctx.arc(0, -8, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ORANGE_DARK;
  ctx.beginPath();
  ctx.arc(-4, -12, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3f8f3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.quadraticCurveTo(4, -28, 10, -28);
  ctx.stroke();
  ctx.fillStyle = '#4da34a';
  ctx.beginPath();
  ctx.ellipse(10, -26, 8, 4, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawItem(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  if (item.kind === 'orange' || item.kind === 'golden') {
    if (item.kind === 'golden') {
      ctx.fillStyle = 'rgba(255,215,0,0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, item.radius + 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = item.kind === 'golden' ? '#ffc93d' : ORANGE;
    ctx.beginPath();
    ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-6, -7, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f8f3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -item.radius);
    ctx.quadraticCurveTo(4, -item.radius - 8, 10, -item.radius - 7);
    ctx.stroke();
    ctx.fillStyle = '#4da34a';
    ctx.beginPath();
    ctx.ellipse(11, -item.radius - 6, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'rotten') {
    ctx.fillStyle = '#5c4a21';
    ctx.beginPath();
    ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d6b2f';
    ctx.beginPath();
    ctx.arc(-6, -6, 6, 0, Math.PI * 2);
    ctx.arc(8, 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1e08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 2); ctx.lineTo(8, 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#8d8d94';
    ctx.beginPath();
    ctx.moveTo(0, -item.radius);
    ctx.lineTo(item.radius, -4);
    ctx.lineTo(item.radius - 4, item.radius);
    ctx.lineTo(-item.radius + 2, item.radius - 2);
    ctx.lineTo(-item.radius, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e6e75';
    ctx.beginPath();
    ctx.arc(-4, -2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  roundRect(ctx, 0, 0, VIEW_WIDTH, 58, 0);
  ctx.fill();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`WAVE ${state.wave}`, 18, 30);

  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`SCORE  ${state.score}`, VIEW_WIDTH / 2, 30);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`BEST ${Math.max(state.best, state.score)}`, VIEW_WIDTH / 2, 52);

  // Lives as hearts in the top-right corner.
  ctx.textAlign = 'right';
  ctx.font = '26px system-ui, sans-serif';
  let hearts = '';
  for (let i = 0; i < 3; i += 1) hearts += i < state.lives ? '♥' : '♡';
  ctx.fillStyle = '#ff6b81';
  ctx.fillText(hearts, VIEW_WIDTH - 18, 30);

  // Fever meter: a gold bar draining under the HUD while x2 is on.
  if (state.fever > 0) {
    const barW = 220;
    const barX = VIEW_WIDTH / 2 - barW / 2;
    ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
    roundRect(ctx, barX - 3, 60, barW + 6, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, barX, 62, barW * (state.fever / FEVER_SECONDS), 8, 4);
    ctx.fill();
  }

  if (state.message && state.messageTime > 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillStyle = '#fff3c4';
    ctx.strokeStyle = 'rgba(58,42,18,0.8)';
    ctx.lineWidth = 5;
    ctx.strokeText(state.message, VIEW_WIDTH / 2, 96);
    ctx.fillText(state.message, VIEW_WIDTH / 2, 96);
  }
}

function drawPanel(ctx, title, lines, hint) {
  // The panel grows with its lines so the hint never overlaps the last line.
  const hintY = 258 + lines.length * 40 + 12;
  const panelTop = 130;
  const panelBottom = hintY + 48;
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = 'rgba(255, 248, 220, 0.97)';
  roundRect(ctx, VIEW_WIDTH / 2 - 330, panelTop, 660, panelBottom - panelTop, 22);
  ctx.fill();
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 5;
  roundRect(ctx, VIEW_WIDTH / 2 - 330, panelTop, 660, panelBottom - panelTop, 22);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText(title, VIEW_WIDTH / 2, 190);
  ctx.font = '24px system-ui, sans-serif';
  let y = 258;
  for (const line of lines) {
    ctx.fillText(line, VIEW_WIDTH / 2, y);
    y += 40;
  }
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = ORANGE_DARK;
  ctx.fillText(hint, VIEW_WIDTH / 2, hintY);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
    canvas.width = VIEW_WIDTH;
    canvas.height = VIEW_HEIGHT;
    canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
  }
  fit();
  window.addEventListener('resize', fit);

  function draw(state, screen, best, hurt, effects) {
    state.best = best;
    // A bad hit shakes the whole orchard for a split second.
    ctx.save();
    if (state.shake > 0) {
      const strength = state.shake / 0.25;
      ctx.translate((Math.random() - 0.5) * 10 * strength, (Math.random() - 0.5) * 8 * strength);
    }
    drawOrchard(ctx, state.time);
    for (const item of state.items) drawItem(ctx, item);
    drawLulu(ctx, state.luluX, state.time, hurt, state.squash, state.fever > 0);
    if (effects) effects.draw(ctx);
    ctx.restore();
    drawHud(ctx, state);

    if (screen === SCREEN_TITLE) {
      drawPanel(ctx, "LULU'S ORANGE CATCH", [
        'Move Lulu with ← → or A / D, or the mouse.',
        'Catch oranges: +10 · golden oranges: +25',
        '3 catches in a row: +15 combo · 6 in a row: FEVER x2!',
        'Shift or double-tap ← → to DASH for a far orange.',
        'Rotten oranges and stones cost a life.',
        'A good orange you let fall costs a life too!',
        '3 lives · 12 catches raise the wave.',
      ], 'Click or press Space to start');
    } else if (screen === SCREEN_PAUSED) {
      drawPanel(ctx, 'PAUSED', ['Take a breath, Lulu is waiting.'], 'Press P or Space to keep playing');
    } else if (screen === SCREEN_OVER) {
      drawPanel(ctx, 'GAME OVER', [
        `FINAL SCORE  ${state.score}`,
        `BEST  ${best}`,
        `You reached WAVE ${state.wave}`,
      ], 'Press R or click to play again');
    }
  }

  return { draw };
}
