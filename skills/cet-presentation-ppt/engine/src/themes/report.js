"use strict";
// O · Data report (数据年报): ivory paper, navy with gold rules, big serif numbers,
// table-like rows, dot charts for "x of y" figures — like a well-made annual report.
const base = require("./base");
const images = require("../images");
const { mix } = require("../util");

module.exports = () => {
  const navy = "16233F";
  const c = { bg: "F7F5F0", ink: "1B2430", muted: "5E6B7C", line: "D9D4C8", accent: navy, deep: navy, soft: "EFECE4", accent2: "C9A35A", panel: "FFFFFF", gold: "B8913F" };

  // "10 of 26" or "2/3" → a row of dots, the first ones filled
  const dots = (X, s, b) => {
    const m = String(s.big).match(/^\s*(\d+)\s*(?:of|\/|out of)\s*(\d+)\s*$/i);
    if (!m) return 0;
    const k = Number(m[1]), n = Number(m[2]);
    if (!(n >= 2 && n <= 40 && k <= n)) return 0;
    const g = 0.06, d = Math.min(0.22, (b.w - g * (n - 1)) / n);
    for (let i = 0; i < n; i++) X.slide.addShape("ellipse", { x: b.x + i * (d + g), y: b.y, w: d, h: d, fill: i < k ? { color: navy } : { type: "none" }, line: { color: navy, width: 1 } });
    return d + 0.12;
  };

  const T = {
    ...base,
    name: "report",
    c,
    fonts: { head: "Georgia", body: "Arial", cite: "Arial", stat: "Georgia" },
    titleBold: false,
    bodySize: 15,

    chrome(X) {
      base.fit(X, X.T.kicker(X).toUpperCase(), { x: 0.6, y: 0.3, w: 8, h: 0.3 }, { font: "Arial", size: 10, bold: true, charSpacing: 3, color: c.gold, valign: "middle", quiet: true });
      base.fit(X, `p. ${X.T.pageNo(X)} / ${String(X.total).padStart(2, "0")}`, { x: 10.73, y: 0.3, w: 2, h: 0.3 }, { font: "Arial", size: 9.5, color: c.muted, align: "right", valign: "middle", quiet: true });
      X.T.hline(X, 0.6, 0.72, 12.13, navy, 1.5);
      X.T.hline(X, 0.6, 7.06, 12.13, c.gold, 0.75);
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 38, ...o, color: o.color || navy }); },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.28 : 0;
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h - capH, { pos: ref.pos, mod: { saturation: 0.94 }, tint: c.soft }), x: b.x, y: b.y, w: b.w, h: b.h - capH });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.06, w: b.w, h: capH - 0.06 }, { font: "Arial", size: 9, min: 7.5, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "accent" || tone === "dark") {
        X.T.rect(X, b, navy);
        return { ...base.inset(b, 0.26, Math.min(0.22, b.h * 0.14)), ink: "FFFFFF", muted: mix(navy, "FFFFFF", 0.7), accent: c.accent2 };
      }
      if (tone === "soft") { X.T.rect(X, b, c.soft); X.T.hline(X, b.x, b.y, b.w, c.gold, 1.5); return { ...base.inset(b, 0.24, Math.min(0.2, b.h * 0.14)), ink: c.ink, muted: c.muted, accent: navy }; }
      X.T.hline(X, b.x, b.y, b.w, navy, 1.75);
      return { x: b.x, y: b.y + 0.18, w: b.w, h: b.h - 0.22, ink: c.ink, muted: c.muted, accent: navy };
    },

    stat(X, b, s, o = {}) {
      X.T.hline(X, b.x, b.y, 0.5, c.gold, 2.25);
      const dh = b.h > 1.9 ? dots(X, s, { x: b.x, y: b.y + b.h - (s.cite ? 0.5 : 0.24), w: b.w, h: 0.22 }) : 0;
      base.stat(X, { ...b, y: b.y + 0.14, h: b.h - 0.14 - dh }, s, { ...o, bigSize: o.bigSize || 54 });
    },

    async icon(X, name, b, o = {}) { await base.icon(X, name, b, { fill: o.fill || navy }); },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: "Georgia", size: o.size || 28, min: 14, color: o.color || c.gold, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        const inner = T.panel(X, b, { tone: "accent" });
        base.fit(X, text, inner, { font: "Georgia", size: 30, min: 14, italic: true, color: c.accent2, align: "center", valign: "middle" });
        return;
      }
      if (kind === "motive" || kind === "answer") {
        X.T.vline(X, b.x, b.y, b.h, c.gold, 2.5);
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x + 0.25, y: b.y + hh, w: b.w - 0.25, h: b.h - hh }, { font: "Georgia", size: 19, min: 11, italic: true, color: navy, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x + 0.25, y: b.y, w: b.w - 0.25, h: hh }, { font: "Georgia", size: pt, min: pt, bold: true, color: c.gold, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "idea" || kind === "def" ? "soft" : "plain" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: "Arial", size: 17, min: 11, italic: kind === "idea", color: c.ink });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Georgia", size: pt, min: pt, bold: true, color: navy, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.25, w: 0.9, h: 1.0 }, { font: "Georgia", size: 72, min: 40, color: c.gold, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.75, y: b.y, w: b.w - 0.75, h: b.h - citeH }, { font: "Georgia", size: o.size || 18, min: 11, italic: true, color: o.ink || navy });
      X.T.cite(X, q.cite, { x: b.x + 0.75, y: b.y + b.h - citeH, w: b.w - 0.75, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.gold, width: 2 }); },

    bigText(X, text, b, o = {}) { return base.bigText(X, text, b, { ...o, color: o.color || navy }); },

    async refsPanel(X, b) { X.T.hline(X, b.x, b.y, b.w, navy, 1.75); return { x: b.x, y: b.y + 0.22, w: b.w, h: b.h - 0.22 }; },
  };
  return T;
};
module.exports.letter = "o";
module.exports.aliases = ["年报", "数据年报", "数据"];
