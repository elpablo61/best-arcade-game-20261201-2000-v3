// Comet Courier — world. One file, one job: the game state itself — score,
// hull, wave, fuel, combo — and the rules that change it (pickups, deliveries,
// collisions, near misses, wave clears).
import {
  BEACON, COLORS, COMBO, CRATE, GAME, HULL, WAVE,
} from './config.js';
import {
  asteroidCountForWave, createAsteroid, createBeacon, createCrate,
  createShip, updateAsteroid, updateBeacon, updateCrate,
} from './entities.js';
import { mulberry32 } from './input.js';

export function cratesNeededForWave(wave) {
  return WAVE.cratesPerWave + (wave - 1);
}

export function fuelSecondsForWave(wave) {
  return Math.max(WAVE.fuelFloorSeconds, WAVE.fuelSeconds - (wave - 1) * 2);
}

export function createWorld(seed = 20261201) {
  const rng = mulberry32(seed);
  const ship = createShip();
  const world = {
    state: 'title', // title | playing | paused | gameover
    rng,
    ship,
    asteroids: [],
    crates: [],
    beacon: createBeacon(rng),
    score: 0,
    bestCombo: 1,
    combo: 1,
    hull: HULL.maxLives,
    wave: 1,
    deliveredThisWave: 0,
    fuel: fuelSecondsForWave(1),
    fuelMax: fuelSecondsForWave(1),
    time: 0,
    shake: 0,
    deathReason: '',
    finalScore: 0,
    events: [], // { type, x, y, combo } consumed by main.js for sound + particles
  };
  spawnWaveRocks(world);
  spawnCrate(world);
  return world;
}

function spawnWaveRocks(world) {
  world.asteroids = [];
  const count = asteroidCountForWave(world.wave);
  for (let i = 0; i < count; i++) {
    world.asteroids.push(createAsteroid(world.wave, world.rng, world.ship.x, world.ship.y));
  }
}

function spawnCrate(world) {
  world.crates.push(createCrate(world.rng, world.ship.x, world.ship.y));
}

export function startGame(world) {
  world.state = 'playing';
  world.score = 0;
  world.combo = 1;
  world.bestCombo = 1;
  world.hull = HULL.maxLives;
  world.wave = 1;
  world.deliveredThisWave = 0;
  world.fuel = fuelSecondsForWave(1);
  world.fuelMax = world.fuel;
  world.time = 0;
  world.deathReason = '';
  world.finalScore = 0;
  world.ship = createShip();
  world.beacon = createBeacon(world.rng);
  world.crates = [];
  spawnWaveRocks(world);
  spawnCrate(world);
  world.events.push({ type: 'start' });
}

export function restartGame(world) {
  startGame(world);
}

function addScore(world, points, x, y, label) {
  world.score += points;
  world.events.push({ type: 'score', x, y, points, label });
}

function loseHull(world, reason) {
  world.hull -= 1;
  world.combo = 1;
  world.ship.carrying = false;
  world.ship.invulnerableUntil = world.time + 2;
  world.shake = 0.35;
  world.events.push({ type: 'hit', x: world.ship.x, y: world.ship.y });
  if (world.hull <= 0) {
    world.state = 'gameover';
    world.finalScore = world.score;
    world.deathReason = reason;
    world.events.push({ type: 'gameover' });
  }
}

function clearWave(world) {
  const bonus = WAVE.waveClearBonus * world.wave;
  addScore(world, bonus, GAME.width / 2, 120, `WAVE BONUS +${bonus}`);
  world.wave += 1;
  world.deliveredThisWave = 0;
  world.fuel = fuelSecondsForWave(world.wave);
  world.fuelMax = world.fuel;
  spawnWaveRocks(world);
  world.events.push({ type: 'waveclear', wave: world.wave });
}

function deliverCrate(world) {
  const points = BEACON.deliveryScore * world.combo;
  addScore(world, points, world.beacon.x, world.beacon.y, `DELIVERED +${points}`);
  world.events.push({ type: 'deliver', x: world.beacon.x, y: world.beacon.y, combo: world.combo });
  world.ship.carrying = false;
  world.deliveredThisWave += 1;
  if (world.combo < COMBO.maxMultiplier) {
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
  }
  if (world.deliveredThisWave >= cratesNeededForWave(world.wave)) {
    clearWave(world);
  } else {
    spawnCrate(world);
  }
}

function checkCollisions(world) {
  const ship = world.ship;
  const now = world.time;
  const invulnerable = now < ship.invulnerableUntil;

  // Crates: touch to pick up (only when not already carrying one).
  if (!ship.carrying) {
    for (let i = world.crates.length - 1; i >= 0; i--) {
      const crate = world.crates[i];
      const d = Math.hypot(crate.x - ship.x, crate.y - ship.y);
      if (d < crate.radius + ship.radius) {
        world.crates.splice(i, 1);
        ship.carrying = true;
        addScore(world, CRATE.pickupScore, crate.x, crate.y, `CRATE +${CRATE.pickupScore}`);
        world.events.push({ type: 'pickup', x: crate.x, y: crate.y });
      }
    }
  }

  // Beacon: deliver while carrying.
  if (ship.carrying) {
    const d = Math.hypot(world.beacon.x - ship.x, world.beacon.y - ship.y);
    if (d < world.beacon.radius + ship.radius) {
      deliverCrate(world);
    }
  }

  // Asteroids: a hit costs a hull; a close pass pays a near-miss bonus.
  for (const rock of world.asteroids) {
    const d = Math.hypot(rock.x - ship.x, rock.y - ship.y);
    const hitDistance = rock.radius + ship.radius - 4;
    if (d < hitDistance) {
      if (!invulnerable) {
        loseHull(world, 'Smashed by an asteroid');
        return; // one hit per frame is enough
      }
    } else if (d < hitDistance + COMBO.nearMissRadius && !rock.nearMissed) {
      rock.nearMissed = true;
      addScore(world, COMBO.nearMissScore, ship.x, ship.y - 30, `NEAR MISS +${COMBO.nearMissScore}`);
      world.events.push({ type: 'nearmiss', x: ship.x, y: ship.y });
    } else if (d > hitDistance + COMBO.nearMissRadius + 40) {
      rock.nearMissed = false; // far away again: the next close pass counts
    }
  }
}

export function updateWorld(world, dt) {
  if (world.state !== 'playing') return;
  world.time += dt;
  world.shake = Math.max(0, world.shake - dt);

  // Fuel: the clock that forces the pace. Empty fuel costs a hull and refills.
  world.fuel -= dt;
  if (world.fuel <= 0) {
    world.fuel = fuelSecondsForWave(world.wave);
    world.fuelMax = world.fuel;
    loseHull(world, 'Ran out of fuel');
    if (world.state !== 'playing') return;
  }

  for (const rock of world.asteroids) updateAsteroid(rock, dt);
  for (const crate of world.crates) updateCrate(crate, dt);
  updateBeacon(world.beacon, dt);
  checkCollisions(world);
}

// Drain and return this frame's events (sounds, particles) for main.js.
export function takeEvents(world) {
  const out = world.events;
  world.events = [];
  return out;
}

export { COLORS };
