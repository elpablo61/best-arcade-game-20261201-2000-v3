// Comet Courier — main. One file, one job: wire input, world, render, audio and
// particles together into the frame loop, and own the title / playing / paused /
// game-over transitions (plus the ?shot= screenshot mode).
import { GAME, SHIP } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createParticles, createStarfield } from './particles.js';
import { aimShipAt, steerShip } from './entities.js';
import { createWorld, restartGame, startGame, takeEvents, updateWorld } from './world.js';
import { drawWorld } from './render.js';
import { applyShotState, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = GAME.width;
canvas.height = GAME.height;

const input = createInput(canvas);
const audio = createAudio();
const particles = createParticles();
const starfield = createStarfield(GAME.width, GAME.height, 140, 90210);
const world = createWorld();

// --- screenshot mode: one deterministic render, no loop, no input ------------
const shot = shotFromUrl();
if (shot) {
  applyShotState(world, shot);
  drawWorld(ctx, world, starfield, particles);
} else {
  // --- the live game ---------------------------------------------------------
  let lastTime = performance.now();
  let thrustSoundAt = 0;

  function handleEvents() {
    for (const event of takeEvents(world)) {
      if (event.type === 'pickup') {
        audio.pickup();
        particles.sparkle(event.x, event.y, '#ffb703');
      } else if (event.type === 'deliver') {
        audio.deliver(event.combo);
        particles.sparkle(event.x, event.y, '#2ee6c8');
        particles.floatText(event.x, event.y - 48, `DELIVERED +${200 * event.combo}`, '#2ee6c8');
      } else if (event.type === 'nearmiss') {
        audio.nearMiss();
      } else if (event.type === 'hit') {
        audio.hit();
        particles.explosion(event.x, event.y);
      } else if (event.type === 'waveclear') {
        audio.waveClear();
        particles.floatText(GAME.width / 2, 120, `WAVE ${event.wave} — FUEL REFILLED`, '#7CFC9A');
      } else if (event.type === 'gameover') {
        audio.gameOver();
      } else if (event.type === 'score' && event.label) {
        particles.floatText(event.x, event.y - 24, event.label, '#f4f1de');
      }
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Edge-triggered keys: start, pause, restart.
    if (world.state === 'title' && input.anyStartPressed()) {
      audio.unlock();
      startGame(world);
    } else if (world.state === 'gameover' && input.anyRestartPressed()) {
      audio.unlock();
      restartGame(world);
    } else if (world.state === 'playing' && input.anyPausePressed()) {
      world.state = 'paused';
    } else if (world.state === 'paused' && input.anyPausePressed()) {
      world.state = 'playing';
    } else if (world.state === 'paused' && input.anyRestartPressed()) {
      restartGame(world);
    }
    if (world.state === 'playing' && input.anyRestartPressed()) {
      restartGame(world);
    }

    if (world.state === 'playing') {
      // Keyboard thrust, plus mouse: hold the button to thrust toward the cursor.
      const dir = input.thrustVector();
      if (input.mouseDown && input.mouseSeen) {
        const dx = input.mouseX - world.ship.x;
        const dy = input.mouseY - world.ship.y;
        const len = Math.hypot(dx, dy);
        if (len > 8) {
          dir.x = dx / len;
          dir.y = dy / len;
        }
        aimShipAt(world.ship, input.mouseX, input.mouseY, dt);
      }
      steerShip(world.ship, dir, dt);
      if (world.ship.thrusting) {
        particles.trail(
          world.ship.x - Math.cos(world.ship.angle) * SHIP.radius,
          world.ship.y - Math.sin(world.ship.angle) * SHIP.radius,
          world.ship.vx, world.ship.vy, '#ff9f1c',
        );
        if (now - thrustSoundAt > 260) {
          thrustSoundAt = now;
          audio.thrustBlip();
        }
      }
      updateWorld(world, dt);
    } else {
      // The title screen still breathes: beacon drifts, stars twinkle.
      world.time += dt;
    }

    handleEvents();
    particles.update(dt);
    drawWorld(ctx, world, starfield, particles);
    requestAnimationFrame(frame);
  }

  // Any first click/keypress unlocks audio (browsers require a gesture).
  window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
  window.addEventListener('keydown', () => audio.unlock(), { once: true });
  requestAnimationFrame(frame);
}
