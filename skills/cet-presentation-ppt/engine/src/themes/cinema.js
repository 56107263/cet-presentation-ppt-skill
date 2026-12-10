"use strict";
// J · Cinema (电影感): near-black screen with letterbox bars, light serif titles, warm amber accents,
// colour-graded photos, slogans set like subtitles.
const base = require("./base");
const images = require("../images");
const { mix, W, H } = require("../util");

module.exports = (P) => {
  const c = { bg: "141414", ink: "F2EEE6", muted: "A8A296", line: "6A655C", accent: mix(P.accent2, "FFFFFF", 0.12), deep: "0A0A0A", soft: "232323", accent2: P.accent, panel: "1E1E1E", sub: "FFE7A3" };

  const T = {
    ...base,
    name: "cinema",
    c,
    fonts: { head: "Georgia", body: "Arial", cite: "Arial", stat: "Georgia" },
    titleBold: false,
    bodySize: 15,

    chrome(X) {
      X.T.rect(X, { x: 0, y: 0, w: W, h: 0.62 }, "000000");
      X.T.rect(X, { x: 0, y: 7.06, w: W, h: H - 7.06 }, "000000");
      base.fit(X, X.T.kicker(X).toUpperCase(), { x: 0.6, y: 0.17, w: 8, h: 0.28 }, { font: "Arial", size: 10, bold: true, charSpacing: 4, color: c.muted, valign: "middle", quiet: true });
      base.fit(X, X.T.pageNo(X), { x: 11.73, y: 0.17, w: 1, h: 0.28 }, { font: "Arial", size: 10, charSpacing: 4, color: c.muted, align: "right", valign: "middle", quiet: true });
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 40, ...o, color: o.color || "FFFFFF" }); },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.3 : 0;
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h - capH, { pos: ref.pos, mod: { saturation: 0.88, brightness: 0.95 }, tint: c.soft }), x: b.x, y: b.y, w: b.w, h: b.h - capH });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.07, w: b.w, h: capH - 0.07 }, { font: "Arial", size: 9.5, min: 7.5, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "accent") { X.T.rect(X, b, c.accent); return { ...base.inset(b, 0.26, 0.22), ink: "141414", muted: "4A3A1A", accent: "141414" }; }
      if (tone === "dark") X.T.rect(X, b, c.deep, { line: c.accent, lineW: 0.75 });
      else X.T.rect(X, b, tone === "soft" ? c.soft : c.panel);
      return { ...base.inset(b, 0.26, Math.min(0.22, b.h * 0.14)), ink: c.ink, muted: c.muted, accent: c.accent };
    },

    stat(X, b, s, o = {}) {
      X.T.hline(X, b.x, b.y, 0.55, c.accent, 2);
      base.stat(X, { ...b, y: b.y + 0.12, h: b.h - 0.12 }, s, { ...o, accent: o.accent || "FFFFFF", bigSize: o.bigSize || 54 });
    },

    async icon(X, name, b, o = {}) { await base.plainIcon(X, name, b, o.color || c.accent); },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: "Georgia", size: o.size || 32, min: 14, italic: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") { // a subtitle
        base.fit(X, text, b, { font: "Arial", size: 28, min: 14, color: c.sub, align: "center", valign: "middle" });
        return;
      }
      if (kind === "motive" || kind === "answer") {
        X.T.vline(X, b.x, b.y, b.h, c.accent, 2);
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x + 0.25, y: b.y + hh, w: b.w - 0.25, h: b.h - hh }, { font: "Georgia", size: 19, min: 11, italic: true, color: c.ink, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x + 0.25, y: b.y, w: b.w - 0.25, h: hh }, { font: "Georgia", size: pt, min: pt, italic: true, color: c.accent, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "idea" ? "soft" : "plain" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: "Arial", size: 17, min: 11, color: c.ink });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Georgia", size: pt, min: pt, italic: true, color: c.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.25, w: 0.9, h: 1.0 }, { font: "Georgia", size: 72, min: 40, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.75, y: b.y, w: b.w - 0.75, h: b.h - citeH }, { font: "Georgia", size: o.size || 19, min: 11, italic: true, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.75, y: b.y + b.h - citeH, w: b.w - 0.75, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.accent, width: 1.5 }); },

    bigText(X, text, b, o = {}) { return base.bigText(X, text, b, { italic: true, ...o, color: o.color || c.accent }); },

    async refsPanel(X, b) { X.T.hline(X, b.x, b.y, b.w, c.line, 0.75); return { x: b.x, y: b.y + 0.2, w: b.w, h: b.h - 0.2 }; },
  };
  return T;
};
module.exports.letter = "j";
module.exports.aliases = ["电影", "电影感"];
