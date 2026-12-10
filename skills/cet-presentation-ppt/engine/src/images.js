"use strict";
// Photos: load from <project>/img/raw/<key>.(jpg|jpeg|png|webp), crop to the box, optional
// grayscale / duotone / rounded / circle mask. Missing photos become a labelled placeholder,
// so a deck always builds; `check` lists what is missing.
const sharp = require("sharp");
const { b64, hexRgb, fs, path } = require("./util");

const S = 160; // pixels per inch for photos (≈ 2× screen at 100%)

function findPhoto(proj, key) {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const f = path.join(proj.imgDir, `${key}.${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

async function placeholder(wIn, hIn, label, tint = "C9D3CC") {
  const PW = Math.round(wIn * S), PH = Math.round(hIn * S);
  const [r, g, b] = hexRgb(tint);
  let lines = "";
  for (let x = -PH; x < PW; x += 28) lines += `<line x1="${x}" y1="${PH}" x2="${x + PH}" y2="0" stroke="rgb(255,255,255)" stroke-opacity="0.35" stroke-width="6"/>`;
  const fs1 = Math.max(14, Math.min(40, PW / 14));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}"><rect width="${PW}" height="${PH}" fill="rgb(${r},${g},${b})"/>${lines}
    <text x="${PW / 2}" y="${PH / 2}" font-family="Arial" font-size="${fs1}" fill="#3a4a40" text-anchor="middle" dominant-baseline="middle">photo: ${String(label).replace(/[<&>]/g, "")}</text></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

const memo = new Map();
// returns a data URI sized for a wIn × hIn box
async function photo(proj, key, wIn, hIn, o = {}) {
  const k = JSON.stringify([key, wIn.toFixed(2), hIn.toFixed(2), o]);
  if (memo.has(k)) return memo.get(k);
  const buf = await photoBuf(proj, key, wIn, hIn, o);
  const out = buf.length > 900e3 && !o.shape ? b64(await sharp(buf).jpeg({ quality: 86 }).toBuffer(), "jpeg") : b64(buf);
  memo.set(k, out);
  return out;
}

// same, as a PNG Buffer (for compositing)
async function photoBuf(proj, key, wIn, hIn, o = {}) {
  const PW = Math.max(8, Math.round(wIn * S)), PH = Math.max(8, Math.round(hIn * S));
  const src = findPhoto(proj, key);
  let buf;
  if (!src) {
    proj.warn(`photo missing: img/raw/${key}.jpg (placeholder used)`);
    buf = await placeholder(wIn, hIn, key, o.tint);
  } else {
    let im = sharp(src).rotate().resize(PW, PH, { fit: "cover", position: o.pos || "centre" });
    if (o.mod) im = im.modulate(o.mod); // light colour grading, e.g. { saturation: 0.9, brightness: 0.95 }
    if (o.mode === "gray") buf = await im.grayscale().linear(o.contrast || 1.12, -12).toColourspace("srgb").png().toBuffer();
    else if (o.mode === "duo") {
      const { data, info } = await im.grayscale().normalise().raw().toBuffer({ resolveWithObject: true });
      const a = hexRgb(o.c1 || "10251A"), c = hexRgb(o.c2 || "F4F1EA"), out = Buffer.alloc(PW * PH * 3);
      for (let i = 0; i < PW * PH; i++) {
        const t = data[i * info.channels] / 255;
        for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.round(a[j] + (c[j] - a[j]) * t);
      }
      buf = await sharp(out, { raw: { width: PW, height: PH, channels: 3 } }).png().toBuffer();
    } else buf = await im.png().toBuffer();
  }
  if (o.shape === "round" || o.shape === "circle") {
    const r = o.shape === "circle" ? Math.min(PW, PH) / 2 : (o.r || 0.15) * S;
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}">${o.shape === "circle" ? `<ellipse cx="${PW / 2}" cy="${PH / 2}" rx="${PW / 2}" ry="${PH / 2}" fill="#fff"/>` : `<rect width="${PW}" height="${PH}" rx="${r}" fill="#fff"/>`}</svg>`);
    buf = await sharp(buf).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  }
  return buf;
}

// "Artist · CC BY-SA 4.0" for the small credit line on each slide
function credit(proj, key) {
  const c = proj.credits[key];
  if (!c || c.own) return null; // { "own": true } = the user's own photo: no credit line
  let a = String(c.artist || "").replace(/\s*\(.*$/, "").replace(/^photo taken by flickr user /i, "").replace(/^User:/, "").trim();
  if (!a || /Unknown author/i.test(a)) a = "Unknown photographer";
  return `${a} · ${c.license || "see source"}`;
}

module.exports = { photo, photoBuf, credit, findPhoto, S };
