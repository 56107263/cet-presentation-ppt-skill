"use strict";
// C · Editorial (杂志): warm white, serif headlines, hairlines, italic captions, no boxes.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { textWidth } = require("../fit");
const { mix, W, H } = require("../util");

module.exports = (P) => {
  const c = { bg: "FBFAF7", ink: "141414", muted: "6B6B6B", line: "1A1A1A", accent: P.accent, deep: P.deep, soft: mix(P.soft, "FFFFFF", 0.4), accent2: P.accent2, panel: "FFFFFF" };
  const T = {
    ...base,
    name: "editorial",
    c,
    fonts: { head: "Georgia", body: "Georgia", cite: "Arial", stat: "Georgia" },
    titleBold: false,
    bodySize: 15,

    async bg(X) { X.slide.addImage({ data: await tx.grainBg(c.bg, 2.5), x: 0, y: 0, w: W, h: H }); },

    chrome(X) {
      base.fit(X, X.T.kicker(X).toUpperCase(), { x: 0.6, y: 0.3, w: 7, h: 0.28 }, { font: "Arial", size: 10, bold: true, charSpacing: 2, color: c.ink, valign: "bottom", quiet: true });
      base.fit(X, `${X.T.pageNo(X)} / ${String(X.total).padStart(2, "0")}`, { x: 10.73, y: 0.3, w: 2, h: 0.28 }, { font: "Georgia", size: 11, italic: true, color: c.muted, align: "right", valign: "bottom", quiet: true });
      X.T.hline(X, 0.6, 0.66, 12.13, c.line, 0.75);
      X.T.hline(X, 0.6, 7.02, 12.13, c.line, 0.5);
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 38, ...o }); },

    label(X, text, box, o = {}) {
      return base.fit(X, text, box, { font: "Georgia", size: Math.max(o.size || 15, 12), min: 12, bold: true, color: o.color || c.ink, align: o.align, valign: o.valign || "top" });
    },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.32 : 0;
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h - capH, { pos: ref.pos, tint: c.soft }), x: b.x, y: b.y, w: b.w, h: b.h - capH });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.06, w: b.w, h: capH - 0.06 }, { font: "Georgia", size: 10.5, min: 8, italic: true, color: c.muted, quiet: true });
    },

    // no boxes: a rule on top; accent/dark tones get a solid field
    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "accent" || tone === "dark") {
        const fill = tone === "accent" ? c.accent : c.ink;
        X.T.rect(X, b, fill);
        return { ...base.inset(b, 0.28, 0.24), ink: "FFFFFF", muted: mix(fill, "FFFFFF", 0.72), accent: "FFFFFF" };
      }
      if (tone === "soft") X.T.rect(X, b, c.soft);
      X.T.hline(X, b.x, b.y, b.w, tone === "soft" ? c.accent : c.line, tone === "soft" ? 2 : 1);
      return { x: b.x + (tone === "soft" ? 0.22 : 0), y: b.y + 0.16, w: b.w - (tone === "soft" ? 0.44 : 0), h: b.h - 0.2, ink: c.ink, muted: c.muted, accent: c.accent };
    },

    stat(X, b, s, o = {}) {
      X.T.hline(X, b.x, b.y, b.w, c.line, 1);
      base.stat(X, { ...b, y: b.y + 0.12, h: b.h - 0.12 }, s, { ...o, bigSize: o.bigSize || 60 });
    },

    async icon(X, name, b, o = {}) { await base.plainIcon(X, name, b, o.color || c.accent); },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: "Georgia", size: o.size || 34, min: 14, italic: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        X.T.hline(X, b.x + b.w / 2 - 0.5, b.y, 1, c.accent, 2);
        base.fit(X, `“${text}”`, { x: b.x, y: b.y + 0.12, w: b.w, h: b.h - 0.12 }, { font: "Georgia", size: 32, min: 14, italic: true, color: c.accent, align: "center", valign: "middle" });
        return;
      }
      if (kind === "motive" || kind === "answer") {
        X.T.vline(X, b.x, b.y, b.h, c.accent, 2.5);
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x + 0.25, y: b.y + hh, w: b.w - 0.25, h: b.h - hh }, { font: "Georgia", size: 19, min: 11, italic: true, color: c.ink, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x + 0.25, y: b.y, w: b.w - 0.25, h: hh }, { font: "Georgia", size: pt, min: pt, bold: true, color: c.accent, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "idea" ? "soft" : "plain" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { x: inner.x, y: inner.y + hh, w: inner.w, h: inner.h - hh }, { font: "Georgia", size: 18, min: 11, italic: kind === "idea", color: c.ink });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Georgia", size: pt, min: pt, bold: true, color: c.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.25, w: 0.9, h: 1.0 }, { font: "Georgia", size: 80, min: 40, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.75, y: b.y, w: b.w - 0.75, h: b.h - citeH }, { font: "Georgia", size: o.size || 19, min: 11, italic: true, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.75, y: b.y + b.h - citeH, w: b.w - 0.75, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.ink, width: 1 }); },

    bigText(X, text, b, o = {}) { return base.bigText(X, text, b, { italic: true, ...o, color: o.color || c.ink }); },

    async refsPanel(X, b) { X.T.hline(X, b.x, b.y, b.w, c.line, 1); return { x: b.x, y: b.y + 0.2, w: b.w, h: b.h - 0.2 }; },
  };
  return T;
};
module.exports.letter = "c";
