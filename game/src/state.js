// ECHO RHYME's state: the screens, the rounds, the chain and the score.
// The game is one small state machine a person plays from start to finish:
// title -> five rounds of rhyming against the clock -> game over. Every
// guess is judged here, in the open, and every answer is explained.
import {
  BASE_POINTS,
  HINTS_PER_ROUND,
  ROUNDS,
  ROUND_SECONDS,
  multiplierFor,
  rankFor,
} from './config.js';
import { FAMILIES, rhymesOf, seedOf } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

export const EVENT_NONE = 0;
export const EVENT_RHYME = 1;
export const EVENT_DUD = 2;
export const EVENT_ROUND_END = 4;
export const EVENT_GAME_END = 8;

/** A fresh game, waiting on the title screen. */
export function createGame(random) {
  return {
    random,
    screen: SCREEN_TITLE,
    round: 1,
    familyOrder: [],
    family: FAMILIES[0],
    seed: 'cat',
    used: new Set(),
    found: [],
    chain: 0,
    bestChain: 0,
    score: 0,
    roundScore: 0,
    timeLeft: ROUND_SECONDS,
    guess: '',
    log: [],
    hintsLeft: HINTS_PER_ROUND,
    feedback: '',
    feedbackOk: true,
    feedbackTtl: 0,
    results: [],
    totalWords: 0,
    titleTime: 0,
    ringPulse: 0,
    newBest: false,
    pausedFrom: SCREEN_PLAY,
  };
}

/** Deal five different families and open round 1. */
export function startGame(state) {
  state.familyOrder = state.random.shuffle(FAMILIES.map((_, i) => i)).slice(0, ROUNDS);
  state.results = [];
  state.score = 0;
  state.bestChain = 0;
  state.totalWords = 0;
  state.round = 1;
  openRound(state);
}

/** Open `state.round`: a fresh seed, a fresh clock, a fresh chain. */
function openRound(state) {
  state.family = FAMILIES[state.familyOrder[state.round - 1]];
  state.seed = seedOf(state.family);
  state.used = new Set();
  state.found = [];
  state.chain = 0;
  state.roundScore = 0;
  state.timeLeft = ROUND_SECONDS;
  state.guess = '';
  state.log = [];
  state.hintsLeft = HINTS_PER_ROUND;
  state.feedback = `Round ${state.round}: rhyme with ${state.seed.toUpperCase()} — ${rhymesOf(state.family).length} rhymes are hiding!`;
  state.feedbackOk = true;
  state.feedbackTtl = 4;
  state.screen = SCREEN_PLAY;
}

/** A letter key lands in the guess box. */
export function typeChar(state, ch) {
  if (state.screen !== SCREEN_PLAY) return;
  if (state.guess.length >= 12) return;
  state.guess += ch;
}

/** Backspace takes the last letter back. */
export function eraseChar(state) {
  if (state.screen !== SCREEN_PLAY) return;
  state.guess = state.guess.slice(0, -1);
}

/** The player submits the guess box. Returns an event flag. */
export function submitGuess(state) {
  if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
  const word = state.guess.trim().toLowerCase();
  state.guess = '';
  if (word.length === 0) return EVENT_NONE;
  const fail = (note) => {
    state.chain = 0;
    state.feedback = note;
    state.feedbackOk = false;
    state.feedbackTtl = 3;
    // The log keeps the word and the mark; the full reason lives in the
    // feedback line above, so the log stays readable at a glance.
    state.log.unshift({ word, ok: false, note: '' });
    state.log = state.log.slice(0, 6);
    return EVENT_DUD;
  };
  if (!/^[a-z]+$/.test(word) || word.length < 2) return fail(`${word.toUpperCase()} is not a word — letters only.`);
  if (word === state.seed) return fail(`${word.toUpperCase()} is the seed word — rhyme WITH it!`);
  if (state.used.has(word)) return fail(`${word.toUpperCase()} already used — find another rhyme!`);
  if (!rhymesOf(state.family).includes(word)) {
    return fail(`${word.toUpperCase()} doesn't rhyme with ${state.seed.toUpperCase()}.`);
  }
  state.used.add(word);
  state.found.push(word);
  state.totalWords += 1;
  state.chain += 1;
  state.bestChain = Math.max(state.bestChain, state.chain);
  const mult = multiplierFor(state.chain);
  const points = BASE_POINTS * mult;
  state.score += points;
  state.roundScore += points;
  state.ringPulse = 1;
  state.feedback = `${word.toUpperCase()} rhymes! +${points}${mult > 1 ? ` (x${mult} chain)` : ''}`;
  state.feedbackOk = true;
  state.feedbackTtl = 3;
  state.log.unshift({ word, ok: true, note: `+${points}` });
  state.log = state.log.slice(0, 6);
  return EVENT_RHYME;
}

/** Spend one of the round's hints: the first letter and length of a rhyme still hiding. */
export function useHint(state) {
  if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
  const hidden = rhymesOf(state.family).filter((w) => !state.used.has(w));
  if (hidden.length === 0) {
    state.feedback = 'You found them all — nothing left to hint!';
    state.feedbackOk = true;
    state.feedbackTtl = 3;
    return EVENT_NONE;
  }
  if (state.hintsLeft <= 0) {
    state.feedback = 'No hints left this round.';
    state.feedbackOk = false;
    state.feedbackTtl = 3;
    return EVENT_NONE;
  }
  state.hintsLeft -= 1;
  const word = hidden[state.random.int(hidden.length)];
  state.feedback = `Hint: a rhyme starts with "${word[0].toUpperCase()}" and has ${word.length} letters.`;
  state.feedbackOk = true;
  state.feedbackTtl = 4;
  return EVENT_NONE;
}

/** Advance the clocks: the round timer, the feedback, the echo rings. */
export function step(state, dt) {
  state.titleTime += dt;
  if (state.ringPulse > 0) state.ringPulse = Math.max(0, state.ringPulse - dt * 1.2);
  if (state.feedbackTtl > 0) state.feedbackTtl = Math.max(0, state.feedbackTtl - dt);
  if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
  state.timeLeft -= dt;
  if (state.timeLeft > 0) return EVENT_NONE;
  state.timeLeft = 0;
  state.results.push({
    round: state.round,
    seed: state.seed,
    found: state.found.slice(),
    rhymes: rhymesOf(state.family).length,
    score: state.roundScore,
    bestChain: state.bestChain,
  });
  if (state.round >= ROUNDS) {
    state.screen = SCREEN_OVER;
    return EVENT_GAME_END;
  }
  state.screen = SCREEN_ROUND;
  return EVENT_ROUND_END;
}

/** The round-results screen hands over to the next round. */
export function nextRound(state) {
  if (state.screen !== SCREEN_ROUND) return;
  state.round += 1;
  openRound(state);
}

/** Back to the title screen from the game-over screen. */
export function toTitle(state) {
  state.screen = SCREEN_TITLE;
  state.feedback = '';
  state.feedbackTtl = 0;
}

/** The rank title the final total earns. */
export function finalRank(state) {
  return rankFor(state.score);
}
