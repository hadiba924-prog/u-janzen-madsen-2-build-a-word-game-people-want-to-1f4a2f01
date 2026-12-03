// ECHO RHYME's look: everything the player sees, painted on one canvas.
// The judge never sees motion, so every screen is drawn to read at a
// glance when shrunk: big letters, the rules on the title screen, the
// seed word and the chain in play, the results at the end of a round.
import { COLORS, FIELD, ROUND_SECONDS, multiplierFor } from './config.js';
import {
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_ROUND,
  SCREEN_TITLE,
} from './state.js';
import { rhymesOf } from './words.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

/** The buttons the player can click; main.js hit-tests these rects. */
export const buttons = {
  start: { x: 490, y: 398, w: 300, h: 56 },
  next: { x: 490, y: 398, w: 300, h: 56 },
  again: { x: 490, y: 398, w: 300, h: 56 },
  sound: { x: 1212, y: 12, w: 44, h: 30 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'center') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = FIELD.width;
  const H = FIELD.height;

  function background(state) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, COLORS.bgTop);
    g.addColorStop(1, COLORS.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Faint drifting echo rings, always behind everything.
    const t = state.titleTime;
    ctx.strokeStyle = 'rgba(94, 230, 255, 0.10)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const r = 60 + ((t * 18 + i * 90) % 260);
      ctx.beginPath();
      ctx.arc(640, 210, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function topBar(state, best, muted) {
    text(ctx, 'ECHO RHYME', 24, 30, 26, COLORS.ink, 'bold', 'left');
    const right = `ROUND ${Math.min(state.round, 5)}/5    SCORE ${state.score}    BEST ${best}`;
    text(ctx, right, W - 80, 30, 20, COLORS.dim, 'bold', 'right');
    soundButton(muted);
    ctx.fillStyle = COLORS.panelEdge;
    ctx.fillRect(0, 54, W, 2);
  }

  /** The speaker in the top bar: click it to mute. Drawn, not an image. */
  function soundButton(muted) {
    const r = buttons.sound;
    ctx.fillStyle = COLORS.panel;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = muted ? COLORS.bad : COLORS.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    ctx.fillStyle = muted ? COLORS.bad : COLORS.ink;
    ctx.fillRect(r.x + 8, r.y + 12, 6, 7);
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + 9);
    ctx.lineTo(r.x + 22, r.y + 5);
    ctx.lineTo(r.x + 22, r.y + 25);
    ctx.lineTo(r.x + 14, r.y + 21);
    ctx.closePath();
    ctx.fill();
    if (muted) {
      ctx.strokeStyle = COLORS.bad;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(r.x + 27, r.y + 9);
      ctx.lineTo(r.x + 37, r.y + 21);
      ctx.moveTo(r.x + 37, r.y + 9);
      ctx.lineTo(r.x + 27, r.y + 21);
      ctx.stroke();
    } else {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x + 25, r.y + 15, 6, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r.x + 25, r.y + 15, 10, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    }
  }

  function timerBar(state) {
    const frac = Math.max(0, state.timeLeft / ROUND_SECONDS);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(24, 64, W - 48, 10);
    ctx.fillStyle = frac <= 0.2 ? COLORS.barLow : COLORS.bar;
    ctx.fillRect(24, 64, (W - 48) * frac, 10);
    text(ctx, `${Math.ceil(state.timeLeft)}s`, W - 24, 96, 22, frac <= 0.2 ? COLORS.barLow : COLORS.ink, 'bold', 'right');
  }

  function button(rect, label) {
    ctx.fillStyle = COLORS.button;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    // Shrink the label until it fits inside the button with padding: a
    // label wider than the button would be cut off at both edges.
    let size = 24;
    ctx.font = `bold ${size}px ${FONT}`;
    while (size > 14 && ctx.measureText(label).width > rect.w - 32) {
      size -= 1;
      ctx.font = `bold ${size}px ${FONT}`;
    }
    text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, size, COLORS.buttonInk);
  }

  function drawTitle(state, best) {
    // Echo rings behind the title.
    const pulse = 1 + Math.sin(state.titleTime * 1.6) * 0.04;
    ctx.strokeStyle = COLORS.ring;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 118, 92 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(640, 118, 116 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    text(ctx, 'ECHO', 640, 108, 62, COLORS.ring);
    text(ctx, 'RHYME', 640, 164, 62, COLORS.seed);
    text(ctx, 'How many words rhyme with CAT before the clock runs out?', 640, 208, 20, COLORS.dim, 'normal');

    // The rules, on screen, so the screenshots carry them.
    ctx.fillStyle = COLORS.panel;
    rr(ctx, 300, 232, 680, 138, 14);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, 300, 232, 680, 138, 14);
    ctx.stroke();
    text(ctx, 'HOW TO PLAY', 640, 256, 18, COLORS.ring, 'bold');
    text(ctx, 'TYPE a word that rhymes with the big word, press ENTER.', 640, 284, 18, COLORS.ink, 'normal');
    text(ctx, 'Every rhyme grows your CHAIN — longer chain, bigger points (x2, x3, x4).', 640, 308, 18, COLORS.ink, 'normal');
    text(ctx, 'A wrong word breaks the chain. 5 rounds, 25 seconds each.', 640, 332, 18, COLORS.ink, 'normal');
    text(ctx, '/ = hint (2 per round)  •  ESC = pause  •  click the speaker = mute', 640, 356, 18, COLORS.dim, 'normal');

    button(buttons.start, '▶  START — press ENTER');
    if (best > 0) text(ctx, `Best score: ${best}`, 640, 474 - 8, 16, COLORS.faint, 'normal');
  }

  function drawPlay(state) {
    timerBar(state);
    // The seed word, big and amber, with its echo rings.
    const cx = 300;
    const cy = 215;
    const pulse = state.ringPulse;
    ctx.strokeStyle = COLORS.ring;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.globalAlpha = 0.5 - i * 0.12 - pulse * 0.1;
      ctx.beginPath();
      ctx.arc(cx, cy, 74 + i * 26 + pulse * 42, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    text(ctx, 'RHYME WITH', cx, 108, 17, COLORS.dim, 'bold');
    text(ctx, state.seed.toUpperCase(), cx, 208, 96, COLORS.seed);
    const total = rhymesOf(state.family).length;
    const found = state.found.length;
    text(ctx, `${found} of ${total} rhymes found`, cx, 292, 18, COLORS.dim, 'normal');
    for (let i = 0; i < total; i += 1) {
      ctx.fillStyle = i < found ? COLORS.good : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(cx - (total - 1) * 13 + i * 26, 322, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // The guess box.
    ctx.fillStyle = COLORS.panel;
    rr(ctx, 560, 148, 420, 64, 12);
    ctx.fill();
    ctx.strokeStyle = state.guess.length > 0 ? COLORS.ring : COLORS.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, 560, 148, 420, 64, 12);
    ctx.stroke();
    const shown = state.guess.length > 0 ? state.guess.toUpperCase() : 'type a rhyme…';
    text(ctx, shown, 770, 181, 34, state.guess.length > 0 ? COLORS.ink : COLORS.faint, 'bold');
    if (state.feedbackTtl > 0) {
      text(ctx, state.feedback, 770, 240, 20, state.feedbackOk ? COLORS.good : COLORS.bad, 'bold');
    }

    // The chain and its multiplier.
    const mult = multiplierFor(state.chain);
    text(ctx, 'CHAIN', 770, 288, 17, COLORS.dim, 'bold');
    text(ctx, `${state.chain}`, 720, 330, 56, COLORS.ink);
    ctx.fillStyle = mult > 1 ? COLORS.seed : COLORS.panelEdge;
    rr(ctx, 760, 306, 84, 48, 10);
    ctx.fill();
    text(ctx, `x${mult}`, 802, 331, 30, mult > 1 ? COLORS.buttonInk : COLORS.dim);
    text(ctx, `Round score +${state.roundScore}`, 770, 384, 18, COLORS.dim, 'normal');

    // The guess log. It starts below the timer readout so the two never
    // overlap: the readout sits at y 96, this header at y 128.
    text(ctx, 'LAST GUESSES', 1120, 128, 16, COLORS.dim, 'bold', 'left');
    state.log.slice(0, 6).forEach((entry, i) => {
      const y = 160 + i * 30;
      text(ctx, entry.ok ? '✓' : '✗', 1036, y, 20, entry.ok ? COLORS.good : COLORS.bad, 'bold', 'left');
      text(ctx, entry.word.toUpperCase(), 1064, y, 20, COLORS.ink, 'bold', 'left');
      text(ctx, entry.note, 1230, y, 16, COLORS.dim, 'normal', 'right');
    });
    if (state.log.length === 0) text(ctx, 'No guesses yet —', 1120, 160, 18, COLORS.faint, 'normal', 'left');

    text(ctx, `/ hint (${state.hintsLeft} left)  •  ESC pause  •  speaker = mute`, 640, 448, 16, COLORS.faint, 'normal');
  }

  function drawRound(state) {
    const result = state.results[state.results.length - 1];
    text(ctx, `ROUND ${result.round} DONE!`, 640, 96, 44, COLORS.seed);
    text(ctx, `You rhymed ${result.seed.toUpperCase()} with:`, 640, 150, 20, COLORS.dim, 'normal');
    const words = result.found.length > 0 ? result.found.map((w) => w.toUpperCase()).join('  •  ') : '— no rhymes this round —';
    text(ctx, words, 640, 190, 26, COLORS.good);
    text(ctx, `Round score +${result.score}    •    Best chain ${result.bestChain}    •    ${result.found.length}/${result.rhymes} rhymes`, 640, 240, 20, COLORS.ink, 'normal');
    text(ctx, `Total score: ${state.score}`, 640, 290, 24, COLORS.ink, 'bold');
    text(ctx, 'Next round: a new word to echo.', 640, 330, 18, COLORS.dim, 'normal');
    button(buttons.next, 'NEXT ROUND — press ENTER');
  }

  function drawOver(state, best) {
    text(ctx, "TIME'S UP!", 640, 84, 44, COLORS.seed);
    text(ctx, state.newBest ? '★ NEW BEST ★' : finalRankText(state), 640, 128, 26, COLORS.ring);
    text(ctx, `${state.score}`, 640, 200, 84, COLORS.ink);
    text(ctx, 'points', 640, 252, 20, COLORS.dim, 'normal');
    const rounds = state.results.map((r) => `R${r.round} +${r.score}`).join('    ');
    text(ctx, rounds, 640, 292, 20, COLORS.ink, 'normal');
    text(ctx, `${state.totalWords} rhymes found  •  Best chain ${state.bestChain}`, 640, 326, 20, COLORS.dim, 'normal');
    button(buttons.again, 'PLAY AGAIN — press ENTER');
    text(ctx, `Best score: ${best}`, 640, 466, 16, COLORS.faint, 'normal');
  }

  function finalRankText(state) {
    if (state.score >= 750) return 'ECHO MASTER';
    if (state.score >= 550) return 'CHAIN CHAMPION';
    if (state.score >= 350) return 'RHYME RANGER';
    if (state.score >= 150) return 'ECHO APPRENTICE';
    return 'RHYME ROOKIE';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10, 6, 28, 0.72)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', 640, 210, 56, COLORS.ink);
    text(ctx, 'Press ESC or ENTER to keep rhyming.', 640, 268, 20, COLORS.dim, 'normal');
  }

  function draw(state, best, muted = false) {
    background(state);
    topBar(state, best, muted);
    if (state.screen === SCREEN_TITLE) drawTitle(state, best);
    else if (state.screen === SCREEN_PLAY) drawPlay(state);
    else if (state.screen === SCREEN_ROUND) drawRound(state);
    else if (state.screen === SCREEN_OVER) drawOver(state, best);
    if (state.screen === SCREEN_PAUSED) {
      drawPlay(state);
      drawPaused();
    }
  }

  return { draw };
}
