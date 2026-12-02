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

  function press(action) {
    actions |= action;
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
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
