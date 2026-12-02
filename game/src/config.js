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

// Fever: every 6th catch in a row lights a 6-second fever — every point
// doubles and drops come a little faster. Risk pays: fever is the fastest
// way to a big score, but one miss ends the streak.
export const FEVER_EVERY = 6;
export const FEVER_SECONDS = 6;

// Dash: Shift (or a double-tap of an arrow key) bursts Lulu sideways for
// a split second to rescue a far orange. 1.2 s cooldown.
export const DASH_SPEED = 1250; // pixels per second while dashing
export const DASH_SECONDS = 0.18;
export const DASH_COOLDOWN = 1.2;

// Wave 3 and up: every so often the trees shake loose a fruit rain —
// three drops at once, so the screen stays busy when it matters.

export const SPAWN_START = 0.95; // seconds between drops, wave 1
export const SPAWN_MIN = 0.34;
export const FALL_START = 170; // pixels per second, wave 1
export const FALL_PER_WAVE = 26;

export const BEST_KEY = 'lulus-orange-catch-best';
