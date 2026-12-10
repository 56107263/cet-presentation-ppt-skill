"use strict";
// H · Bento (便当格): soft grey-green page, rounded tiles of different sizes, one idea per tile,
// rounded photos with a dark caption pill, friendly sans serif.
const base = require("./base");
const images = require("../images");
const { iconPng } = require("../icons");
const { textWidth } = require("../fit");
const { mix } = require("../util");

module.exports = (P) => {
  const c = { bg: "EBEFEA", ink: "17251C", muted: "5F6B64", line: "B9C4BD", accent: P.accent, deep: P.deep, soft: mix(P.accent, "FFFFFF", 0.84), accent2: P.accent2, panel: "FFFFFF", hi: mix(P.accent, "E9F2B0", 0.62), sand: mix(P.accent2, "FFFFFF", 0.74) };
  const F = "Trebuchet MS", R = 0.22;
  const tile = (X, b, fill) => X.T.rect(X, b, fill, { round: Math.min(R, b.h / 2, b.w / 2) });

  const T = {
    ...base,
    name: "bento",
    c,
    fonts: { head: F, body: F, cite: F, stat: F },
    bodySize: 15,

    chrome(X) {
      base.fit(X, X.T.kicker(X).toUpperCase(), { x: 0.6, y: 0.3, w: 8, h: 0.32 }, { font: F, size: 11, bold: true, charSpacing: 1, color: c.accent, valign: "middle", quiet: true });
      tile(X, { x: 12.18, y: 0.2, w: 0.55, h: 0.5 }, c.panel);
      base.fit(X, X.T.pageNo(X), { x: 12.18, y: 0.2, w: 0.55, h: 0.5 }, { font: F, size: 13, bold: true, color: c.deep, align: "center", valign: "middle", quiet: true });
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 36, ...o }); },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h, { pos: ref.pos, shape: "round", r: R, tint: c.soft }), x: b.x, y: b.y, w: b.w, h: b.h });
      if (ref.caption && !o.noCaption && b.h > 1.2) {
        const pw = Math.min(textWidth(ref.caption, 10, F, { bold: true }) + 0.4, b.w - 0.4);
        X.T.rect(X, { x: b.x + 0.2, y: b.y + b.h - 0.56, w: pw, h: 0.36 }, "000000", { round: 0.18, transparency: 45 });
        base.fit(X, ref.caption, { x: b.x + 0.2, y: b.y + b.h - 0.56, w: pw, h: 0.36 }, { font: F, size: 10, min: 7.5, bold: true, color: "FFFFFF", align: "center", valign: "middle", quiet: true });
      }
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      const fill = { plain: c.panel, soft: c.soft, accent: c.hi, dark: c.deep }[tone];
      tile(X, b, fill);
      const dark = tone === "dark";
      return { ...base.inset(b, Math.min(0.26, b.w * 0.08), Math.min(0.24, b.h * 0.14)), ink: dark ? "FFFFFF" : c.ink, muted: dark ? mix(c.deep, "FFFFFF", 0.72) : c.muted, accent: dark ? c.hi : (tone === "accent" ? c.deep : c.accent) };
    },

    stat(X, b, s, o = {}) {
      X.statN = (X.statN || 0) + 1;
      const fill = [c.panel, c.sand, c.hi][(X.statN - 1) % 3];
      tile(X, b, fill);
      base.stat(X, base.inset(b, 0.2, 0.16), s, { ...o, accent: o.accent || (fill === c.panel ? c.accent : c.deep), bigSize: o.bigSize || 52 });
    },

    async icon(X, name, b, o = {}) {
      const d = Math.min(b.w, b.h);
      X.slide.addShape("ellipse", { x: b.x, y: b.y, w: d, h: d, fill: { color: o.fill || c.soft }, line: { type: "none" } });
      X.slide.addImage({ data: await iconPng(name, o.color || c.accent, d * 0.56, 13), x: b.x + d * 0.22, y: b.y + d * 0.22, w: d * 0.56, h: d * 0.56 });
    },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: F, size: o.size || 30, min: 14, bold: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      const tone = kind === "slogan" || kind === "def" ? "dark" : "accent";
      const inner = T.panel(X, b, { tone: kind === "idea" ? "accent" : tone });
      const hh = head ? 0.42 : 0;
      const slogan = kind === "slogan";
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: F, size: slogan ? 28 : 17, min: 11, bold: slogan, color: inner.ink, italic: kind === "idea", align: slogan ? "center" : "left", valign: slogan || !head ? "middle" : "top" });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: F, size: pt, min: pt, bold: true, color: inner.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      const inner = T.panel(X, b, { tone: "plain" });
      base.fit(X, "“", { x: inner.x - 0.05, y: inner.y - 0.15, w: 0.7, h: 0.8 }, { font: "Georgia", size: 54, min: 36, bold: true, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.26 : 0;
      base.fit(X, q.claim, { x: inner.x + 0.6, y: inner.y, w: inner.w - 0.6, h: inner.h - citeH }, { font: F, size: o.size || 17, min: 11, italic: true, color: c.ink });
      X.T.cite(X, q.cite, { x: inner.x + 0.6, y: inner.y + inner.h - citeH, w: inner.w - 0.6, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.accent, width: 2.5 }); },

    async refsPanel(X, b) { return T.panel(X, b, { tone: "plain" }); },
  };
  return T;
};
module.exports.letter = "h";
module.exports.aliases = ["便当", "便当格"];
