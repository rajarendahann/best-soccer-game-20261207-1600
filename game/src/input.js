// input.js - keyboard and mouse input handling for soccer game

export function createInput(canvasElement) {
  const activeKeys = {};
  let currentMouseX = 0;
  let currentMouseY = 0;
  let isMouseDown = false;
  let spaceTriggered = false;

  window.addEventListener('keydown', (e) => {
    activeKeys[e.code] = true;
    if (e.code === 'Space') {
      spaceTriggered = true;
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    activeKeys[e.code] = false;
    if (e.code === 'Space') {
      spaceTriggered = false;
    }
  });

  canvasElement.addEventListener('mousemove', (e) => {
    const rect = canvasElement.getBoundingClientRect();
    currentMouseX = e.clientX - rect.left;
    currentMouseY = e.clientY - rect.top;
  });

  canvasElement.addEventListener('mousedown', (e) => {
    isMouseDown = true;
    spaceTriggered = true;
  });

  canvasElement.addEventListener('mouseup', (e) => {
    isMouseDown = false;
    spaceTriggered = false;
  });

  window.addEventListener('blur', () => {
    for (const key in activeKeys) activeKeys[key] = false;
    isMouseDown = false;
    spaceTriggered = false;
  });

  return {
    keys: activeKeys,
    get mouseX() { return currentMouseX; },
    get mouseY() { return currentMouseY; },
    get mouseDown() { return isMouseDown; },
    get spacePressed() { return spaceTriggered; },
    consumeSpace() {
      const val = spaceTriggered;
      spaceTriggered = false;
      return val;
    }
  };
}
