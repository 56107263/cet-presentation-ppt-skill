"use strict";
// B · Lab cards (实验台卡片): hexagon grid, rounded white cards, pills, petri-dish numbers.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { iconPng } = require("../icons");
const { textWidth } = require("../fit");
const { mix, W, H } = require("../util");

module.exports = (P) => {
  const c = { bg: mix(P.soft, "FFFFFF", 0.55), ink: "1F2A24", muted: "5F6B66", line: "D5DED8", accent: P.accent, deep: P.deep, soft: P.soft, accent2: P.accent2, panel: "FFFFFF" };
  const R = 0.14; // corner radius (in)

  const T = {
    ...base,
    name: "lab",
    c,
    fonts: { head: "Cambria", body: "Calibri", cite: "Consolas", stat: "Cambria" },
    bodySize: 15,
    photoShape: "round",

    async bg(X) { X.slide.addImage({ data: await tx.hexGrid(c.bg, mix(c.bg, P.accent, 0.12)), x: 0, y: 0, w: W, h: H }); },

    pill(X, text, x, y, o = {}) {
      const pt = o.size || 11, w = textWidth(text, pt, "Consolas") + 0.42, h = pt / 72 * 2.1;
      X.T.rect(X, { x, y, w, h }, o.fill || c.accent, { round: h / 2, line: o.line });
      X.slide.addText(text, { x, y, w, h, margin: 0, fontFace: "Consolas", fontSize: pt, bold: true, color: o.color || "FFFFFF", align: "center", valign: "middle" });
      return w;
    },

    chrome(X) {
      T.pill(X, X.T.kicker(X).toUpperCase(), 0.6, 0.34, { size: 11 });
      base.NAV.forEach((s, i) => {
        const cur = s === X.type, x = 9.3 + i * 0.62;
        X.T.rect(X, { x, y: 0.42, w: 0.54, h: 0.16 }, cur ? c.accent : mix(c.accent, "FFFFFF", 0.7), { round: 0.08 });
      });
      base.fit(X, X.T.pageNo(X), { x: 12.4, y: 0.33, w: 0.33, h: 0.34 }, { font: "Consolas", size: 12, bold: true, color: c.deep, align: "right", valign: "middle", quiet: true });
    },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const img = await images.photo(X.proj, ref.key, b.w, b.h, { pos: ref.pos, shape: "round", r: R, tint: c.soft });
      X.slide.addImage({ data: img, x: b.x, y: b.y, w: b.w, h: b.h, shadow: base.shadow({ opacity: 0.18 }) });
      if (ref.caption && !o.noCaption) {
        const pt = 10, w = Math.min(b.w - 0.3, textWidth(ref.caption, pt, "Calibri") + 0.36), h = 0.3;
        X.T.rect(X, { x: b.x + 0.15, y: b.y + b.h - h - 0.15, w, h }, "FFFFFF", { round: h / 2, transparency: 6 });
        base.fit(X, ref.caption, { x: b.x + 0.15 + 0.18, y: b.y + b.h - h - 0.15, w: w - 0.3, h }, { font: "Calibri", size: pt, min: 8, color: c.ink, valign: "middle", quiet: true });
      }
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      const fill = { plain: "FFFFFF", soft: mix(c.soft, "FFFFFF", 0.25), accent: c.accent, dark: c.deep }[tone];
      X.T.rect(X, b, fill, { round: R, shadow: tone === "plain" ? { opacity: 0.13, blur: 8, offset: 2 } : undefined });
      if (tone === "plain") X.T.rect(X, { x: b.x, y: b.y + 0.25, w: 0.07, h: Math.max(0.3, b.h - 0.5) }, c.accent, {});
      const dark = tone === "accent" || tone === "dark";
      return { ...base.inset(b, 0.26, 0.22), ink: dark ? "FFFFFF" : c.ink, muted: dark ? mix(fill, "FFFFFF", 0.75) : c.muted, accent: dark ? "FFFFFF" : c.accent };
    },

    // petri dish: ringed circle with the number, text under it
    async stat(X, b, s, o = {}) {
      const inner = T.panel(X, b, { tone: "plain" });
      if (inner.w > inner.h * 1.6) return T.statWide(X, inner, s);
      const d = Math.min(inner.w * 0.5, inner.h * 0.45, 1.6);
      const cx = inner.x + (o.align === "left" ? d / 2 : inner.w / 2);
      X.slide.addShape("ellipse", { x: cx - d / 2, y: inner.y, w: d, h: d, fill: { color: mix(c.soft, "FFFFFF", 0.3) }, line: { color: c.accent, width: 2.25 } });
      X.slide.addShape("ellipse", { x: cx - d / 2 + 0.07, y: inner.y + 0.07, w: d - 0.14, h: d - 0.14, fill: { type: "none" }, line: { color: mix(c.accent, "FFFFFF", 0.55), width: 0.75, dashType: "dash" } });
      base.fit(X, s.big, { x: cx - d / 2 + 0.12, y: inner.y + 0.12, w: d - 0.24, h: d - 0.24 }, { font: "Cambria", size: 40, min: 12, bold: true, color: c.deep, align: "center", valign: "middle", maxLines: s.big.length > 6 ? 2 : 1 });
      const rest = { x: inner.x, y: inner.y + d + 0.12, w: inner.w, h: inner.h - d - 0.12 };
      const citeH = s.cite ? 0.22 : 0, labH = s.note ? (rest.h - citeH) * 0.56 : rest.h - citeH;
      const pt = X.T.label(X, s.label, { ...rest, h: labH }, { color: c.ink, align: o.align === "left" ? "left" : "center" });
      if (s.note) X.T.body(X, s.note, { x: rest.x, y: rest.y + labH, w: rest.w, h: rest.h - labH - citeH }, { color: c.muted, size: Math.min(pt, 13), min: 10, align: o.align === "left" ? "left" : "center" });
      X.T.cite(X, s.cite, { x: rest.x, y: rest.y + rest.h - citeH, w: rest.w, h: citeH }, { align: o.align === "left" ? "left" : "center" });
    },

    statWide(X, inner, s) {
      const d = Math.min(inner.h, 1.5, inner.w * 0.32), cy = inner.y + inner.h / 2;
      X.slide.addShape("ellipse", { x: inner.x, y: cy - d / 2, w: d, h: d, fill: { color: mix(c.soft, "FFFFFF", 0.3) }, line: { color: c.accent, width: 2.25 } });
      base.fit(X, s.big, { x: inner.x + 0.1, y: cy - d / 2 + 0.1, w: d - 0.2, h: d - 0.2 }, { font: "Cambria", size: 34, min: 12, bold: true, color: c.deep, align: "center", valign: "middle", maxLines: 2 });
      const tb = { x: inner.x + d + 0.25, y: inner.y, w: inner.w - d - 0.25, h: inner.h };
      const citeH = s.cite ? 0.24 : 0, labH = s.note ? (tb.h - citeH) * 0.55 : tb.h - citeH;
      const pt = X.T.label(X, s.label, { ...tb, h: labH }, { color: c.ink, min: 11, valign: s.note ? "bottom" : "middle" });
      if (s.note) X.T.body(X, s.note, { x: tb.x, y: tb.y + labH, w: tb.w, h: tb.h - labH - citeH }, { color: c.muted, size: Math.min(pt, 12), min: 9.5 });
      X.T.cite(X, s.cite, { x: tb.x, y: tb.y + tb.h - citeH, w: tb.w, h: citeH });
    },

    numeral(X, n, b, o = {}) {
      const d = Math.min(b.w, b.h, 0.62);
      X.T.rect(X, { x: b.x, y: b.y, w: d, h: d }, o.fill || c.deep, { round: 0.1 });
      base.fit(X, String(n).padStart(2, "0"), { x: b.x, y: b.y, w: d, h: d }, { font: "Consolas", size: 18, min: 10, bold: true, color: "FFFFFF", align: "center", valign: "middle", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        X.T.rect(X, b, c.accent, { round: Math.min(b.h / 2, 0.45), shadow: { opacity: 0.18 } });
        base.fit(X, text, base.inset(b, 0.4, 0.12), { font: "Cambria", size: 28, min: 14, bold: true, italic: true, color: "FFFFFF", align: "center", valign: "middle" });
        return;
      }
      const ic = { idea: "bulb", motive: "person", answer: "check", def: "book" }[kind] || "star";
      if (b.h < 0.9 && !head) { // one line: icon + text, no card
        const d = Math.min(0.42, b.h);
        await X.T.icon(X, ic, { x: b.x, y: b.y + (b.h - d) / 2, w: d, h: d });
        base.fit(X, text, { x: b.x + d + 0.16, y: b.y, w: b.w - d - 0.16, h: b.h }, { font: "Calibri", size: 17, min: 11, bold: true, color: c.deep, valign: "middle" });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "idea" ? "soft" : "plain" });
      const d = 0.46;
      await X.T.icon(X, ic, { x: inner.x, y: inner.y, w: d, h: d }, { fill: kind === "idea" ? c.accent2 : c.accent });
      const hx = inner.x + d + 0.14;
      const top = head ? inner.y + d + 0.08 : inner.y;
      const tb = head ? { x: inner.x, y: top, w: inner.w, h: inner.y + inner.h - top } : { x: hx, y: inner.y, w: inner.w - d - 0.14, h: inner.h };
      const pt = base.fit(X, text, tb, { font: "Calibri", size: 17, min: 11, color: c.ink, italic: kind === "idea", valign: head ? "top" : "middle" });
      if (head) base.fit(X, head, { x: hx, y: inner.y, w: inner.w - d - 0.14, h: d }, { font: "Cambria", size: pt, min: pt, bold: true, color: c.deep, valign: "middle", quiet: true });
    },

    async quote(X, b, q, o = {}) {
      await X.T.icon(X, "quote", { x: b.x, y: b.y, w: 0.5, h: 0.5 }, { fill: c.accent2 });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.7, y: b.y, w: b.w - 0.7, h: b.h - citeH }, { font: "Cambria", size: o.size || 17, min: 11, italic: true, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.7, y: b.y + b.h - citeH, w: b.w - 0.7, h: citeH });
    },

    async refsPanel(X, b) { return T.panel(X, b, { tone: "plain" }); },
  };
  return T;
};
module.exports.letter = "b";
