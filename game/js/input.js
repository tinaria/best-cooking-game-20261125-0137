// input.js — keyboard and mouse for Warung Kilat. The mouse sets a
// walk-to target; the game walks the cook there and interacts on arrival.

export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys,
    moveTarget: null, // {x, y, stationId} or null
    interactPressed: false,
    dumpPressed: false,
    pausePressed: false,
    musicPressed: false,
    startPressed: false,
    restartPressed: false,
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (KEYMAP[e.code]) keys.add(KEYMAP[e.code]);
    if (e.code === 'KeyE' || e.code === 'Space') input.interactPressed = true;
    if (e.code === 'KeyX') input.dumpPressed = true;
    if (e.code === 'KeyP') input.pausePressed = true;
    if (e.code === 'KeyM') input.musicPressed = true;
    if (e.code === 'Enter') input.startPressed = true;
    if (e.code === 'KeyR') input.restartPressed = true;
    // Any manual key press cancels a mouse walk-to target.
    if (KEYMAP[e.code]) input.moveTarget = null;
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) keys.delete(KEYMAP[e.code]);
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    input.moveTarget = { x, y, stationId: null, arrived: false };
  });

  return input;
}
