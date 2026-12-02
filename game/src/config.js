// Lulu's Orange Catch — tuning numbers, all in one place.
// Canvas is a fixed logical size; the renderer scales it to the window.
export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 640;

export const GROUND_Y = 560;
export const LULU_WIDTH = 116;
export const LULU_HEIGHT = 72;
export const LULU_SPEED = 560; // pixels per second
export const LULU_START_LIVES = 3;

export const STEP = 1 / 60; // fixed simulation step, seconds

export const POINTS_ORANGE = 10;
export const POINTS_GOLDEN = 25;
export const COMBO_EVERY = 3; // catches in a row without a miss
export const COMBO_BONUS = 15;
export const CATCHES_PER_WAVE = 12;

export const SPAWN_START = 0.95; // seconds between drops, wave 1
export const SPAWN_MIN = 0.34;
export const FALL_START = 170; // pixels per second, wave 1
export const FALL_PER_WAVE = 26;

export const BEST_KEY = 'lulus-orange-catch-best';
