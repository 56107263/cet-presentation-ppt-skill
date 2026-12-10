"use strict";
// K · Soft glass (柔光玻璃): blurred pastel background, frosted white cards with a thin white edge,
// big rounded photos with a glass caption chip, rounded sans serif.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { textWidth } = require("../fit");
const { mix, W, H } = require("../util");

module.exports = (P) => {
  const c = { bg: "F3F4FA", ink: "1D2140", muted: "5A5F7A", line: "B7BCD8", accent: P.accent, deep: P.deep, soft: "FFFFFF", accent2: P.accent2, panel: "FFFFFF" };
  const F = "Trebuchet MS";
  const glass = (X, b, o = {}) => X.slide.addShape("roundRect", { x: b.x, y: b.y, w: b.w, h: b.h, rectRadius: Math.min(o.r ?? 0.24, b.h / 2), fill: { color: "FFFFFF", transparency: o.tr ?? 38 }, line: { color: "FFFFFF", width: 1.25 }, shadow: base.shadow({ blur: 16, offset: 5, opacity: 0.1 }) });
  const chip = (X, text, x, y, o = {}) => {
    const pt = o.size || 10.5, w = Math.min(textWidth(text, pt, F, { bold: true }) + 0.45, o.maxW || 6), h = 0.4;
    glass(X, { x, y, w, h }, { r: h / 2, tr: o.tr ?? 22 });
    base.fit(X, text, { x, y, w, h }, { font: F, size: pt, min: 7.5, bold: true, color: c.ink, align: "center", valign: "middle", quiet: true });
    return w;
  };

  const T = {
    ...base,
    name: "glass",
    c,
    fonts: { head: F, body: F, cite: F, stat: F },
    bodySize: 15,

    async bg(X) { X.slide.addImage({ data: await tx.mesh([mix(P.soft, "BDEBD9", 0.4), "C3D4FF", "E2CFF1", "FFE1C4"]), x: 0, y: 0, w: W, h: H }); },

    chrome(X) {
      chip(X, X.T.kicker(X), 0.6, 0.26, { size: 11 });
      chip(X, X.T.pageNo(X), 12.23, 0.26, { size: 11 });
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 36, ...o }); },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h, { pos: ref.pos, shape: "round", r: 0.28, tint: c.soft }), x: b.x, y: b.y, w: b.w, h: b.h });
      if (ref.caption && !o.noCaption && b.h > 1.2) chip(X, ref.caption, b.x + 0.2, b.y + b.h - 0.6, { size: 10, maxW: b.w - 0.4 });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "accent" || tone === "dark") {
        const fill = tone === "accent" ? c.accent : c.deep;
        X.T.rect(X, b, fill, { round: Math.min(0.24, b.h / 2), shadow: { blur: 16, offset: 5, opacity: 0.12 } });
        return { ...base.inset(b, 0.26, Math.min(0.22, b.h * 0.14)), ink: "FFFFFF", muted: mix(fill, "FFFFFF", 0.75), accent: "FFFFFF" };
      }
      glass(X, b, { tr: tone === "soft" ? 18 : 38 });
      return { ...base.inset(b, 0.26, Math.min(0.22, b.h * 0.14)), ink: c.ink, muted: c.muted, accent: c.accent };
    },

    stat(X, b, s, o = {}) { glass(X, b); base.stat(X, base.inset(b, 0.22, 0.16), s, { ...o, bigSize: o.bigSize || 50 }); },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: F, size: o.size || 30, min: 14, bold: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      const slogan = kind === "slogan";
      if (!slogan && !head && b.h < 0.9) { // one line: a glass pill with an arrow
        glass(X, b, { r: b.h / 2, tr: 20 });
        base.fit(X, `→  ${text}`, { x: b.x + 0.25, y: b.y, w: b.w - 0.4, h: b.h }, { font: F, size: 16, min: 10, bold: true, color: c.ink, valign: "middle" });
        return;
      }
      const inner = T.panel(X, b, { tone: slogan ? "accent" : kind === "def" ? "dark" : "plain" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: F, size: slogan ? 28 : 17, min: 11, bold: slogan, italic: kind === "idea", color: inner.ink, align: slogan ? "center" : "left", valign: slogan || !head ? "middle" : "top" });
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

    async refsPanel(X, b) { return T.panel(X, b, { tone: "soft" }); },
  };
  return T;
};
module.exports.letter = "k";
module.exports.aliases = ["柔光", "玻璃", "柔光玻璃"];
