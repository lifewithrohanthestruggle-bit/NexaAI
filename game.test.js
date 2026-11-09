import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  step,
  jump,
  damage,
  FLOOR,
  nextLevel,
  restartLevel,
} from "./game.js";
test("ready and paused games do not move", () => {
  const g = createGame();
  step(g, { right: true }, 0.03);
  assert.equal(g.x, 70);
  g.status = "paused";
  step(g, { right: true }, 0.03);
  assert.equal(g.elapsed, 0);
});
test("movement, jump and landing", () => {
  const g = createGame();
  g.status = "playing";
  step(g, { right: true }, 0.03);
  assert.ok(g.x > 70);
  assert.equal(jump(g), true);
  assert.equal(jump(g), false);
  for (let i = 0; i < 60; i++) step(g, {}, 0.02);
  assert.equal(g.y, FLOOR - 40);
  assert.ok(g.grounded);
});
test("coins award points once", () => {
  const g = createGame();
  g.status = "playing";
  g.x = 170;
  step(g, {}, 0.02);
  assert.equal(g.coins, 1);
  assert.equal(g.score, 100);
  step(g, {}, 0.02);
  assert.equal(g.coins, 1);
});
test("lives, grace period and game over", () => {
  const g = createGame();
  g.status = "playing";
  damage(g);
  assert.equal(g.lives, 2);
  damage(g);
  assert.equal(g.lives, 2);
  g.invincible = 0;
  damage(g);
  g.invincible = 0;
  damage(g);
  assert.equal(g.status, "lost");
});
test("flag wins and timer expires", () => {
  const g = createGame();
  g.status = "playing";
  g.x = g.end - 40;
  step(g, {}, 0.02);
  assert.equal(g.status, "won");
  const h = createGame();
  h.status = "playing";
  h.elapsed = 180;
  step(h, {}, 0.02);
  assert.equal(h.status, "lost");
});
test("landing on an enemy defeats it", () => {
  const g = createGame();
  g.status = "playing";
  const e = g.enemies[0];
  g.x = e.x;
  g.y = e.y - 41;
  g.vy = 100;
  step(g, {}, 0.02);
  assert.ok(e.dead);
  assert.equal(g.score, 200);
});

test("each world has a distinct route and increasing challenge", () => {
  const games = [1, 2, 3].map(createGame);
  for (let i = 1; i < games.length; i++) {
    assert.notDeepEqual(games[i].platforms, games[i - 1].platforms);
    assert.ok(games[i].end > games[i - 1].end);
    assert.ok(games[i].enemySpeed > games[i - 1].enemySpeed);
    assert.ok(games[i].enemies.length > games[i - 1].enemies.length);
  }
  assert.throws(() => createGame(4), RangeError);
});

test("winning awards the time bonus and completion only once", () => {
  const g = createGame();
  g.status = "playing";
  g.x = g.end - 40;
  step(g, {}, 0.02);
  const score = g.score;
  step(g, {}, 0.02);
  assert.equal(g.score, score);
  assert.equal(score, 1800);
  assert.deepEqual(g.completed, [1]);
});

test("next level carries rewards, restores one heart, and resets the route", () => {
  const g = createGame();
  assert.equal(nextLevel(g), null);
  Object.assign(g, {
    status: "won",
    score: 2500,
    coins: 7,
    lives: 1,
    completed: [1],
  });
  const next = nextLevel(g);
  assert.equal(next.world, 2);
  assert.equal(next.status, "playing");
  assert.equal(next.score, 2500);
  assert.equal(next.coins, 7);
  assert.equal(next.lives, 2);
  assert.equal(next.x, 70);
  assert.equal(next.elapsed, 0);
  assert.ok(next.tokens.every((c) => !c.taken));
  assert.deepEqual(next.completed, [1]);
  g.lives = 3;
  assert.equal(nextLevel(g).lives, 3);
});

test("retry restores level-entry rewards and lives without duplicating points", () => {
  const g = createGame();
  Object.assign(g, {
    status: "won",
    score: 2000,
    coins: 6,
    lives: 2,
    completed: [1],
  });
  const second = nextLevel(g);
  Object.assign(second, { status: "lost", score: 2400, coins: 10, lives: 0 });
  const retry = restartLevel(second);
  assert.equal(retry.world, 2);
  assert.equal(retry.score, 2000);
  assert.equal(retry.coins, 6);
  assert.equal(retry.lives, 3);
  assert.equal(retry.status, "playing");
  assert.deepEqual(retry.completed, [1]);
});

test("twilight uses its own timer and final victory has no next level", () => {
  const g = createGame(3);
  assert.equal(g.time, 165);
  g.status = "playing";
  g.elapsed = 165;
  step(g, {}, 0.02);
  assert.equal(g.status, "lost");
  g.status = "won";
  assert.equal(nextLevel(g), null);
});

test("all three routes can be completed with ordinary movement and jumping", () => {
  let g = createGame();
  g.status = "playing";
  for (let world = 1; world <= 3; world++) {
    for (let i = 0; i < 2000 && g.status === "playing"; i++) {
      jump(g);
      step(g, { right: true }, 1 / 60);
    }
    assert.equal(g.status, "won", `world ${world} must be traversable`);
    assert.deepEqual(
      g.completed,
      Array.from({ length: world }, (_, i) => i + 1),
    );
    if (world < 3) g = nextLevel(g);
  }
  assert.equal(nextLevel(g), null);
});
