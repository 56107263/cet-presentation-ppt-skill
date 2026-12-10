"use strict";
// E · Blueprint (蓝图): navy grid paper, white line work, cyan labels in a typewriter face,
// a drawing frame with a title strip, photos marked with corner ticks.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { iconPng } = require("../icons");
const { W, H } = require("../util");

module.exports = (P) => {
  const c = { bg: "0E2C4E", ink: "FFFFFF", muted: "A9BDD4", line: "EAF2FF", accent: "7FD3FF", deep: "081B33", soft: "16385F", accent2: P.accent2, panel: "123A63" };
  const mono = "Courier New";
  const dashLine = (X, x, y, w, h, color, width = 1) => X.slide.addShape("line", { x, y, w, h, line: { color, width, dashType: "dash" } });
  const ticks = (X, b, col = c.line) => {
    const L = 0.26, o = 0.07;
    for (const [px, py, dx, dy] of [[b.x, b.y, 1, 1], [b.x + b.w, b.y, -1, 1], [b.x, b.y + b.h, 1, -1], [b.x + b.w, b.y + b.h, -1, -1]]) {
      X.slide.addShape("line", { x: dx > 0 ? px - o : px - L + o, y: py - dy * o, w: L, h: 0, line: { color: col, width: 1.5 } });
      X.slide.addShape("line", { x: px - dx * o, y: dy > 0 ? py - o : py - L + o, w: 0, h: L, line: { color: col, width: 1.5 } });
    }
  };

  const T = {
    ...base,
    name: "blueprint",
    c,
    fonts: { head: "Arial", body: "Arial", cite: mono, stat: "Arial" },
    bodySize: 15,

    async bg(X) { X.slide.addImage({ data: await tx.blueprint(c.bg), x: 0, y: 0, w: W, h: H }); },

    chrome(X) {
      X.T.rect(X, { x: 0.2, y: 0.16, w: W - 0.4, h: H - 0.25 }, null, { line: c.line, lineW: 1.25 });
      base.fit(X, `FIG. ${X.T.pageNo(X)} — ${X.label.toUpperCase()}`, { x: 0.6, y: 0.36, w: 6.5, h: 0.3 }, { font: mono, size: 11, bold: true, color: c.accent, valign: "middle", quiet: true });
      base.fit(X, `SHEET ${X.T.pageNo(X)} / ${String(X.total).padStart(2, "0")}   ·   DRAWN BY: ${X.person.name.toUpperCase()}`, { x: 6.6, y: 0.36, w: 6.13, h: 0.3 }, { font: mono, size: 9.5, color: c.muted, align: "right", valign: "middle", quiet: true });
      dashLine(X, 0.6, 0.76, 12.13, 0, c.line, 0.75);
      X.T.hline(X, 0.6, 7.06, 12.13, c.line, 0.75);
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 36, ...o, color: o.color || "FFFFFF" }); },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.3 : 0;
      const ib = { x: b.x, y: b.y, w: b.w, h: b.h - capH };
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, ib.w, ib.h, { pos: ref.pos, mod: { saturation: 0.9 }, tint: c.soft }), ...ib });
      ticks(X, ib);
      if (capH) base.fit(X, `VIEW — ${ref.caption.toUpperCase()}`, { x: b.x, y: b.y + b.h - capH + 0.07, w: b.w, h: capH - 0.07 }, { font: mono, size: 9, min: 7, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "accent") { X.T.rect(X, b, c.accent); return { ...base.inset(b, 0.22, 0.2), ink: c.deep, muted: "1D4A70", accent: c.deep }; }
      if (tone === "dark") { X.T.rect(X, b, c.deep, { line: c.accent, lineW: 1 }); return { ...base.inset(b, 0.22, 0.2), ink: "FFFFFF", muted: c.muted, accent: c.accent }; }
      if (tone === "soft") X.T.rect(X, b, c.soft);
      else X.T.rect(X, b, c.bg, { line: c.line, lineW: 1, dash: "dash", transparency: 15 });
      return { ...base.inset(b, 0.22, 0.2), ink: c.ink, muted: c.muted, accent: c.accent };
    },

    stat(X, b, s, o = {}) {
      X.T.hline(X, b.x, b.y, 0.6, c.accent, 2);
      base.stat(X, { ...b, y: b.y + 0.12, h: b.h - 0.12 }, s, { ...o, bigSize: o.bigSize || 52 });
    },

    async icon(X, name, b, o = {}) {
      const d = Math.min(b.w, b.h);
      X.slide.addShape("ellipse", { x: b.x, y: b.y, w: d, h: d, fill: { color: c.bg }, line: { color: o.color || c.line, width: 1.5 } });
      X.slide.addImage({ data: await iconPng(name, o.color || c.line, d * 0.56, 12), x: b.x + d * 0.22, y: b.y + d * 0.22, w: d * 0.56, h: d * 0.56 });
    },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: mono, size: o.size || 30, min: 14, bold: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        X.T.rect(X, b, c.deep, { line: c.accent, lineW: 1.5, dash: "dash" });
        base.fit(X, text, base.inset(b, 0.35, 0.15), { font: "Arial", size: 30, min: 14, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
        return;
      }
      if (kind === "motive" || kind === "answer") {
        X.T.vline(X, b.x, b.y, b.h, c.accent, 2.5);
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x + 0.25, y: b.y + hh, w: b.w - 0.25, h: b.h - hh }, { font: "Arial", size: 18, min: 11, bold: !head, color: c.ink, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head.toUpperCase(), { x: b.x + 0.25, y: b.y, w: b.w - 0.25, h: hh }, { font: mono, size: pt, min: pt, bold: true, color: c.accent, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "idea" ? "soft" : "plain" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: "Arial", size: 17, min: 11, color: inner.ink });
      if (head) base.fit(X, head.toUpperCase(), { ...inner, h: hh }, { font: mono, size: pt, min: pt, bold: true, color: inner.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.2, w: 0.9, h: 1.0 }, { font: "Arial", size: 72, min: 40, bold: true, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.75, y: b.y, w: b.w - 0.75, h: b.h - citeH }, { font: "Arial", size: o.size || 18, min: 11, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.75, y: b.y + b.h - citeH, w: b.w - 0.75, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.line, width: 1.5 }); },

    bigText(X, text, b, o = {}) { return base.bigText(X, text, b, { ...o, color: o.color || "FFFFFF" }); },

    async refsPanel(X, b) { dashLine(X, b.x, b.y, b.w, 0, c.line, 1); return { x: b.x, y: b.y + 0.22, w: b.w, h: b.h - 0.22 }; },
  };
  return T;
};
module.exports.letter = "e";
module.exports.aliases = ["蓝图"];
