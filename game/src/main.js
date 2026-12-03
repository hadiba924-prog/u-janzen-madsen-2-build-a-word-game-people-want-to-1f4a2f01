// Boot and the one loop: input is read as it arrives, the game advances
// in fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between five screens: title, play, round results, game over and
// paused.
//
// ?seed=N fixes the family order. ?shot=start|play|round|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_DUD,
  EVENT_GAME_END,
  EVENT_RHYME,
  EVENT_ROUND_END,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_ROUND,
  SCREEN_TITLE,
  createGame,
  eraseChar,
  nextRound,
  startGame,
  step,
  submitGuess,
  typeChar,
  useHint,
} from './state.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { buttons, createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
// A handle for tests and the curious: the live game state, read-only in
// practice, never written by the page itself.
window.__echo = game;
const renderer = createRenderer(canvas);
const audio = createAudio();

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
    // Storage can be off (private windows): the best then lasts one visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  if (scene.screen === SCREEN_OVER) {
    game.newBest = game.score > readBest();
  }
  const best = scene.screen === SCREEN_OVER ? Math.max(readBest(), game.score) : readBest();
  let painted = 0;
  function paint() {
    renderer.draw(game, best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let lastWholeSecond = -1;

  // Screen readers (and anyone watching the page's text) hear the changes.
  function announce(message) {
    status.textContent = message;
  }

  function confirm() {
    if (game.screen === SCREEN_TITLE) {
      startGame(game);
      announce(`Round 1. Rhyme with ${game.seed.toUpperCase()}.`);
    } else if (game.screen === SCREEN_PLAY) {
      const ev = submitGuess(game);
      if (ev === EVENT_RHYME) audio.rhyme(game.chain);
      else if (ev === EVENT_DUD) audio.dud();
    } else if (game.screen === SCREEN_ROUND) {
      nextRound(game);
      announce(`Round ${game.round}. Rhyme with ${game.seed.toUpperCase()}.`);
    } else if (game.screen === SCREEN_OVER) {
      startGame(game);
      announce(`Round 1. Rhyme with ${game.seed.toUpperCase()}.`);
    } else if (game.screen === SCREEN_PAUSED) {
      game.screen = game.pausedFrom;
      announce('Playing.');
    }
  }

  function togglePause() {
    if (game.screen === SCREEN_PLAY) {
      game.pausedFrom = SCREEN_PLAY;
      game.screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (game.screen === SCREEN_PAUSED) {
      game.screen = game.pausedFrom;
      announce('Playing.');
    }
  }

  function clickAt(x, y) {
    const inside = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    if (inside(buttons.sound)) {
      announce(audio.toggleMute() ? 'Muted.' : 'Sound on.');
    } else if (game.screen === SCREEN_TITLE && inside(buttons.start)) confirm();
    else if (game.screen === SCREEN_ROUND && inside(buttons.next)) confirm();
    else if (game.screen === SCREEN_OVER && inside(buttons.again)) confirm();
  }

  createInput(canvas, {
    type: (ch) => typeChar(game, ch),
    erase: () => eraseChar(game),
    confirm: () => confirm(),
    pause: () => togglePause(),
    hint: () => useHint(game),
    click: (x, y) => clickAt(x, y),
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP && (game.screen === SCREEN_TITLE || game.screen === SCREEN_PLAY)) {
      const ev = step(game, STEP);
      if (ev & EVENT_ROUND_END) {
        audio.roundEnd();
        announce(`Round over. Round score ${game.roundScore}.`);
      } else if (ev & EVENT_GAME_END) {
        audio.gameEnd();
        game.newBest = game.score > best;
        if (game.newBest) {
          best = game.score;
          saveBest(best);
        }
        announce(`Game over. Score ${game.score}. Best ${best}.`);
      }
      accumulator -= STEP;
    }
    if (game.screen !== SCREEN_TITLE && game.screen !== SCREEN_PLAY) accumulator = 0;
    if (game.screen === SCREEN_PLAY) {
      const whole = Math.ceil(game.timeLeft);
      if (whole <= 5 && whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        audio.tick();
      }
    } else {
      lastWholeSecond = -1;
    }
    renderer.draw(game, best, audio.isMuted());
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.screen === SCREEN_PLAY) {
      game.pausedFrom = SCREEN_PLAY;
      game.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Echo Rhyme. Press Enter or click Start to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
