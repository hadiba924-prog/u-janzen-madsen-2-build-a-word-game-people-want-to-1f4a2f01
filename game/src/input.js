// Keyboard and mouse: every way a person plays ECHO RHYME.
// Keys are read on the window so the game works the moment the page
// opens; clicks land on the canvas and main.js hit-tests the buttons.
//
// Note the hotkeys are NOT letters: every letter is a guess, so H, P and
// M would be typed into the guess box instead of doing anything. Hint is
// the slash key, pause is Escape, and mute is the speaker button in the
// top bar.
export function createInput(canvas, actions) {
  function onKey(event) {
    const key = event.key;
    if (key.length === 1 && /[a-zA-Z]/.test(key)) {
      actions.type(key.toLowerCase());
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      actions.erase();
    } else if (key === 'Enter') {
      actions.confirm();
    } else if (key === ' ') {
      event.preventDefault();
      actions.confirm();
    } else if (key === '/') {
      event.preventDefault();
      actions.hint();
    } else if (key === 'Escape') {
      actions.pause();
    }
  }

  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 480;
    actions.click(x, y);
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    const rect = canvas.getBoundingClientRect();
    actions.click(
      ((touch.clientX - rect.left) / rect.width) * 1280,
      ((touch.clientY - rect.top) / rect.height) * 480,
    );
  }, { passive: false });
}
