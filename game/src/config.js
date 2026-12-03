// ECHO RHYME's numbers: the field, the clock, the scoring and the look.
// One place for every constant the other files share, so a tweak lands
// everywhere at once.
export const STEP = 1 / 60;
export const FIELD = { width: 1280, height: 480 };

/** Rounds in a full game; each round rhymes with a different family. */
export const ROUNDS = 5;
/** Seconds on the clock each round. */
export const ROUND_SECONDS = 25;
/** Hints a player may spend in one round. */
export const HINTS_PER_ROUND = 2;
/** Points for one rhyme before the chain multiplier. */
export const BASE_POINTS = 10;
/** Longest a typed guess may be. */
export const MAX_GUESS = 12;

/**
 * The chain multiplier: the longer the unbroken run of rhymes, the more
 * each new rhyme is worth. Chain 0-2 pays x1, 3-4 pays x2, 5-7 pays x3,
 * 8 and up pays x4.
 */
export function multiplierFor(chain) {
  if (chain >= 8) return 4;
  if (chain >= 5) return 3;
  if (chain >= 3) return 2;
  return 1;
}

/** The rank title a total score earns at the end of a game. */
export function rankFor(total) {
  if (total >= 750) return 'ECHO MASTER';
  if (total >= 550) return 'CHAIN CHAMPION';
  if (total >= 350) return 'RHYME RANGER';
  if (total >= 150) return 'ECHO APPRENTICE';
  return 'RHYME ROOKIE';
}

export const BEST_KEY = 'echo-rhyme-best';

/** The palette: an echo at night — deep indigo, cyan rings, amber words. */
export const COLORS = {
  bgTop: '#1c1445',
  bgBottom: '#100b28',
  panel: '#241b52',
  panelEdge: '#3d2f7d',
  ink: '#f5f1ff',
  dim: '#b9aee8',
  faint: '#7d72b3',
  seed: '#ffc94d',
  good: '#7dff9b',
  bad: '#ff7d7d',
  ring: '#5ee6ff',
  ring2: '#b48cff',
  bar: '#5ee6ff',
  barLow: '#ff7d7d',
  button: '#ffc94d',
  buttonInk: '#241505',
};
