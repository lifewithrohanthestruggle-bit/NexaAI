import { W, H, FLOOR } from "./game.js";
export function hero(ctx, x, y, scale = 1, frame = 0) {
  const pixels = [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...BBBSSBS......",
    "..BSBSSS BSS....",
    "..BSBBSSSBSSS...",
    "...BSSSSBBBB....",
    ".....SSSSSS.....",
    "...RRBRRBR......",
    "..RRRBRRBRRR....",
    ".RRRRBBBBRRRR...",
    ".SSRB YBY BRSS..",
    ".SSSBBBBBBSSS...",
    "...BBBBBBBB.....",
    "...BBB..BBB.....",
    "..BBB....BBB....",
    ".BBBB....BBBB...",
  ];
  const colors = { R: "#e63f2e", B: "#553320", S: "#ffc08d", Y: "#ffdb50" };
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  pixels.forEach((row, j) =>
    [...row].forEach((p, i) => {
      if (colors[p]) {
        ctx.fillStyle = j > 6 && p === "B" ? "#3266a3" : colors[p];
        ctx.fillRect(
          i * 2.5 + (j > 12 ? Math.sin(frame) * 1.5 : 0),
          j * 2.5,
          2.6,
          2.6,
        );
      }
    }),
  );
  ctx.restore();
}
function cloud(c, x, y, s = 1) {
  c.fillStyle = "#ffffffd9";
  for (const [a, b, w, h] of [
    [0, 15, 80, 24],
    [15, 0, 34, 35],
    [43, 8, 30, 28],
  ])
    c.fillRect(x + a * s, y + b * s, w * s, h * s);
  c.fillStyle = "#e2f2e9";
  c.fillRect(x + 8 * s, y + 39 * s, 65 * s, 5 * s);
}
function hill(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w * 0.18, y - h * 0.48);
  c.lineTo(x + w * 0.38, y - h * 0.88);
  c.lineTo(x + w * 0.5, y - h);
  c.lineTo(x + w * 0.62, y - h * 0.88);
  c.lineTo(x + w * 0.82, y - h * 0.48);
  c.lineTo(x + w, y);
  c.fill();
}
export function draw(c, g, t) {
  c.clearRect(0, 0, W, H);
  c.fillStyle =
    g.world === 3 ? "#353956" : g.world === 2 ? "#d9e8ce" : "#c5e9ec";
  c.fillRect(0, 0, W, H);
  for (let i = -1; i < 6; i++) {
    const x = i * 330 - g.camera * 0.18;
    hill(
      c,
      x,
      365,
      410,
      155,
      g.world === 3
        ? i % 2
          ? "#666785"
          : "#505674"
        : i % 2
          ? "#a9ceb5"
          : "#bad8bd",
    );
    hill(c, x + 190, 365, 250, 105, g.world === 3 ? "#777a95" : "#96c7a3");
  }
  if (g.world === 3) {
    c.fillStyle = "#fff0bd";
    c.fillRect(815, 35, 36, 36);
    c.fillStyle = "#353956";
    c.fillRect(806, 27, 30, 30);
    for (let i = 0; i < 32; i++) {
      c.globalAlpha = 0.45 + Math.sin(t * 2 + i) * 0.3;
      c.fillStyle = "#fff5cf";
      c.fillRect((i * 137 + 24) % W, 20 + ((i * 53) % 175), 3, 3);
    }
    c.globalAlpha = 1;
  } else {
    for (let i = 0; i < 6; i++)
      cloud(
        c,
        i * 265 + 55 - g.camera * 0.25,
        45 + (i % 3) * 29,
        0.7 + (i % 2) * 0.35,
      );
    if (g.world === 2) {
      for (let i = 0; i < 14; i++) {
        const x = i * 125 - g.camera * 0.3;
        c.fillStyle = "#7d9060";
        c.fillRect(x + 28, 200, 13, 165);
        hill(c, x - 25, 290, 120, 140, "#7fa271");
        hill(c, x - 12, 235, 94, 115, "#92b280");
      }
    }
  }
  c.save();
  c.translate(-g.camera, 0);
  for (let i = 0; i < Math.ceil(g.end / 265) + 2; i++) {
    const x = i * 265 + 15;
    hill(c, x, 365, 110, 45, "#4e9b61");
    hill(c, x + 45, 365, 100, 33, "#68af6c");
    c.fillStyle = "#37754c";
    c.fillRect(x + 40, 345, 4, 8);
    c.fillRect(x + 64, 345, 4, 8);
  }
  c.fillStyle = "#78ac43";
  c.fillRect(0, FLOOR, g.end + 300, 11);
  c.fillStyle = "#d8a36c";
  c.fillRect(0, FLOOR + 11, g.end + 300, H - FLOOR);
  c.fillStyle = "#8d673e";
  c.fillRect(0, FLOOR + 11, g.end + 300, 4);
  for (let x = 0; x < g.end + 300; x += 32) {
    c.fillStyle = "#ead09a";
    c.fillRect(x, FLOOR + 6, 18, 4);
    for (let y = 391; y < H; y += 27) {
      c.fillStyle = "#bd8754";
      c.fillRect(x + (y % 2) * 8, y, 5, 5);
      c.fillStyle = "#e6bc81";
      c.fillRect(x + 14, y + 12, 7, 4);
    }
  }
  for (const p of g.platforms) {
    for (let x = p.x; x < p.x + p.w; x += 30) {
      c.fillStyle = "#a85c35";
      c.fillRect(x, p.y, 29, 32);
      c.fillStyle = "#e5a166";
      c.fillRect(x + 2, p.y + 2, 25, 12);
      c.fillRect(x + 2, p.y + 16, 11, 12);
      c.fillRect(x + 16, p.y + 16, 11, 12);
    }
    c.fillStyle = "#ffcf51";
    c.fillRect(p.x + 60, p.y, 30, 30);
    c.strokeStyle = "#b58430";
    c.lineWidth = 2;
    c.strokeRect(p.x + 61, p.y + 1, 28, 28);
    c.fillStyle = "#fff0ab";
    c.font = "bold 23px monospace";
    c.fillText("?", p.x + 68, p.y + 24);
  }
  for (const p of g.pipes) {
    c.fillStyle = "#357347";
    c.fillRect(p.x, p.y, p.w, p.h);
    c.fillStyle = "#63ae5e";
    c.fillRect(p.x + 6, p.y + 5, p.w - 15, p.h - 5);
    c.fillStyle = "#a1d676";
    c.fillRect(p.x + 10, p.y + 7, 9, p.h - 7);
    c.fillStyle = "#2f6940";
    c.fillRect(p.x - 5, p.y, p.w + 10, 20);
    c.fillStyle = "#75bb66";
    c.fillRect(p.x - 2, p.y + 3, p.w + 4, 13);
    c.fillStyle = "#afe184";
    c.fillRect(p.x + 3, p.y + 3, 12, 13);
  }
  for (const coin of g.tokens) {
    if (coin.taken) continue;
    const width = 7 + Math.abs(Math.sin(t * 2 + coin.x)) * 3;
    c.fillStyle = "#c18d27";
    c.fillRect(coin.x - width, coin.y - 12, width * 2, 24);
    c.fillStyle = "#ffdb56";
    c.fillRect(coin.x - width + 2, coin.y - 10, width * 2 - 4, 20);
    c.fillStyle = "#fff4aa";
    c.fillRect(coin.x - 2, coin.y - 7, 3, 13);
  }
  for (const e of g.enemies) {
    if (e.dead) continue;
    c.fillStyle = "#713f2b";
    c.fillRect(e.x + 6, e.y, 18, 6);
    c.fillRect(e.x, e.y + 6, 30, 13);
    c.fillStyle = "#c48a56";
    c.fillRect(e.x + 5, e.y + 19, 20, 7);
    c.fillStyle = "#3f3028";
    c.fillRect(e.x - 2, e.y + 24, 14, 5);
    c.fillRect(e.x + 19, e.y + 24, 14, 5);
    c.fillStyle = "#fff5d5";
    c.fillRect(e.x + 5, e.y + 8, 6, 7);
    c.fillRect(e.x + 19, e.y + 8, 6, 7);
    c.fillStyle = "#332b28";
    c.fillRect(e.x + 8, e.y + 10, 3, 5);
    c.fillRect(e.x + 19, e.y + 10, 3, 5);
  }
  c.fillStyle = "#fff9df";
  c.fillRect(g.end - 22, 155, 5, 210);
  c.fillStyle = "#e74c36";
  c.beginPath();
  c.moveTo(g.end - 17, 163);
  c.lineTo(g.end + 46, 180);
  c.lineTo(g.end - 17, 200);
  c.fill();
  c.fillStyle = "#e8c96b";
  c.fillRect(g.end - 25, 147, 11, 11);
  if (!g.invincible || Math.floor(t * 12) % 2 === 0)
    hero(c, g.x - 5, g.y, 1, g.vx ? t * 15 : 0);
  c.restore();
}
