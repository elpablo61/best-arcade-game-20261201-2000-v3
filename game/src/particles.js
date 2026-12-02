// Comet Courier — particles. One file, one job: short-lived visual feedback —
// engine trails, explosions, pickup sparkles, delivery bursts, floating text.
export function createParticles() {
  const dots = [];
  const texts = [];

  function burst(x, y, color, count, speed, life, size) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.7);
      dots.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: life * (0.6 + Math.random() * 0.4),
        maxLife: life,
        size: size * (0.6 + Math.random() * 0.8),
        color,
      });
    }
  }

  return {
    explosion(x, y) {
      burst(x, y, '#ffb703', 26, 260, 0.7, 4);
      burst(x, y, '#ff4d6d', 18, 190, 0.55, 3);
      burst(x, y, '#ffffff', 10, 320, 0.35, 2);
    },
    sparkle(x, y, color) {
      burst(x, y, color, 12, 120, 0.5, 3);
    },
    trail(x, y, vx, vy, color) {
      dots.push({
        x, y,
        vx: vx * 0.25 + (Math.random() - 0.5) * 30,
        vy: vy * 0.25 + (Math.random() - 0.5) * 30,
        life: 0.35,
        maxLife: 0.35,
        size: 3,
        color,
      });
    },
    floatText(x, y, text, color) {
      texts.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
    },
    update(dt) {
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.life -= dt;
        if (d.life <= 0) {
          dots.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vx *= 0.98;
        d.vy *= 0.98;
      }
      for (let i = texts.length - 1; i >= 0; i--) {
        const t = texts[i];
        t.life -= dt;
        t.y -= 34 * dt;
        if (t.life <= 0) texts.splice(i, 1);
      }
    },
    draw(ctx) {
      for (const d of dots) {
        const alpha = Math.max(0, d.life / d.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * alpha + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'center';
      ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
      for (const t of texts) {
        ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.globalAlpha = 1;
    },
    clear() {
      dots.length = 0;
      texts.length = 0;
    },
  };
}

// A static starfield: generated once per game so the background never flickers.
export function createStarfield(width, height, count, seed) {
  let a = seed >>> 0;
  const rand = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rand() * width,
      y: rand() * height,
      r: 0.5 + rand() * 1.4,
      twinkle: rand() * Math.PI * 2,
      speed: 0.5 + rand() * 1.5,
    });
  }
  return {
    draw(ctx, time) {
      for (const s of stars) {
        const alpha = 0.45 + 0.45 * Math.sin(time * s.speed + s.twinkle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#cfe6ff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}
