// Sound, synthesised with WebAudio: no audio files, no network.
// Every effect is a couple of oscillator notes. The context is created
// lazily on the first user gesture, so a page that only renders (a
// screenshot) never touches audio at all.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function note(freq, at, dur, type, gain) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0, ac.currentTime + at);
      amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
      osc.connect(amp).connect(ac.destination);
      osc.start(ac.currentTime + at);
      osc.stop(ac.currentTime + at + dur + 0.05);
    } catch {
      // Sound is garnish: a failure here must never break the game.
    }
  }

  return {
    /** A rhyme lands: a bright two-note chime, higher with the chain. */
    rhyme(chain) {
      const lift = Math.min(chain, 8) * 18;
      note(659 + lift, 0, 0.14, 'sine', 0.16);
      note(880 + lift, 0.08, 0.2, 'sine', 0.16);
    },
    /** A guess fails: one low buzz. */
    dud() {
      note(110, 0, 0.18, 'sawtooth', 0.08);
    },
    /** A round ends: a small three-note arpeggio. */
    roundEnd() {
      note(523, 0, 0.16, 'triangle', 0.14);
      note(659, 0.12, 0.16, 'triangle', 0.14);
      note(784, 0.24, 0.28, 'triangle', 0.14);
    },
    /** The game ends: a four-note fanfare. */
    gameEnd() {
      note(523, 0, 0.18, 'triangle', 0.15);
      note(659, 0.14, 0.18, 'triangle', 0.15);
      note(784, 0.28, 0.18, 'triangle', 0.15);
      note(1047, 0.42, 0.4, 'triangle', 0.15);
    },
    /** The clock's last seconds: a soft tick. */
    tick() {
      note(1200, 0, 0.05, 'square', 0.04);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
