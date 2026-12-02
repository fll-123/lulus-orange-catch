// Keyboard, mouse and touch input. The game reads a direction every frame
// (-1 left, 0 still, +1 right) and consumes one-shot actions (confirm,
// pause, restart) so a held key never double-fires.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let mouseX = null;
  let mouseActive = false;
  let dashQueued = false;
  // Double-tap an arrow key to dash that way, same as Shift.
  let lastTap = { code: '', at: 0 };

  function press(action) {
    actions |= action;
  }

  function queueDash() {
    dashQueued = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      press(ACTION_CONFIRM);
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      press(ACTION_PAUSE);
    } else if (event.code === 'KeyR') {
      press(ACTION_RESTART);
    } else if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      queueDash();
    } else if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'KeyA' || event.code === 'KeyD') {
      const now = performance.now();
      if (lastTap.code === event.code && now - lastTap.at < 280) queueDash();
      lastTap = { code: event.code, at: now };
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  function pointToX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }

  canvas.addEventListener('pointermove', (event) => {
    mouseX = pointToX(event.clientX);
    mouseActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    mouseX = pointToX(event.clientX);
    mouseActive = true;
    press(ACTION_CONFIRM);
  });

  return {
    direction() {
      if (keys.has('ArrowLeft') || keys.has('KeyA')) return -1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) return 1;
      return 0;
    },
    mouseX() {
      return mouseActive ? mouseX : null;
    },
    // One-shot: true once per Shift press or arrow double-tap.
    dashPressed() {
      const queued = dashQueued;
      dashQueued = false;
      return queued;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
