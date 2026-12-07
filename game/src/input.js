// input.js - keyboard and mouse input handling for soccer game

export function createInput(canvas) {
  const keys = {};
  let mouseX = 0;
  let mouseY = 0;
  let mouseDown = false;
  let spacePressed = false;

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') {
      spacePressed = true;
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'Space') {
      spacePressed = false;
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  canvas.addEventListener('mousedown', (e) => {
    mouseDown = true;
    spacePressed = true;
  });

  canvas.addEventListener('mouseup', (e) => {
    mouseDown = false;
    spacePressed = false;
  });

  window.addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
    mouseDown = false;
    spacePressed = false;
  });

  return {
    keys,
    get mouseX() { return mouseX; },
    get mouseY() { return mouseY; },
    get mouseDown() { return mouseDown; },
    get spacePressed() { return spacePressed; },
    consumeSpace() {
      const sp = spacePressed;
      spacePressed = false;
      return sp;
    }
  };
}
