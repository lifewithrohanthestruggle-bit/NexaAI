import { LEVELS } from "./levels.js";
export const W = 1000,
  H = 450,
  FLOOR = 365;
export function createGame(world = 1) {
  const level = LEVELS[world - 1];
  if (!level) throw new RangeError("Unknown world");
  const platforms = level.platforms.map(([x, y, w]) => ({ x, y, w, h: 32 }));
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
    time: level.time,
    timeLimit: level.time,
    elapsed: 0,
    invincible: 0,
    end: level.end,
    enemySpeed: level.speed,
    completed: [],
    entry: { score: 0, coins: 0, lives: 3 },
    platforms,
    pipes: level.pipes.map(([x, h]) => ({ x, y: FLOOR - h, w: 64, h })),
    tokens: [
      ...level.groundCoins.map((x) => ({ x, y: 315 })),
      ...platforms.flatMap((p) =>
        Array.from({ length: Math.floor(p.w / 40) }, (_, i) => ({
          x: p.x + 20 + i * 40,
          y: p.y - 32,
        })),
      ),
    ].map((c) => ({ ...c, taken: false })),
    enemies: level.enemies.map((x) => ({
      x,
      home: x,
      y: FLOOR - 28,
      w: 30,
      h: 28,
      dir: -1,
      dead: false,
    })),
  };
}
export function nextLevel(g) {
  if (g.status !== "won" || g.world >= LEVELS.length) return null;
  const next = createGame(g.world + 1);
  next.score = g.score;
  next.coins = g.coins;
  next.lives = Math.min(3, g.lives + 1);
  next.completed = [...g.completed];
  next.entry = { score: next.score, coins: next.coins, lives: next.lives };
  next.status = "playing";
  return next;
}
export function restartLevel(g) {
  const fresh = createGame(g.world);
  Object.assign(fresh, g.entry);
  fresh.entry = { ...g.entry };
  fresh.completed = g.completed.filter((world) => world !== g.world);
  fresh.status = "playing";
  return fresh;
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
  g.time = Math.max(0, g.timeLimit - Math.floor(g.elapsed));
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
    e.x += e.dir * g.enemySpeed * dt;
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
  if (g.status === "playing" && g.x >= g.end - 45) {
    g.status = "won";
    g.score += g.time * 10;
    g.completed.push(g.world);
  }
}
