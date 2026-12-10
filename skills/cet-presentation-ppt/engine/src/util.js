"use strict";
// Small helpers shared by every module.
const fs = require("fs");
const path = require("path");

const W = 13.333, H = 7.5; // LAYOUT_WIDE, inches
const b64 = (buf, type = "png") => `image/${type};base64,` + buf.toString("base64");
const hexRgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbHex = (r) => r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a, b, t) => rgbHex(hexRgb(a).map((v, i) => v + (hexRgb(b)[i] - v) * t));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pad2 = (n) => String(n).padStart(2, "0");
const oneLine = (t) => String(t || "").replace(/\s*\n\s*/g, " ");
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
const wordCount = (s) => String(s || "").split(/\s+/).filter(Boolean).length;
const mmss = (t) => `${Math.floor(t / 60)}′${pad2(Math.round(t % 60))}″`;
const ensureDir = (d) => { fs.mkdirSync(d, { recursive: true }); return d; };
const readJson = (f, dflt) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : dflt);
const slug = (s) => String(s).normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-") || "deck";
const xmlEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Deterministic pseudo-random numbers (so decorations stay the same between builds)
function rng(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// photo reference: "key" | ["key", "caption", "position"] | {key, caption, pos}
function photoRef(p) {
  if (!p) return null;
  if (typeof p === "string") return { key: p, caption: "", pos: "centre" };
  if (Array.isArray(p)) return { key: p[0], caption: p[1] || "", pos: p[2] || "centre" };
  return { key: p.key, caption: p.caption || "", pos: p.pos || "centre" };
}

// Office file properties (docProps/core.xml). Nothing is ever shown on the slides or pages; the only mark is
// this text in the hidden author fields. Subject, description and keywords are emptied.
const FILE_MARK = "Better call Saul";
function stampCore(xml) {
  const set = (x, tag, val) => {
    const re = new RegExp(`<${tag}(?:\\s[^>]*)?(?:/>|>[^<]*</${tag}>)`);
    return re.test(x) ? x.replace(re, `<${tag}>${val}</${tag}>`) : x.replace("</cp:coreProperties>", `<${tag}>${val}</${tag}></cp:coreProperties>`);
  };
  let x = set(xml, "dc:creator", FILE_MARK);
  x = set(x, "cp:lastModifiedBy", FILE_MARK);
  for (const t of ["dc:subject", "dc:description", "cp:keywords"]) x = x.replace(new RegExp(`<${t}>[^<]*</${t}>`), `<${t}></${t}>`);
  return x;
}

module.exports = { FILE_MARK, stampCore, W, H, b64, hexRgb, rgbHex, mix, clamp, pad2, oneLine, cap, wordCount, mmss, ensureDir, readJson, slug, xmlEsc, rng, photoRef, path, fs };
