"use strict";
// Shared theme behaviour. Each theme (broadsheet, lab, editorial, swiss) overrides the parts that
// give it its look; layouts only call these primitives, so every layout works in every theme.
const { W, H, mix } = require("../util");
const { fitSize, plain, textWidth, balance } = require("../fit");
const { iconPng } = require("../icons");
const images = require("../images");

const SECTIONS = { cover: "Context", solution: "Solution", evidence: "Benefits", challenges: "Challenges", conclusion: "Conclusion", references: "References", thanks: "Thank you" };
const NAV = ["cover", "solution", "evidence", "challenges", "conclusion"];
const shadow = (o = {}) => ({ type: "outer", color: "000000", opacity: o.opacity ?? 0.16, blur: o.blur ?? 6, offset: o.offset ?? 2, angle: 90 }); // fresh object every call

// "(Author, 2025)", "(Author, n.d.)", "(A, 2026a, 2026b)" — kept upright inside italic text
const CITE = /\([^()]*?(?:\d{4}|n\.d\.)[a-z]?\)/;
function uprightCites(s) {
  const runs = [];
  const lines = s.split("\n");
  lines.forEach((line, i) => {
    const parts = line.split(/(\([^()]*?(?:\d{4}|n\.d\.)[a-z]?\))/).filter((t) => t !== "");
    if (!parts.length) parts.push(" ");
    parts.forEach((t, k) => runs.push({ text: t, options: { italic: !CITE.test(t), breakLine: k === parts.length - 1 && i < lines.length - 1 } }));
  });
  return runs;
}

// Text that shrinks until it fits its box. Returns the size used.
function fit(X, str, box, o = {}) {
  const font = o.font || X.T.fonts.body;
  let s = o.caps && typeof str === "string" ? str.toUpperCase() : str;
  const paraGap = o.paraAfter ? (plain(s).split("\n").length - 1) * o.paraAfter / 72 : 0;
  const f = fitSize(plain(s), o.measureW || box.w, box.h - paraGap, { max: o.size || 16, min: o.min || 10, font, bold: o.bold, ls: o.ls || 1, charSpacing: o.charSpacing, maxLines: o.maxLines });
  if (!f.ok && !o.quiet) X.warn(`text may not fit, shorten it: "${plain(s).replace(/\s+/g, " ").slice(0, 60)}…"`);
  // display text (titles, slogans, big words): balance the lines so none ends with a lonely word
  if (typeof s === "string" && f.ok && (o.balance ?? f.pt >= 19)) s = balance(s, f.pt, o.measureW || box.w, font, { bold: o.bold, charSpacing: o.charSpacing }) || s;
  // APA: citations stay upright, even inside italic text such as a quoted rebuttal
  // (pptxgenjs only writes i="1", never i="0", so the box itself must not be italic)
  let italic = !!o.italic;
  if (italic && typeof s === "string" && CITE.test(s)) { s = uprightCites(s); italic = false; }
  X.slide.addText(s, {
    x: box.x, y: box.y, w: box.w, h: box.h, margin: 0, fontFace: font, fontSize: f.pt,
    color: o.color || X.T.c.ink, bold: !!o.bold, italic, align: o.align || "left", valign: o.valign || "top",
    lineSpacingMultiple: o.ls || 1, charSpacing: o.charSpacing, rotate: o.rotate, objectName: o.name,
    paraSpaceAfter: o.paraAfter, fill: o.fill ? { color: o.fill } : undefined,
  });
  return f.pt;
}

// helpers for boxes
const inset = (b, dx, dy = dx) => ({ x: b.x + dx, y: b.y + dy, w: b.w - 2 * dx, h: b.h - 2 * dy });

