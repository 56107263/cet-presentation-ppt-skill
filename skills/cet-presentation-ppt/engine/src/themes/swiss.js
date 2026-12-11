"use strict";
// D · Swiss grid (瑞士网格): white, heavy sans, one colour field, colour photos, huge numbers.
const base = require("./base");
const images = require("../images");
const { iconPng } = require("../icons");
const { mix } = require("../util");

module.exports = (P) => {
  const c = { bg: "FFFFFF", ink: "111111", muted: "5A5A5A", line: "111111", accent: P.accent, deep: P.deep, soft: "F1F1EF", accent2: P.accent2, panel: "F1F1EF" };
  const T = {
    ...base,
    name: "swiss",
    c,
    fonts: { head: "Arial Black", body: "Arial", cite: "Arial", stat: "Arial Black", label: "Arial" },
    titleBold: false,
    bodySize: 14,

    bg(X) { X.slide.background = { color: c.bg }; },

    chrome(X) {
      X.T.rect(X, { x: 0, y: 0, w: 0.22, h: 7.5 }, c.accent);
      X.T.rect(X, { x: 0.6, y: 0.36, w: 0.16, h: 0.16 }, c.ink);
      base.fit(X, X.T.kicker(X).toUpperCase().replace(" · ", " / "), { x: 0.86, y: 0.3, w: 7, h: 0.28 }, { font: "Arial", size: 10, bold: true, charSpacing: 1.5, color: c.ink, valign: "middle", quiet: true });
      base.fit(X, X.T.pageNo(X), { x: 11.53, y: 0.22, w: 1.2, h: 0.48 }, { font: "Arial Black", size: 24, color: c.accent, align: "right", valign: "middle", quiet: true });
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 34, ...o }); },

    label(X, text, box, o = {}) {
      return base.fit(X, text, box, { font: "Arial", size: Math.max(o.size || 14, 12), min: 12, bold: true, color: o.color || c.ink, align: o.align, valign: o.valign || "top" });
    },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.3 : 0;
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h - capH, { pos: ref.pos, tint: "D8D8D8" }), x: b.x, y: b.y, w: b.w, h: b.h - capH });
      if (capH) base.fit(X, ref.caption.toUpperCase(), { x: b.x, y: b.y + b.h - capH + 0.07, w: b.w, h: capH - 0.07 }, { font: "Arial", size: 8.5, min: 7, bold: true, charSpacing: 1, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "plain") {
        X.T.rect(X, { x: b.x, y: b.y, w: b.w, h: 0.07 }, c.ink);
        return { x: b.x, y: b.y + 0.22, w: b.w, h: b.h - 0.22, ink: c.ink, muted: c.muted, accent: c.accent };
      }
      const fill = { soft: c.soft, accent: c.accent, dark: c.ink }[tone];
      X.T.rect(X, b, fill);
      const dark = tone !== "soft";
      return { ...base.inset(b, 0.26, 0.24), ink: dark ? "FFFFFF" : c.ink, muted: dark ? mix(fill, "FFFFFF", 0.7) : c.muted, accent: dark ? "FFFFFF" : c.accent };
    },

    stat(X, b, s, o = {}) {
      X.T.rect(X, { x: b.x, y: b.y, w: b.w, h: 0.07 }, c.ink);
      base.stat(X, { ...b, y: b.y + 0.15, h: b.h - 0.15 }, s, { ...o, bigSize: o.bigSize || 66 });
    },

    async icon(X, name, b, o = {}) {
      const d = Math.min(b.w, b.h);
      X.T.rect(X, { x: b.x, y: b.y, w: d, h: d }, o.fill || c.ink);
      X.slide.addImage({ data: await iconPng(name, "FFFFFF", d * 0.62, 14), x: b.x + d * 0.19, y: b.y + d * 0.19, w: d * 0.62, h: d * 0.62 });
    },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: "Arial Black", size: o.size || 40, min: 14, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      const tone = kind === "slogan" ? "accent" : kind === "idea" ? "dark" : "soft";
      if (kind === "motive" || kind === "answer") {
        X.T.rect(X, { x: b.x, y: b.y + 0.06, w: 0.16, h: 0.16 }, c.accent);
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x + (head ? 0 : 0.3), y: b.y + hh, w: b.w - (head ? 0 : 0.3), h: b.h - hh }, { font: "Arial", size: 18, min: 11, color: c.ink });
        if (head) base.fit(X, head, { x: b.x + 0.3, y: b.y, w: b.w - 0.3, h: hh }, { font: "Arial", size: pt, min: pt, bold: true, color: c.ink, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { x: inner.x, y: inner.y + hh, w: inner.w, h: inner.h - hh }, { font: kind === "slogan" ? "Arial Black" : "Arial", size: kind === "slogan" ? 30 : 17, min: 11, color: inner.ink, valign: kind === "slogan" ? "middle" : "top", align: "left" });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Arial", size: pt, min: pt, bold: true, color: inner.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.2, w: 0.9, h: 1.0 }, { font: "Arial Black", size: 72, min: 40, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.8, y: b.y, w: b.w - 0.8, h: b.h - citeH }, { font: "Arial", size: o.size || 18, min: 11, bold: true, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.8, y: b.y + b.h - citeH, w: b.w - 0.8, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.ink, width: 4 }); },

    async refsPanel(X, b) { X.T.rect(X, { x: b.x, y: b.y, w: b.w, h: 0.07 }, c.ink); return { x: b.x, y: b.y + 0.25, w: b.w, h: b.h - 0.25 }; },
  };
  return T;
};
module.exports.letter = "d";
