import test from "node:test";
import assert from "node:assert/strict";
import { createGame, step, jump, damage, FLOOR } from "./game.js";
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
