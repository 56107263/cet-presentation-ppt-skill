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


const jpg = async (png, q = 86) => b64(await sharp(png).jpeg({ quality: q }).toBuffer(), "jpeg");

// Blueprint: navy with a fine grid and heavier lines every 6 squares
function blueprint(base = "0E2C4E", fine = "1B3D63", major = "2B5384") {
  return once(`bp|${base}`, async () => {
    let g = "";
    for (let x = 0; x <= 2000; x += 25) g += `<line x1="${x}" y1="0" x2="${x}" y2="1125" stroke="#${x % 150 ? fine : major}" stroke-width="${x % 150 ? 1 : 1.6}"/>`;
    for (let y = 0; y <= 1125; y += 25) g += `<line x1="0" y1="${y}" x2="2000" y2="${y}" stroke="#${y % 150 ? fine : major}" stroke-width="${y % 150 ? 1 : 1.6}"/>`;
    return jpg(await svgPng(2000, 1125, `<rect width="2000" height="1125" fill="#${base}"/>${g}`));
  });
}

// Transparent speckle laid over a whole slide (risograph ink texture)
function speckle(alphaMax = 26) {
  return once(`speckle|${alphaMax}`, async () => {
    const W = 1333, H = 750, r = rng("speckle"), buf = Buffer.alloc(W * H * 4);
    for (let i = 0; i < W * H; i++) { buf[i * 4] = 30; buf[i * 4 + 1] = 30; buf[i * 4 + 2] = 40; buf[i * 4 + 3] = r() < 0.5 ? 0 : Math.floor(r() * alphaMax); }
    return b64(await sharp(buf, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer());
  });
}

// Comic: cream with halftone dots fading out from two corners
function halftone(base = "FFF3D6", dot = "F6C451") {
  return once(`ht|${base}|${dot}`, async () => {
    let d = "";
    for (let y = 0; y < 1125; y += 26) for (let x = 0; x < 2000; x += 26) {
      const t = Math.max(0, 1 - Math.hypot(x - 2000, y) / 620, 1 - Math.hypot(x, y - 1125) / 560), rr = 9 * t;
      if (rr > 0.6) d += `<circle cx="${x + ((y / 26) % 2 ? 13 : 0)}" cy="${y}" r="${rr.toFixed(1)}"/>`;
    }
    return jpg(await svgPng(2000, 1125, `<rect width="2000" height="1125" fill="#${base}"/><g fill="#${dot}" opacity=".55">${d}</g>`));
  });
}

// Soft glass: blurred pastel blobs
function mesh(cols = ["BDEBD9", "C3D4FF", "E2CFF1", "FFE1C4"], base = "F3F4FA") {
  return once(`mesh|${cols.join()}`, async () => {
    const [a, b, c, d] = cols;
    const png = await svgPng(2000, 1125, `<rect width="2000" height="1125" fill="#${base}"/><circle cx="260" cy="180" r="460" fill="#${a}"/><circle cx="1780" cy="120" r="520" fill="#${b}"/><circle cx="1500" cy="1080" r="520" fill="#${c}"/><circle cx="160" cy="1100" r="420" fill="#${d}"/><circle cx="900" cy="560" r="300" fill="#${base}"/>`);
    return jpg(await sharp(png).blur(140).png().toBuffer(), 88);
  });
}

// Washi paper: warm off-white with faint curved fibres
function washi(base = "F5F1E8", fibre = "E3DAC8") {
  return once(`washi|${base}`, async () => {
    const r = rng("washi");
    let f = "";
    for (let k = 0; k < 420; k++) {
      const x = r() * 2000, y = r() * 1125, l = 30 + r() * 120, a = r() * Math.PI;
      const x2 = x + l * Math.cos(a), y2 = y + l * Math.sin(a), cx = (x + x2) / 2 + (r() - 0.5) * 40, cy = (y + y2) / 2 + (r() - 0.5) * 40;
      f += `<path d="M${x.toFixed(0)},${y.toFixed(0)} Q${cx.toFixed(0)},${cy.toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}"/>`;
    }
    return jpg(await svgPng(2000, 1125, `<rect width="2000" height="1125" fill="#${base}"/><g fill="none" stroke="#${fibre}" stroke-width="1.4" opacity=".8">${f}</g>`));
  });
}

// Any SVG drawn at 150 px per inch, as a data URI (shapes the slide format cannot draw: stars, bubbles, arcs)
const shape = (wIn, hIn, inner) => svgPng(Math.round(wIn * 150), Math.round(hIn * 150), inner).then((b) => b64(b));

module.exports = { hexGrid, grainBg, blueprint, speckle, halftone, mesh, washi, shape, once, svgPng };
