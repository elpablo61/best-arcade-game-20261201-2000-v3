// Comet Courier — input. One file, one job: turn raw keyboard and mouse events
// into a small, testable state object the game loop reads each frame.
import { KEYS } from './config.js';

// mulberry32: a tiny deterministic RNG so screenshot states place things the
// same way every time they render.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createInput(canvas) {
  const state = {
    up: false,
    down: false,
    left: false,
    right: false,
    mouseDown: false,
    mouseX: canvas.width / 2,
    mouseY: canvas.height / 2,
    mouseSeen: false,
    pressed: new Set(), // keys pressed since last consume (edge-triggered)
  };

  function keyMatches(list, code) {
    return list.includes(code);
  }

  function onKeyDown(event) {
    if (keyMatches(KEYS.thrustUp, event.code)) state.up = true;
    if (keyMatches(KEYS.thrustDown, event.code)) state.down = true;
    if (keyMatches(KEYS.thrustLeft, event.code)) state.left = true;
    if (keyMatches(KEYS.thrustRight, event.code)) state.right = true;
    if (!event.repeat) state.pressed.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    if (keyMatches(KEYS.thrustUp, event.code)) state.up = false;
    if (keyMatches(KEYS.thrustDown, event.code)) state.down = false;
    if (keyMatches(KEYS.thrustLeft, event.code)) state.left = false;
    if (keyMatches(KEYS.thrustRight, event.code)) state.right = false;
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    state.mouseSeen = true;
  }

  function onMouseDown(event) {
    if (event.button === 0) state.mouseDown = true;
    onMouseMove(event);
  }

  function onMouseUp(event) {
    if (event.button === 0) state.mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  // Edge-triggered read: true once per physical press, then cleared.
  state.wasPressed = function wasPressed(code) {
    if (state.pressed.has(code)) {
      state.pressed.delete(code);
      return true;
    }
    return false;
  };
  state.anyStartPressed = function anyStartPressed() {
    return KEYS.start.some((code) => state.wasPressed(code));
  };
  state.anyRestartPressed = function anyRestartPressed() {
    return KEYS.restart.some((code) => state.wasPressed(code));
  };
  state.anyPausePressed = function anyPausePressed() {
    return KEYS.pause.some((code) => state.wasPressed(code));
  };
  state.thrustVector = function thrustVector() {
    let x = 0;
    let y = 0;
    if (state.left) x -= 1;
    if (state.right) x += 1;
    if (state.up) y -= 1;
    if (state.down) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.hypot(x, y);
      x *= inv;
      y *= inv;
    }
    return { x, y };
  };

  return state;
}
