// Comet Courier — tuning constants. One file, one job: every number the game
// balances on lives here so the rest of the code reads as intent, not magic.
export const GAME = {
  width: 960,
  height: 600,
  title: 'COMET COURIER',
  tagline: 'Grab crates. Reach the beacon. Dodge the rocks.',
};

export const SHIP = {
  radius: 14,
  thrust: 620, // px/s^2 while a thrust key (or the mouse) is held
  drag: 0.985, // velocity kept per frame at 60fps
  maxSpeed: 340,
  turnRate: 9, // rad/s toward the mouse cursor
  invulnerableSeconds: 2,
};

export const HULL = {
  maxLives: 3,
};

export const ASTEROID = {
  baseCount: 6, // wave 1 rocks; +2 per wave, capped below
  maxCount: 22,
  minSpeed: 28,
  maxSpeed: 70,
  speedPerWave: 9,
  minRadius: 14,
  maxRadius: 42,
  spawnMargin: 70, // keep new rocks this far from the ship at spawn
};

export const CRATE = {
  radius: 13,
  pickupScore: 50,
  driftSpeed: 18,
};

export const BEACON = {
  radius: 34,
  ringWidth: 5,
  moveSpeed: 34, // px/s along its patrol path
  deliveryScore: 200,
};

export const WAVE = {
  cratesPerWave: 3, // deliveries needed to clear wave 1; +1 per wave
  fuelSeconds: 48, // wave 1 fuel; -2s per wave, floor 24s
  fuelFloorSeconds: 24,
  waveClearBonus: 100,
};

export const COMBO = {
  maxMultiplier: 5,
  nearMissScore: 25,
  nearMissRadius: 52, // ship-to-rock distance that counts as a near miss
};

export const COLORS = {
  spaceTop: '#070b1e',
  spaceBottom: '#120a2e',
  star: '#cfe6ff',
  nebulaA: 'rgba(88, 60, 180, 0.16)',
  nebulaB: 'rgba(20, 140, 160, 0.13)',
  shipHull: '#ffd166',
  shipTrim: '#ff7b54',
  shipGlass: '#9be7ff',
  rock: '#8d7d6b',
  rockDark: '#5d5347',
  rockEdge: '#c9b8a3',
  crate: '#ffb703',
  crateGlow: 'rgba(255, 183, 3, 0.35)',
  beacon: '#2ee6c8',
  beaconGlow: 'rgba(46, 230, 200, 0.30)',
  hudText: '#f4f1de',
  hudDim: '#9aa5c1',
  danger: '#ff4d6d',
  good: '#7CFC9A',
};

export const KEYS = {
  thrustUp: ['ArrowUp', 'KeyW'],
  thrustDown: ['ArrowDown', 'KeyS'],
  thrustLeft: ['ArrowLeft', 'KeyA'],
  thrustRight: ['ArrowRight', 'KeyD'],
  pause: ['KeyP'],
  restart: ['KeyR'],
  start: ['Enter', 'Space'],
};
