/** Minimum tick interval — the fastest the snake can move. */
export const MIN_TICK_INTERVAL_MS = 50;

/** How many ms to remove from the tick interval each time the snake eats a fruit. */
export const SPEED_INCREMENT_MS = 5;

/** How many ticks before the regular fruit starts flashing as a warning. */
export const FRUIT_WARNING_TICKS = 15;

/** How many ticks a bonus fruit stays on the board before it expires. */
export const BONUS_FRUIT_EXPIRY_TICKS = 20;

/** How many ticks before the bonus fruit starts flashing as a warning. */
export const BONUS_FRUIT_WARNING_TICKS = 8;

/** Probability (0–1) that a bonus fruit spawns after the snake eats a regular fruit. */
export const BONUS_FRUIT_SPAWN_CHANCE = 0.35;

/** Score awarded for collecting the bonus (gold) fruit. */
export const BONUS_FRUIT_SCORE = 3;

/** localStorage key used to persist the all-time high score. */
export const HIGH_SCORE_KEY = 'snake-high-score';
