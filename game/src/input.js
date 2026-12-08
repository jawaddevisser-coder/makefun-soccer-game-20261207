// Sunset Strikers — input.js
// One job: keyboard and mouse state, with edge-triggered "just pressed" keys
// so one tap is one pass, one shot, one whistle.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(), // keys pressed since the last consume
    mouse: { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 },
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'pass',
    KeyX: 'shoot',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
    Enter: 'start',
    KeyR: 'restart',
    KeyM: 'mute',
  };

  window.addEventListener('keydown', (event) => {
    const action = KEYMAP[event.code];
    if (!action) return;
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    if (!input.keys.has(action)) input.pressed.add(action);
    input.keys.add(action);
  });

  window.addEventListener('keyup', (event) => {
    const action = KEYMAP[event.code];
    if (action) input.keys.delete(action);
  });

  window.addEventListener('blur', () => {
    input.keys.clear();
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
  });

  canvas.addEventListener('mousedown', (event) => {
    const p = canvasPoint(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    if (event.button === 0) {
      input.mouse.clicked = true;
      input.mouse.clickX = p.x;
      input.mouse.clickY = p.y;
    }
  });

  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });

  return input;
}

// Read the movement direction from the held keys, as a unit vector.
export function moveVector(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has('left')) x -= 1;
  if (input.keys.has('right')) x += 1;
  if (input.keys.has('up')) y -= 1;
  if (input.keys.has('down')) y += 1;
  if (x === 0 && y === 0) return { x: 0, y: 0 };
  const len = Math.sqrt(x * x + y * y);
  return { x: x / len, y: y / len };
}

export function wasPressed(input, action) {
  if (!input.pressed.has(action)) return false;
  input.pressed.delete(action);
  return true;
}

export function consumeClick(input) {
  if (!input.mouse.clicked) return null;
  input.mouse.clicked = false;
  return { x: input.mouse.clickX, y: input.mouse.clickY };
}

export function clearEdges(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}
