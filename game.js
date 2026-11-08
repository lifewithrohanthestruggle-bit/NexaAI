export const W = 1000,
  H = 450,
  FLOOR = 365;
export function createGame(world = 1) {
  return {
    world,
    status: "ready",
    x: 70,
    y: FLOOR - 40,
    vx: 0,
    vy: 0,
    grounded: true,
    camera: 0,
    coins: 0,
    score: 0,
    lives: 3,
    time: 180,
    elapsed: 0,
    invincible: 0,
    end: 2800,
    platforms: [
      { x: 330, y: 265, w: 150, h: 32 },
      { x: 640, y: 215, w: 90, h: 32 },
      { x: 1040, y: 260, w: 150, h: 32 },
      { x: 1460, y: 215, w: 120, h: 32 },
      { x: 1920, y: 260, w: 150, h: 32 },
      { x: 2300, y: 230, w: 120, h: 32 },
    ],
    pipes: [
      { x: 535, y: 303, w: 64, h: 62 },
      { x: 1280, y: 283, w: 64, h: 82 },
      { x: 2160, y: 303, w: 64, h: 62 },
    ],
    tokens: [
      180, 225, 270, 355, 405, 455, 670, 710, 850, 900, 1070, 1120, 1170, 1490,
      1540, 1720, 1770, 1950, 2000, 2050, 2340, 2390, 2540, 2590,
    ].map((x, i) => ({
      x,
      y: [3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 17, 18, 19, 20, 21].includes(i)
        ? i === 6 || i === 7 || i === 13 || i === 14
          ? 175
          : 220
        : 315,
      taken: false,
    })),
    enemies: [
      { x: 760, home: 760 },
      { x: 1200, home: 1200 },
      { x: 1660, home: 1660 },
      { x: 2080, home: 2080 },
      { x: 2480, home: 2480 },
    ].map((e) => ({ ...e, y: FLOOR - 28, w: 30, h: 28, dir: -1, dead: false })),
  };
}
export function jump(g) {
  if (g.status === "playing" && g.grounded) {
    g.vy = -590;
    g.grounded = false;
    return true;
  }
  return false;
}
function overlap(a, b) {
  return a.x < b.x + b.w && a.x + 28 > b.x && a.y < b.y + b.h && a.y + 40 > b.y;
}
export function damage(g) {
  if (g.invincible > 0) return;
  g.lives--;
  if (g.lives <= 0) {
    g.status = "lost";
    return;
  }
  g.x = Math.max(60, g.x - 100);
  g.y = FLOOR - 40;
  g.vy = 0;
  g.invincible = 2;
}
export function step(g, keys, dt) {
  if (g.status !== "playing") return;
  dt = Math.min(dt, 0.035);
  g.elapsed += dt;
  g.time = Math.max(0, 180 - Math.floor(g.elapsed));
  if (!g.time) {
    g.status = "lost";
    return;
  }
  g.invincible = Math.max(0, g.invincible - dt);
  g.vx = ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 245;
  const oldX = g.x;
  g.x = Math.max(0, Math.min(g.end, g.x + g.vx * dt));
  for (const p of [...g.pipes, ...g.platforms])
    if (overlap(g, p)) {
      g.x = oldX;
      break;
    }
  const oldY = g.y;
  g.vy += 1550 * dt;
  g.y += g.vy * dt;
  g.grounded = false;
  for (const p of [...g.platforms, ...g.pipes])
    if (overlap(g, p)) {
      if (oldY + 40 <= p.y + 1 && g.vy >= 0) {
        g.y = p.y - 40;
        g.vy = 0;
        g.grounded = true;
      } else if (oldY >= p.y + p.h - 1 && g.vy < 0) {
        g.y = p.y + p.h;
        g.vy = 30;
      }
    }
  if (g.y >= FLOOR - 40) {
    g.y = FLOOR - 40;
    g.vy = 0;
    g.grounded = true;
  }
  for (const c of g.tokens)
    if (
      !c.taken &&
      Math.abs(g.x + 14 - c.x) < 27 &&
      Math.abs(g.y + 20 - c.y) < 32
    ) {
      c.taken = true;
      g.coins++;
      g.score += 100;
    }
  for (const e of g.enemies) {
    if (e.dead) continue;
    e.x += e.dir * (40 + g.world * 10) * dt;
    if (Math.abs(e.x - e.home) > 65) e.dir *= -1;
    if (overlap(g, e)) {
      if (g.vy > 0 && oldY + 40 < e.y + 12) {
        e.dead = true;
        g.vy = -330;
        g.score += 200;
      } else damage(g);
    }
  }
  g.camera = Math.max(0, Math.min(g.end - (g.viewport || W) + 160, g.x - 240));
  if (g.x >= g.end - 45) {
    g.status = "won";
    g.score += g.time * 10;
  }
}
