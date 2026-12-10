"use strict";
// Text measurement without a renderer: average glyph widths per font family (in em),
// greedy word wrap, then pick the largest font size that fits the box.
// It is an estimate (±10%), so boxes keep a little slack; `check` reports anything that
// had to fall to the minimum size, and the render step lets you look at the real result.

const FONTS = {
  //            lower  upper  digit space punct  bold×
  "Georgia":     [0.50, 0.68, 0.60, 0.24, 0.30, 1.08],
  "Cambria":     [0.48, 0.64, 0.55, 0.22, 0.29, 1.06],
  "Calibri":     [0.45, 0.58, 0.51, 0.23, 0.27, 1.05],
  "Arial":       [0.50, 0.66, 0.56, 0.28, 0.30, 1.08],
  "Arial Black": [0.61, 0.78, 0.67, 0.33, 0.36, 1.00],
  "Courier New": [0.60, 0.60, 0.60, 0.60, 0.60, 1.00],
  "Consolas":    [0.55, 0.55, 0.55, 0.55, 0.55, 1.00],
  "Trebuchet MS":[0.49, 0.62, 0.53, 0.30, 0.30, 1.07],
  "Caveat":      [0.36, 0.48, 0.42, 0.20, 0.22, 1.05],
};

function charW(ch, m) {
  if (/[⺀-鿿豈-﫿＀-￯]/.test(ch)) return 1.0; // CJK / full-width
  if (ch === " ") return m[3];
  if (/[a-z]/.test(ch)) return /[ilfjtr]/.test(ch) ? m[0] * 0.6 : /[mw]/.test(ch) ? m[0] * 1.55 : m[0];
  if (/[A-Z]/.test(ch)) return /[IJ]/.test(ch) ? m[1] * 0.5 : /[MW]/.test(ch) ? m[1] * 1.3 : m[1];
  if (/[0-9]/.test(ch)) return m[2];
  if (/[—–%&@#$€£]/.test(ch)) return m[1];
  return m[4];
}

// Measured advance widths (em) for the deck fonts — see tools/calibrate-fonts.js
let METRICS = {};
try { METRICS = require("./metrics.json"); } catch { /* fall back to the averages above */ }
const SAFETY = 1.03; // PowerPoint / LibreOffice / Keynote differ slightly

// width (inches) of a string at `pt`
function textWidth(str, pt, font = "Arial", o = {}) {
  const s = o.caps ? String(str).toUpperCase() : String(str);
  const table = METRICS[font] && METRICS[font][o.bold ? "bold" : "regular"];
  const m = FONTS[font] || FONTS.Arial;
  let em = 0;
  for (const ch of s) {
    if (table && table[ch] != null) em += table[ch];
    else if (/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch)) em += 1.0;
    else em += charW(ch, m) * (o.bold && !table ? m[5] : 1);
  }
  em += ((o.charSpacing || 0) * s.length) / pt; // charSpacing is in pt
  return (em * pt * SAFETY) / 72;
}

// number of lines when wrapping `text` into width w (inches)
function countLines(text, pt, w, font, o = {}) {
  let lines = 0;
  for (const para of String(text).split("\n")) {
    const words = para.split(/(\s+)/).filter((x) => x.length);
    let cur = 0, n = 1;
    for (const wd of words) {
      const ww = textWidth(wd, pt, font, o);
      if (/^\s+$/.test(wd)) { cur += ww; continue; }
      if (cur > 0 && cur + ww > w) { n++; cur = ww; } else cur += ww;
      while (cur > w * 1.02) { n++; cur -= w; } // a single word wider than the box
    }
    lines += n;
  }
  return lines;
}

// natural line height of each font (ascent + descent, in em) — PowerPoint's line spacing multiplies this
const LINE = { Georgia: 1.14, Cambria: 1.17, Calibri: 1.22, Arial: 1.15, "Arial Black": 1.41, "Courier New": 1.13, Consolas: 1.17, "Trebuchet MS": 1.16, Caveat: 1.26 };
const lineH = (pt, ls = 1, font) => (pt * (LINE[font] || 1.2) * ls * 1.04) / 72;

// largest size in [min, max] (0.5 pt steps) so that text fits in w × h
function fitSize(text, w, h, o = {}) {
  const { max = 18, min = 8, font = "Arial", ls = 1, maxLines } = o;
  for (let pt = max; pt >= min; pt -= 0.5) {
    const n = countLines(text, pt, w, font, o);
    if ((!maxLines || n <= maxLines) && n * lineH(pt, ls, font) <= h + 0.01) return { pt, lines: n, ok: true };
  }
  return { pt: min, lines: countLines(text, min, w, font, o), ok: false };
}

// Balanced line breaks for display text: same number of lines as the greedy wrap, but lines of
// similar length, so a title never ends with one lonely word. Returns the text with "\n" breaks, or null.
function balance(text, pt, w, font, o = {}) {
  if (/\n/.test(text)) return null;
  const n = countLines(text, pt, w, font, o);
  if (n < 2) return null;
  let lo = w * 0.3, hi = w;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (countLines(text, pt, mid, font, o) <= n) hi = mid; else lo = mid; }
  const words = text.split(/\s+/).filter(Boolean), sp = textWidth(" ", pt, font, o), lines = [];
  let cur = [], cw = 0;
  for (const wd of words) {
    const ww = textWidth(wd, pt, font, o);
    if (cur.length && cw + sp + ww > hi) { lines.push(cur.join(" ")); cur = [wd]; cw = ww; } else { cw += (cur.length ? sp : 0) + ww; cur.push(wd); }
  }
  lines.push(cur.join(" "));
  return lines.length === n ? lines.join("\n") : null;
}

const plain = (t) => (Array.isArray(t) ? t.map((r) => (typeof r === "string" ? r : r.text + (r.options && r.options.breakLine ? "\n" : ""))).join("") : String(t ?? ""));

module.exports = { FONTS, textWidth, countLines, fitSize, lineH, plain, balance };