const base = {
  SECTIONS, NAV, shadow, fit, inset, W, H,
  area: { x: 0.6, y: 0.95, w: 12.13, h: 6.0 },
  titleBold: true,
  bodySize: 15,

  bg(X) { X.slide.background = { color: X.T.c.bg }; },
  chrome() {},

  rect(X, b, fill, o = {}) {
    X.slide.addShape(o.round ? "roundRect" : "rect", { x: b.x, y: b.y, w: b.w, h: b.h, rectRadius: o.round, fill: fill ? { color: fill, transparency: o.transparency || 0 } : { type: "none" }, line: o.line ? { color: o.line, width: o.lineW || 0.75, dashType: o.dash } : { type: "none" }, shadow: o.shadow ? shadow(o.shadow === true ? {} : o.shadow) : undefined, rotate: o.rotate });
  },
  hline(X, x, y, w, color, width = 0.75) { X.slide.addShape("line", { x, y, w, h: 0, line: { color, width } }); },
  vline(X, x, y, h, color, width = 0.75) { X.slide.addShape("line", { x, y, w: 0, h, line: { color, width } }); },

  title(X, text, box, o = {}) {
    const T = X.T;
    return fit(X, text, box, { font: T.fonts.head, size: o.size || 34, min: o.min || 20, bold: T.titleBold, color: o.color || T.c.ink, ls: 0.95, align: o.align, valign: o.valign || "top", italic: o.italic });
  },
  // labels are never smaller than the body text they introduce
  label(X, text, box, o = {}) {
    const T = X.T;
    return fit(X, text, box, { font: T.fonts.head, size: Math.max(o.size || T.bodySize, o.min || 11), min: o.min || 11, bold: true, color: o.color || T.c.accent, valign: o.valign || "top", align: o.align });
  },
  body(X, text, box, o = {}) {
    const T = X.T;
    return fit(X, text, box, { size: o.size || T.bodySize, min: o.min || 11, color: o.color || T.c.ink, ...o, font: o.font || T.fonts.body });
  },
  cite(X, text, box, o = {}) {
    if (!text) return;
    const T = X.T;
    fit(X, text, box, { font: T.fonts.cite || T.fonts.body, size: o.size || 10, min: 7.5, color: o.color || T.c.muted, quiet: true, valign: o.valign || "top", align: o.align });
  },

  // a photo inside box (caption included in the box). Themes override the frame.
  async photo(X, ref, box, o = {}) {
    const T = X.T;
    if (!ref) return;
    X.used.push(ref.key);
    const capH = ref.caption && !o.noCaption ? 0.3 : 0;
    const img = await images.photo(X.proj, ref.key, box.w, box.h - capH, { pos: ref.pos, mode: T.photoMode, tint: T.c.soft });
    X.slide.addImage({ data: img, x: box.x, y: box.y, w: box.w, h: box.h - capH });
    if (capH) fit(X, ref.caption, { x: box.x, y: box.y + box.h - capH + 0.05, w: box.w, h: capH - 0.05 }, { font: T.fonts.cite || T.fonts.body, size: 10, min: 8, color: T.c.muted, italic: true, quiet: true });
  },

  // card behind content; returns the inner box plus colours to use inside it
  panel(X, b, o = {}) {
    const T = X.T, tone = o.tone || "plain";
    const fill = { plain: T.c.panel, soft: T.c.soft, accent: T.c.accent, dark: T.c.deep }[tone];
    X.T.rect(X, b, fill, { shadow: tone === "plain" });
    const dark = tone === "accent" || tone === "dark";
    return { ...inset(b, 0.22, 0.2), ink: dark ? "FFFFFF" : T.c.ink, muted: dark ? mix(fill, "FFFFFF", 0.75) : T.c.muted, accent: dark ? "FFFFFF" : T.c.accent };
  },

  // big number + label + note + cite
  stat(X, b, s, o = {}) {
    const T = X.T, ink = o.ink || T.c.ink, acc = o.accent || T.c.accent, muted = o.muted || T.c.muted;
    if (b.w > b.h * 1.9) { // wide and short: number on the left, words on the right
      if (b.h > 1.8) b = { ...b, y: b.y + (b.h - 1.8) / 2, h: 1.8 }; // keep the words together
      const nw = Math.min(b.w * 0.42, 2.6);
      fit(X, s.big, { x: b.x, y: b.y, w: nw, h: b.h }, { font: T.fonts.stat || T.fonts.head, size: o.bigSize || 54, min: 18, bold: true, color: acc, valign: "middle", maxLines: 1 });
      const tb = { x: b.x + nw + 0.2, y: b.y, w: b.w - nw - 0.2, h: b.h };
      const citeH = s.cite ? 0.24 : 0, labH = s.note ? (tb.h - citeH) * 0.55 : tb.h - citeH;
      const pt = X.T.label(X, s.label, { ...tb, h: labH }, { color: ink, size: o.labelSize || T.bodySize, min: 11, valign: s.note ? "bottom" : "middle" });
      if (s.note) X.T.body(X, s.note, { x: tb.x, y: tb.y + labH, w: tb.w, h: tb.h - labH - citeH }, { color: muted, size: Math.min(pt, 12), min: 9.5 });
      X.T.cite(X, s.cite, { x: tb.x, y: tb.y + tb.h - citeH, w: tb.w, h: citeH }, { color: muted });
      return;
    }
    const bigH = Math.min(b.h * 0.38, 1.15);
    fit(X, s.big, { x: b.x, y: b.y, w: b.w, h: bigH }, { font: T.fonts.stat || T.fonts.head, size: o.bigSize || 54, min: 18, bold: true, color: acc, valign: "bottom", align: o.align, maxLines: 1 });
    let y = b.y + bigH + 0.06;
    const rest = b.h - bigH - 0.06, citeH = s.cite ? 0.26 : 0;
    const labH = s.note ? (rest - citeH) * 0.5 : rest - citeH;
    const pt = X.T.label(X, s.label, { x: b.x, y, w: b.w, h: labH }, { color: ink, size: o.labelSize || T.bodySize, min: 11, align: o.align });
    y += labH;
    if (s.note) { X.T.body(X, s.note, { x: b.x, y, w: b.w, h: rest - citeH - labH }, { color: muted, size: Math.min(pt, 13), min: 10, align: o.align }); y = b.y + b.h - citeH; }
    X.T.cite(X, s.cite, { x: b.x, y: b.y + b.h - citeH, w: b.w, h: citeH }, { color: muted, align: o.align });
  },

  async icon(X, name, b, o = {}) {
    const T = X.T, d = Math.min(b.w, b.h);
    X.T.rect(X, { x: b.x, y: b.y, w: d, h: d }, o.fill || T.c.accent, { round: d / 2 });
    X.slide.addImage({ data: await iconPng(name, o.color || "FFFFFF", d * 0.6), x: b.x + d * 0.2, y: b.y + d * 0.2, w: d * 0.6, h: d * 0.6 });
  },
  async plainIcon(X, name, b, color) {
    const d = Math.min(b.w, b.h);
    X.slide.addImage({ data: await iconPng(name, color || X.T.c.accent, d, 11), x: b.x, y: b.y, w: d, h: d });
  },

  numeral(X, n, b, o = {}) {
    const T = X.T;
    fit(X, String(n).padStart(2, "0"), b, { font: T.fonts.stat || T.fonts.head, size: o.size || 30, min: 14, bold: true, color: o.color || T.c.accent, valign: o.valign || "top", align: o.align });
  },

  // kind: slogan | idea | motive | def | answer
  async callout(X, b, { kind, text, head }) {
    const T = X.T;
    const inner = X.T.panel(X, b, { tone: kind === "slogan" ? "accent" : "soft" });
    const hh = head ? 0.42 : 0;
    const pt = fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: kind === "slogan" ? T.fonts.head : T.fonts.body, size: kind === "slogan" ? 26 : 16, min: 11, color: inner.ink, bold: kind === "slogan", italic: kind === "idea", valign: "middle", align: kind === "slogan" ? "center" : "left" });
    if (head) fit(X, head, { ...inner, h: hh }, { font: T.fonts.head, size: pt, min: pt, bold: true, color: inner.accent, quiet: true });
  },

  async quote(X, b, q, o = {}) {
    const T = X.T;
    fit(X, "“", { x: b.x, y: b.y - 0.1, w: 0.8, h: 0.8 }, { font: "Georgia", size: 60, min: 40, bold: true, color: o.accent || T.c.accent, quiet: true });
    const citeH = q.cite ? 0.28 : 0;
    fit(X, q.claim, { x: b.x + 0.7, y: b.y, w: b.w - 0.7, h: b.h - citeH }, { font: T.fonts.body, size: o.size || 17, min: 11, italic: true, color: o.ink || T.c.ink });
    X.T.cite(X, q.cite, { x: b.x + 0.7, y: b.y + b.h - citeH, w: b.w - 0.7, h: citeH }, { color: o.muted });
  },

  arrow(X, b, dir = "right", o = {}) {
    const T = X.T, c = o.color || T.c.accent, w = o.width || 2.5;
    const ln = { color: c, width: w, endArrowType: "triangle" };
    if (dir === "right") X.slide.addShape("line", { x: b.x, y: b.y + b.h / 2, w: b.w, h: 0, line: ln });
    else X.slide.addShape("line", { x: b.x + b.w / 2, y: b.y, w: 0, h: b.h, line: ln });
  },

  bigText(X, text, b, o = {}) {
    const T = X.T;
    // prefer one line (no lonely last word) if it can stay reasonably large
    const one = fitSize(plain(text), b.w, b.h, { max: o.size || 72, min: Math.round((o.size || 72) * 0.55), font: T.fonts.display || T.fonts.head, bold: T.titleBold, maxLines: 1 });
    if (one.ok) o = { ...o, size: one.pt };
    return fit(X, text, b, { font: T.fonts.display || T.fonts.head, size: o.size || 72, min: 24, bold: T.titleBold, color: o.color || T.c.ink, align: o.align || "left", valign: o.valign || "middle", italic: o.italic, ls: 0.9 });
  },

  decor() {},

  credits(X) {
    const T = X.T, keys = [...new Set(X.used)];
    const parts = keys.map((k) => images.credit(X.proj, k)).filter(Boolean);
    if (!parts.length) return;
    fit(X, "Photos: " + [...new Set(parts)].join("  ·  ").replace(/ · /g, ", "), { x: 0.6, y: 7.12, w: 9.6, h: 0.24 }, { font: T.fonts.cite || T.fonts.body, size: 8, min: 6, color: T.c.muted, quiet: true, valign: "middle" });
  },

  pageNo(X) { return String(X.n).padStart(2, "0"); },
  kicker(X) { return `${X.person.name} · ${X.label}`; },
};

module.exports = base;
