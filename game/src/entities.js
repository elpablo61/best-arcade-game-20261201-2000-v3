// Comet Courier — entities. One file, one job: the things that exist in the
// field (ship, asteroids, crates, beacon) and how each one moves.
import { ASTEROID, BEACON, CRATE, GAME, SHIP } from './config.js';

function clampSpeed(vx, vy, max) {
  const speed = Math.hypot(vx, vy);
  if (speed > max) {
    const k = max / speed;
    return { vx: vx * k, vy: vy * k };
  }
  return { vx, vy };
}

function wrap(value, max) {
  if (value < -48) return max + 48;
  if (value > max + 48) return -48;
  return value;
}

export function createShip() {
  return {
    kind: 'ship',
    x: GAME.width / 2,
    y: GAME.height / 2 + 60,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2, // nose points up
    radius: SHIP.radius,
    thrusting: false,
    invulnerableUntil: 0,
    carrying: false,
  };
}

// Thrust toward a direction vector; the ship's nose follows its velocity.
export function steerShip(ship, dir, dt) {
  if (dir.x !== 0 || dir.y !== 0) {
    ship.vx += dir.x * SHIP.thrust * dt;
    ship.vy += dir.y * SHIP.thrust * dt;
    ship.thrusting = true;
  } else {
    ship.thrusting = false;
  }
  const clamped = clampSpeed(ship.vx, ship.vy, SHIP.maxSpeed);
  ship.vx = clamped.vx;
  ship.vy = clamped.vy;
  ship.vx *= Math.pow(SHIP.drag, dt * 60);
  ship.vy *= Math.pow(SHIP.drag, dt * 60);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The field is one screen: bounce softly off the walls.
  if (ship.x < SHIP.radius) { ship.x = SHIP.radius; ship.vx = Math.abs(ship.vx) * 0.6; }
  if (ship.x > GAME.width - SHIP.radius) { ship.x = GAME.width - SHIP.radius; ship.vx = -Math.abs(ship.vx) * 0.6; }
  if (ship.y < SHIP.radius) { ship.y = SHIP.radius; ship.vy = Math.abs(ship.vy) * 0.6; }
  if (ship.y > GAME.height - SHIP.radius) { ship.y = GAME.height - SHIP.radius; ship.vy = -Math.abs(ship.vy) * 0.6; }
  if (Math.hypot(ship.vx, ship.vy) > 24) {
    ship.angle = Math.atan2(ship.vy, ship.vx);
  }
}

// Turn the nose toward a point (mouse steering) without changing velocity.
export function aimShipAt(ship, x, y, dt) {
  const target = Math.atan2(y - ship.y, x - ship.x);
  let diff = target - ship.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const step = SHIP.turnRate * dt;
  ship.angle += Math.max(-step, Math.min(step, diff));
}

export function createAsteroid(wave, rng, avoidX, avoidY) {
  const speed = ASTEROID.minSpeed + rng() * (ASTEROID.maxSpeed - ASTEROID.minSpeed)
    + (wave - 1) * ASTEROID.speedPerWave;
  const angle = rng() * Math.PI * 2;
  let x;
  let y;
  let tries = 0;
  do {
    x = rng() * GAME.width;
    y = 70 + rng() * (GAME.height - 140);
    tries++;
  } while (tries < 20 && Math.hypot(x - avoidX, y - avoidY) < ASTEROID.spawnMargin + 60);
  const radius = ASTEROID.minRadius + rng() * (ASTEROID.maxRadius - ASTEROID.minRadius);
  // A jagged outline: fixed vertex offsets so each rock keeps its shape.
  const verts = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    verts.push(0.72 + rng() * 0.45);
  }
  return {
    kind: 'asteroid',
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius,
    rotation: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 1.6,
    verts,
    nearMissed: false,
  };
}

export function updateAsteroid(rock, dt) {
  rock.x += rock.vx * dt;
  rock.y += rock.vy * dt;
  rock.rotation += rock.spin * dt;
  rock.x = wrap(rock.x, GAME.width);
  rock.y = wrap(rock.y, GAME.height);
}

export function asteroidCountForWave(wave) {
  return Math.min(ASTEROID.maxCount, ASTEROID.baseCount + (wave - 1) * 2);
}

export function createCrate(rng, avoidX, avoidY) {
  let x;
  let y;
  let tries = 0;
  do {
    x = 40 + rng() * (GAME.width - 80);
    y = 80 + rng() * (GAME.height - 160);
    tries++;
  } while (tries < 20 && Math.hypot(x - avoidX, y - avoidY) < 90);
  return {
    kind: 'crate',
    x, y,
    vx: (rng() - 0.5) * CRATE.driftSpeed * 2,
    vy: (rng() - 0.5) * CRATE.driftSpeed * 2,
    radius: CRATE.radius,
    bob: rng() * Math.PI * 2,
  };
}

export function updateCrate(crate, dt) {
  crate.x += crate.vx * dt;
  crate.y += crate.vy * dt;
  crate.bob += dt * 2;
  crate.x = wrap(crate.x, GAME.width);
  crate.y = wrap(crate.y, GAME.height);
}

export function createBeacon(rng) {
  // The beacon patrols a wide ellipse so the player must chase it each wave.
  return {
    kind: 'beacon',
    cx: GAME.width / 2,
    cy: GAME.height / 2,
    rx: 300 + rng() * 60,
    ry: 150 + rng() * 50,
    phase: rng() * Math.PI * 2,
    speed: 0.24 + rng() * 0.1,
    x: GAME.width / 2,
    y: GAME.height / 2,
    radius: BEACON.radius,
  };
}

export function updateBeacon(beacon, dt) {
  beacon.phase += beacon.speed * dt;
  beacon.x = beacon.cx + Math.cos(beacon.phase) * beacon.rx;
  beacon.y = beacon.cy + Math.sin(beacon.phase) * beacon.ry;
}
