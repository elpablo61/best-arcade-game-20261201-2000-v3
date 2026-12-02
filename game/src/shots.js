// Comet Courier — shots. One file, one job: the three deterministic screenshot
// states (?shot=start | play | end). Each builds a fixed, hand-placed scene from
// the real game state and renderer — no mockups, no copied images.
import { GAME } from './config.js';
import { mulberry32 } from './input.js';

// Read ?shot= from the page URL; null when the player is just playing.
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'play' || shot === 'end') return shot;
  return null;
}

function placeAsteroid(world, x, y, radius, seed) {
  const rng = mulberry32(seed);
  const verts = [];
  for (let i = 0; i < 9; i++) verts.push(0.72 + rng() * 0.45);
  const angle = rng() * Math.PI * 2;
  world.asteroids.push({
    kind: 'asteroid',
    x, y,
    vx: Math.cos(angle) * 40,
    vy: Math.sin(angle) * 40,
    radius,
    rotation: rng() * Math.PI * 2,
    spin: 0.4,
    verts,
    nearMissed: false,
  });
}

function placeCrate(world, x, y) {
  world.crates.push({
    kind: 'crate', x, y, vx: 6, vy: -4, radius: 13, bob: 0.8,
  });
}

// Arrange the world for one screenshot. Returns the scene kind for main.js.
export function applyShotState(world, shot) {
  world.time = 12.5; // fixed clock: beacon pulse and star twinkle never vary
  world.asteroids = [];
  world.crates = [];
  world.ship.thrusting = false;

  if (shot === 'start') {
    world.state = 'title';
    world.score = 0;
    world.hull = 3;
    world.wave = 1;
    world.combo = 1;
    world.fuel = 48;
    world.fuelMax = 48;
    world.ship.x = GAME.width / 2;
    world.ship.y = 470;
    world.ship.vx = 0;
    world.ship.vy = 0;
    world.ship.angle = -Math.PI / 2;
    world.ship.carrying = false;
    world.beacon.x = 760;
    world.beacon.y = 150;
    world.beacon.radius = 34;
    placeCrate(world, 220, 160);
    placeAsteroid(world, 130, 420, 30, 11);
    placeAsteroid(world, 850, 430, 38, 22);
    placeAsteroid(world, 880, 290, 20, 33);
    return 'start';
  }

  if (shot === 'play') {
    world.state = 'playing';
    world.score = 1250;
    world.hull = 2;
    world.wave = 3;
    world.combo = 3;
    world.bestCombo = 3;
    world.deliveredThisWave = 2;
    world.fuel = 31;
    world.fuelMax = 44;
    world.ship.x = 400;
    world.ship.y = 330;
    world.ship.vx = 60;
    world.ship.vy = -30;
    world.ship.angle = -0.45;
    world.ship.thrusting = true;
    world.ship.carrying = true;
    world.beacon.x = 700;
    world.beacon.y = 210;
    world.beacon.radius = 34;
    placeCrate(world, 180, 180);
    placeCrate(world, 830, 480);
    placeAsteroid(world, 150, 420, 34, 41);
    placeAsteroid(world, 300, 140, 22, 52);
    placeAsteroid(world, 520, 480, 40, 63);
    placeAsteroid(world, 640, 350, 18, 74);
    placeAsteroid(world, 830, 120, 28, 85);
    placeAsteroid(world, 470, 220, 16, 96);
    return 'play';
  }

  // shot === 'end'
  world.state = 'gameover';
  world.score = 2840;
  world.finalScore = 2840;
  world.hull = 0;
  world.wave = 4;
  world.combo = 1;
  world.bestCombo = 4;
  world.deliveredThisWave = 1;
  world.fuel = 0;
  world.fuelMax = 42;
  world.deathReason = 'Smashed by an asteroid';
  world.ship.x = 480;
  world.ship.y = 470;
  world.ship.vx = 0;
  world.ship.vy = 0;
  world.ship.angle = 0.6;
  world.ship.thrusting = false;
  world.ship.carrying = false;
  world.beacon.x = 720;
  world.beacon.y = 170;
  world.beacon.radius = 34;
  placeCrate(world, 200, 200);
  placeAsteroid(world, 180, 430, 36, 107);
  placeAsteroid(world, 780, 440, 30, 118);
  placeAsteroid(world, 560, 130, 22, 129);
  return 'end';
}
