"use strict";
// F · Broadsheet (报纸): newsprint, masthead with double rules, serif headlines, black-and-white
// photos with italic captions, column rules, boxed data sidebars.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { mix, W, H } = require("../util");

const titleCase = (s) => String(s || "").replace(/\b([a-z])/g, (m) => m.toUpperCase());

module.exports = (P) => {
  const c = { bg: "F4F1EA", ink: "1A1A1A", muted: "55524C", line: "8C877C", accent: mix(P.accent, P.deep, 0.35), deep: P.deep, soft: "FAF8F2", accent2: P.accent2, panel: "FAF8F2" };
  const caps = (X, text, b, o = {}) => base.fit(X, String(text).toUpperCase(), b, { font: "Arial", size: o.size || 10, min: 7, bold: true, charSpacing: 1.5, color: o.color || c.ink, align: o.align, valign: o.valign || "top", quiet: true });
  const doubleRule = (X, x, y, w) => { X.T.hline(X, x, y, w, c.ink, 2.25); X.T.hline(X, x, y + 0.06, w, c.ink, 0.6); };

  const T = {
    ...base,
    name: "broadsheet",
    c,
    fonts: { head: "Georgia", body: "Georgia", cite: "Arial", stat: "Georgia" },
    bodySize: 15,
    photoMode: "gray",

    async bg(X) { X.slide.addImage({ data: await tx.grainBg(c.bg, 3.5), x: 0, y: 0, w: W, h: H }); },

    chrome(X) {
      const name = X.group.masthead || titleCase(X.group.topic || "The Daily Brief");
      base.fit(X, name, { x: 0.6, y: 0.28, w: 6.6, h: 0.48 }, { font: "Georgia", size: 22, min: 12, bold: true, color: c.ink, valign: "bottom", quiet: true, maxLines: 1 });
      caps(X, `${X.person.name}  ·  ${X.label}  ·  Page ${X.n}`, { x: 7.2, y: 0.46, w: 5.53, h: 0.26 }, { align: "right", color: c.muted, size: 9 });
      doubleRule(X, 0.6, 0.8, 12.13);
      X.T.hline(X, 0.6, 7.04, 12.13, c.line, 0.6);
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 36, ...o }); },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.3 : 0;
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h - capH, { pos: ref.pos, mode: "gray", contrast: 1.18, tint: "D6D2C8" }), x: b.x, y: b.y, w: b.w, h: b.h - capH });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.05, w: b.w, h: capH - 0.05 }, { font: "Georgia", size: 10, min: 8, italic: true, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "plain") {
        doubleRule(X, b.x, b.y, b.w);
        return { x: b.x, y: b.y + 0.2, w: b.w, h: b.h - 0.2, ink: c.ink, muted: c.muted, accent: c.accent };
      }
      const fill = { soft: c.soft, accent: c.accent, dark: c.ink }[tone];
      X.T.rect(X, b, fill, { line: c.ink, lineW: 1.5 });
      const dark = tone !== "soft";
      return { ...base.inset(b, 0.22, 0.2), ink: dark ? "FFFFFF" : c.ink, muted: dark ? mix(fill, "FFFFFF", 0.7) : c.muted, accent: dark ? "FFFFFF" : c.accent };
    },

    stat(X, b, s, o = {}) {
      X.T.hline(X, b.x, b.y, b.w, c.ink, 1.5);
      base.stat(X, { ...b, y: b.y + 0.12, h: b.h - 0.12 }, s, { ...o, bigSize: o.bigSize || 52 });
    },

    async icon(X, name, b, o = {}) { await base.plainIcon(X, name, b, o.color || c.ink); },

    numeral(X, n, b, o = {}) {
      base.fit(X, `${n}.`, b, { font: "Georgia", size: o.size || 34, min: 14, bold: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    // heads are drawn after the text so they can match its size (labels never smaller than content)
    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        doubleRule(X, b.x, b.y, b.w);
        X.T.hline(X, b.x, b.y + b.h - 0.02, b.w, c.ink, 0.6);
        base.fit(X, text, { x: b.x + 0.2, y: b.y + 0.14, w: b.w - 0.4, h: b.h - 0.2 }, { font: "Georgia", size: 34, min: 14, bold: true, italic: true, color: c.ink, align: "center", valign: "middle" });
        return;
      }
      if (kind === "motive" || kind === "answer") {
        X.T.vline(X, b.x, b.y, b.h, c.accent, 2.5);
        const hh = head ? 0.4 : 0;
        const pt = base.fit(X, text, { x: b.x + 0.25, y: b.y + hh, w: b.w - 0.25, h: b.h - hh }, { font: "Georgia", size: 18, min: 11, italic: true, color: c.ink, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x + 0.25, y: b.y, w: b.w - 0.25, h: hh }, { font: "Georgia", size: pt, min: pt, bold: true, color: c.accent, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: "soft" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { x: inner.x, y: inner.y + hh, w: inner.w, h: inner.h - hh }, { font: "Georgia", size: 17, min: 11, italic: kind === "idea", color: c.ink });
      if (head) { base.fit(X, head, { ...inner, h: hh - 0.06 }, { font: "Georgia", size: pt, min: pt, bold: true, color: c.accent, quiet: true }); X.T.hline(X, inner.x, inner.y + hh - 0.04, inner.w, c.line, 0.6); }
    },

    async quote(X, b, q, o = {}) {
      X.T.hline(X, b.x, b.y, b.w, c.line, 0.6);
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.05, w: 0.8, h: 0.9 }, { font: "Georgia", size: 64, min: 40, bold: true, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.7, y: b.y + 0.12, w: b.w - 0.7, h: b.h - citeH - 0.2 }, { font: "Georgia", size: o.size || 18, min: 11, italic: true, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.7, y: b.y + b.h - citeH - 0.06, w: b.w - 0.7, h: citeH });
      X.T.hline(X, b.x, b.y + b.h, b.w, c.line, 0.6);
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.ink, width: 1.25 }); },

    bigText(X, text, b, o = {}) { return base.bigText(X, text, b, { ...o, color: o.color || c.ink }); },

    async refsPanel(X, b) { doubleRule(X, b.x, b.y, b.w); return { x: b.x, y: b.y + 0.25, w: b.w, h: b.h - 0.25 }; },
  };
  return T;
};
