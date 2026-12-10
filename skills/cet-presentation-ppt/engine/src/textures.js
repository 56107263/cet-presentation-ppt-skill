"use strict";
// Generated backgrounds (no image files shipped, no licences to track).
const sharp = require("sharp");
const { b64, hexRgb, rng } = require("./util");

const memo = new Map();
const once = async (k, fn) => { if (!memo.has(k)) memo.set(k, await fn()); return memo.get(k); };
const svgPng = (w, h, inner) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${inner}</svg>`)).png().toBuffer();

// Hexagon grid (Lab cards)
function hexGrid(base = "F3F7F1", line = "DEE8DC", r = 52) {
  return once(`hex|${base}|${line}`, async () => {
    const W = 2000, H = 1125, h = r * Math.sqrt(3);
    let p = "";
    for (let row = -1; row * h < H + h; row++) for (let col = -1; col * r * 1.5 < W + r; col++) {
      const cx = col * r * 1.5, cy = row * h + (col % 2 ? h / 2 : 0);
      const pts = [...Array(6)].map((_, k) => `${(cx + r * Math.cos(Math.PI / 3 * k)).toFixed(1)},${(cy + r * Math.sin(Math.PI / 3 * k)).toFixed(1)}`).join(" ");
      p += `<polygon points="${pts}"/>`;
    }
    const png = await svgPng(W, H, `<rect width="${W}" height="${H}" fill="#${base}"/><g fill="none" stroke="#${line}" stroke-width="2">${p}</g>`);
    return b64(await sharp(png).jpeg({ quality: 86 }).toBuffer(), "jpeg");
  });
}

// Plain off-white with very light grain (Editorial / Swiss)
function grainBg(base = "FFFFFF", amp = 3) {
  return once(`grain|${base}|${amp}`, async () => {
    const W = 1600, H = 900, c = hexRgb(base), r = rng(base), buf = Buffer.alloc(W * H * 3);
    for (let i = 0; i < W * H; i++) { const n = (r() - 0.5) * 2 * amp; for (let k = 0; k < 3; k++) buf[i * 3 + k] = Math.max(0, Math.min(255, c[k] + n)); }
    return b64(await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 85 }).toBuffer(), "jpeg");
  });
}

module.exports = { hexGrid, grainBg, once, svgPng };
