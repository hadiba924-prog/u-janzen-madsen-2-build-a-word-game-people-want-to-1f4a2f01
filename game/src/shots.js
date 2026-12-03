// The screenshot scenes behind ?shot=start|play|round|end. Each one plays
// the real rules forward from a fresh game for a fixed number of steps,
// steered by a simple autopilot that types the round's own rhymes, so the
// frame is what a short game really looks like and the same seed always
// gives the same frame.
import { STEP } from './config.js';
import {
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_ROUND,
  SCREEN_TITLE,
  nextRound,
  startGame,
  step,
  submitGuess,
} from './state.js';
import { rhymesOf } from './words.js';

/** Type one rhyme from the round's own family, exactly as a player would. */
function typeRhyme(state, word) {
  state.guess = word;
  submitGuess(state);
}

/** Step the game forward `seconds` of play, typing `words` on a schedule. */
function playFor(state, seconds, words, gap) {
  let elapsed = 0;
  let nextAt = gap;
  let index = 0;
  while (elapsed < seconds && state.screen === SCREEN_PLAY) {
    if (index < words.length && elapsed >= nextAt) {
      typeRhyme(state, words[index]);
      index += 1;
      nextAt += gap;
    }
    step(state, STEP);
    elapsed += STEP;
  }
}

/** Play one whole round to the clock: every rhyme, then the timer runs out. */
function playRoundOut(state) {
  const words = rhymesOf(state.family).slice();
  let elapsed = 0;
  let nextAt = 1;
  let index = 0;
  while (state.screen === SCREEN_PLAY) {
    if (index < words.length && elapsed >= nextAt) {
      typeRhyme(state, words[index]);
      index += 1;
      nextAt += 1;
    }
    step(state, STEP);
    elapsed += STEP;
  }
}

/**
 * Set `state` to the named scene (start, play, round or end; any other
 * name is start) and return the screen to draw.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'round' && name !== 'end') {
    // Title screen: a few seconds of the echo rings drifting.
    state.screen = SCREEN_TITLE;
    for (let i = 0; i < 3 / STEP; i += 1) step(state, STEP);
    return { screen: SCREEN_TITLE };
  }
  startGame(state);
  if (name === 'play') {
    // Round 1, five rhymes in, chain 5, about half the clock left.
    playFor(state, 12.5, rhymesOf(state.family).slice(0, 5), 2);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'round') {
    playRoundOut(state);
    return { screen: SCREEN_ROUND };
  }
  // end: all five rounds, every rhyme, every clock run out.
  for (let round = 1; round <= 5; round += 1) {
    playRoundOut(state);
    if (state.screen === SCREEN_ROUND) nextRound(state);
  }
  return { screen: SCREEN_OVER };
}
