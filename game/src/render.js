// Comet Courier — render. One file, one job: everything the player sees —
// the starfield, the ship, rocks, crates, beacon, the HUD (score top centre,
// hull top left, wave top right, fuel bar), and the title / pause / game-over
// screens. Pure drawing: it never changes game state.
import { COLORS, GAME } from './config.js';

function drawBackground(ctx, starfield, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GAME.height);
  grad.addColorStop(0, COLORS.spaceTop);
  grad.addColorStop(1, COLORS.spaceBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME.width, GAME.height);
  // Two soft nebula blobs, painted once per frame from fixed positions.
  ctx.fillStyle = COLORS.nebulaA;
  ctx.beginPath();
  ctx.ellipse(180, 130, 260, 120, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.nebulaB;
  ctx.beginPath();
  ctx.ellipse(780, 470, 300, 140, -0.4, 0, Math.PI * 2);
  ctx.fill();
  starfield.draw(ctx, time);
}

function drawBeacon(ctx, beacon, time) {
  const pulse = 1 + 0.08 * Math.sin(time * 3);
  const r = beacon.radius * pulse;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = COLORS.beacon;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(beacon.x, beacon.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(beacon.x, beacon.y, r + 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.beacon;
  ctx.beginPath();
  ctx.arc(beacon.x, beacon.y, 6, 0, Math.PI * 2);
  ctx.fill();
  // Rotating dashes mark the ring as a delivery target, not scenery.
  ctx.strokeStyle = COLORS.beacon;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = time * 1.2 + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.arc(beacon.x, beacon.y, r + 22, a, a + 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.beacon;
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BEACON', beacon.x, beacon.y - r - 30);
  ctx.restore();
}

function drawCrate(ctx, crate) {
  const bob = Math.sin(crate.bob) * 2;
  const y = crate.y + bob;
  ctx.save();
  ctx.translate(crate.x, y);
  ctx.shadowColor = COLORS.crate;
  ctx.shadowBlur = 14;
  ctx.fillStyle = COLORS.crate;
  ctx.fillRect(-11, -11, 22, 22);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#7a5200';
  ctx.lineWidth = 2;
  ctx.strokeRect(-11, -11, 22, 22);
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(11, 0);
  ctx.moveTo(0, -11);
  ctx.lineTo(0, 11);
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(-2.5, -2.5, 5, 5);
  ctx.restore();
}

function drawAsteroid(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rotation);
  ctx.beginPath();
  for (let i = 0; i < rock.verts.length; i++) {
    const angle = (i / rock.verts.length) * Math.PI * 2;
    const r = rock.radius * rock.verts[i];
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = COLORS.rock;
  ctx.fill();
  ctx.strokeStyle = COLORS.rockEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // A couple of craters so the rock reads as a rock, not a blob.
  ctx.fillStyle = COLORS.rockDark;
  ctx.beginPath();
  ctx.arc(-rock.radius * 0.3, -rock.radius * 0.2, rock.radius * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(rock.radius * 0.35, rock.radius * 0.3, rock.radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShip(ctx, ship, time) {
  const blink = ship.invulnerableUntil > time;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  if (blink && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.rotate(ship.angle + Math.PI / 2); // art points up; angle points along velocity
  // Engine flame while thrusting.
  if (ship.thrusting) {
    const flicker = 12 + Math.random() * 10;
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flicker + 8);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a dart with a cargo pod underneath.
  ctx.fillStyle = COLORS.shipHull;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(12, 12);
  ctx.lineTo(5, 8);
  ctx.lineTo(-5, 8);
  ctx.lineTo(-12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.shipTrim;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.shipGlass;
  ctx.beginPath();
  ctx.arc(0, -6, 4, 0, Math.PI * 2);
  ctx.fill();
  // The crate rides visibly under the ship while carried.
  if (ship.carrying) {
    ctx.fillStyle = COLORS.crate;
    ctx.fillRect(-8, 10, 16, 10);
    ctx.strokeStyle = '#7a5200';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-8, 10, 16, 10);
  }
  ctx.restore();
}

function drawHullHearts(ctx, hull, maxHull) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('HULL', 20, 26);
  for (let i = 0; i < maxHull; i++) {
    const x = 74 + i * 26;
    const y = 21;
    ctx.fillStyle = i < hull ? COLORS.danger : 'rgba(255, 77, 109, 0.25)';
    // Heart as two circles + a triangle: readable at a glance.
    ctx.beginPath();
    ctx.arc(x - 4, y - 2, 5, 0, Math.PI * 2);
    ctx.arc(x + 4, y - 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 8.5, y - 1);
    ctx.lineTo(x + 8.5, y - 1);
    ctx.lineTo(x, y + 9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.save();
  // Top bar: a dim strip keeps the HUD readable over bright rocks.
  ctx.fillStyle = 'rgba(4, 8, 24, 0.55)';
  ctx.fillRect(0, 0, GAME.width, 56);

  drawHullHearts(ctx, world.hull, 3);

  // Score, dead centre at the top.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SCORE', GAME.width / 2, 20);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), GAME.width / 2, 46);

  // Combo sits under the score when it pays more than x1.
  if (world.combo > 1) {
    ctx.fillStyle = COLORS.crate;
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, GAME.width / 2, 68);
  }

  // Wave, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WAVE', GAME.width - 20, 20);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(world.wave), GAME.width - 20, 46);

  // Cargo + fuel bar, bottom left.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  const cargo = world.ship.carrying ? 'CARGO: 1 CRATE — DELIVER TO BEACON' : 'CARGO: EMPTY';
  ctx.fillText(cargo, 20, GAME.height - 34);
  const fuelW = 180;
  const fuelFrac = Math.max(0, world.fuel / world.fuelMax);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(20, GAME.height - 26, fuelW, 10);
  ctx.fillStyle = fuelFrac > 0.3 ? COLORS.beacon : COLORS.danger;
  ctx.fillRect(20, GAME.height - 26, fuelW * fuelFrac, 10);
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText(`FUEL ${Math.ceil(world.fuel)}s`, 208, GAME.height - 17);
  ctx.restore();
}

function drawCenterPanel(ctx, lines) {
  ctx.save();
  ctx.textAlign = 'center';
  let y = 190;
  for (const line of lines) {
    ctx.fillStyle = line.color;
    ctx.font = line.font;
    ctx.fillText(line.text, GAME.width / 2, y);
    y += line.gap;
  }
  ctx.restore();
}

function drawTitleScreen(ctx, world) {
  drawCenterPanel(ctx, [
    { text: 'COMET COURIER', font: 'bold 54px "Segoe UI", system-ui, sans-serif', color: COLORS.hudText, gap: 66 },
    { text: 'Grab crates. Reach the beacon. Dodge the rocks.', font: '20px "Segoe UI", system-ui, sans-serif', color: COLORS.hudDim, gap: 40 },
    { text: 'ARROWS / WASD to thrust  •  MOUSE steers  •  P pause  •  R restart', font: '16px "Segoe UI", system-ui, sans-serif', color: COLORS.hudText, gap: 34 },
    { text: 'Deliver crates to the beacon before your fuel runs out.', font: '16px "Segoe UI", system-ui, sans-serif', color: COLORS.hudText, gap: 34 },
    { text: 'Near misses pay +25. Consecutive deliveries raise your combo to x5.', font: '16px "Segoe UI", system-ui, sans-serif', color: COLORS.crate, gap: 52 },
    { text: 'PRESS ENTER TO LAUNCH', font: 'bold 22px "Segoe UI", system-ui, sans-serif', color: COLORS.beacon, gap: 0 },
  ]);
  // A hint of the field behind the title: the beacon and one crate.
  drawBeacon(ctx, world.beacon, world.time);
  if (world.crates[0]) drawCrate(ctx, world.crates[0]);
}

function drawPausedScreen(ctx) {
  drawCenterPanel(ctx, [
    { text: 'PAUSED', font: 'bold 44px "Segoe UI", system-ui, sans-serif', color: COLORS.hudText, gap: 60 },
    { text: 'Press P to resume — R to restart', font: '18px "Segoe UI", system-ui, sans-serif', color: COLORS.hudDim, gap: 0 },
  ]);
}

function drawGameOverScreen(ctx, world) {
  drawCenterPanel(ctx, [
    { text: 'GAME OVER', font: 'bold 54px "Segoe UI", system-ui, sans-serif', color: COLORS.danger, gap: 64 },
    { text: world.deathReason || 'Your run ends among the rocks.', font: '20px "Segoe UI", system-ui, sans-serif', color: COLORS.hudText, gap: 44 },
    { text: `FINAL SCORE  ${String(world.finalScore).padStart(6, '0')}`, font: 'bold 30px "Segoe UI", system-ui, sans-serif', color: COLORS.hudText, gap: 46 },
    { text: `WAVE ${world.wave}  •  BEST COMBO x${world.bestCombo}`, font: '18px "Segoe UI", system-ui, sans-serif', color: COLORS.hudDim, gap: 52 },
    { text: 'PRESS R TO FLY AGAIN', font: 'bold 22px "Segoe UI", system-ui, sans-serif', color: COLORS.beacon, gap: 0 },
  ]);
}

export function drawWorld(ctx, world, starfield, particles) {
  ctx.save();
  if (world.shake > 0) {
    const mag = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground(ctx, starfield, world.time);
  drawBeacon(ctx, world.beacon, world.time);
  for (const crate of world.crates) drawCrate(ctx, crate);
  for (const rock of world.asteroids) drawAsteroid(ctx, rock);
  drawShip(ctx, world.ship, world.time);
  particles.draw(ctx);
  ctx.restore();

  drawHud(ctx, world);

  if (world.state === 'title') drawTitleScreen(ctx, world);
  if (world.state === 'paused') drawPausedScreen(ctx);
  if (world.state === 'gameover') drawGameOverScreen(ctx, world);
}
