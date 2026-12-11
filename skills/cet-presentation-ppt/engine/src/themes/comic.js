"use strict";
// L · Pop comic (漫画波普): cream paper with halftone dots, thick black outlines, hard offset shadows,
// bright flat panels, speech bubbles and a tilted sticker for the section label.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { iconPng } = require("../icons");
const { textWidth } = require("../fit");
const { W, H } = require("../util");

module.exports = () => {
  const c = { bg: "FFF3D6", ink: "111111", muted: "3F3A30", line: "111111", accent: "E8452C", deep: "111111", soft: "FFD23F", accent2: "3CCFB0", panel: "FFFFFF" };
  const FILLS = ["3CCFB0", "FFD23F", "FF8C69", "8FB2F7"];
  const box = (X, b, fill, o = {}) => {
    const d = o.off ?? 0.08;
    X.T.rect(X, { x: b.x + d, y: b.y + d, w: b.w - d, h: b.h - d }, c.ink, { rotate: o.rot });
    X.T.rect(X, { x: b.x, y: b.y, w: b.w - d, h: b.h - d }, fill, { line: c.ink, lineW: o.lw || 2.25, rotate: o.rot });
    return { x: b.x, y: b.y, w: b.w - d, h: b.h - d };
  };
  // speech bubble, tail on the top left
  const bubble = (wIn, hIn) => {
    const PW = wIn * 150, PH = hIn * 150, t = 42, r = 26;
    const d = `M${r + 8},${t} H${PW * 0.12} L${PW * 0.07},6 L${PW * 0.22},${t} H${PW - r - 14} Q${PW - 14},${t} ${PW - 14},${t + r} V${PH - r - 14} Q${PW - 14},${PH - 14} ${PW - r - 14},${PH - 14} H${r + 8} Q8,${PH - 14} 8,${PH - r - 14} V${t + r} Q8,${t} ${r + 8},${t} Z`;
    return tx.shape(wIn, hIn, `<path d="${d}" fill="#111" transform="translate(9,8)"/><path d="${d}" fill="#fff" stroke="#111" stroke-width="6" stroke-linejoin="round"/>`);
  };

  const T = {
    ...base,
    name: "comic",
    c,
    fonts: { head: "Arial Black", body: "Arial", cite: "Arial", stat: "Arial Black", label: "Arial" },
    titleBold: false,
    bodySize: 15,

    async bg(X) { X.slide.addImage({ data: await tx.halftone(c.bg), x: 0, y: 0, w: W, h: H }); },

    chrome(X) {
      const text = X.T.kicker(X).toUpperCase(), w = Math.min(textWidth(text, 11, "Arial Black") + 0.55, 7);
      box(X, { x: 0.6, y: 0.22, w, h: 0.48 }, c.soft, { off: 0.06, lw: 2, rot: -2 });
      base.fit(X, text, { x: 0.6, y: 0.22, w: w - 0.06, h: 0.42 }, { font: "Arial Black", size: 11, min: 8, color: c.ink, align: "center", valign: "middle", rotate: -2, quiet: true });
      X.slide.addShape("ellipse", { x: 12.2, y: 0.2, w: 0.53, h: 0.53, fill: { color: c.ink }, line: { type: "none" } });
      base.fit(X, X.T.pageNo(X), { x: 12.2, y: 0.2, w: 0.53, h: 0.53 }, { font: "Arial Black", size: 13, color: "FFFFFF", align: "center", valign: "middle", quiet: true });
    },

    async title(X, text, box2, o = {}) { return base.title(X, text, box2, { size: 36, ...o }); },

    label(X, text, box, o = {}) {
      return base.fit(X, text, box, { font: "Arial", size: Math.max(o.size || 15, 12), min: 11, bold: true, color: o.color || c.ink, align: o.align, valign: o.valign || "top" });
    },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.3 : 0;
      const fr = box(X, { x: b.x, y: b.y, w: b.w, h: b.h - capH }, "FFFFFF", { off: 0.1, lw: 2.5 });
      const ib = base.inset(fr, 0.08);
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, ib.w, ib.h, { pos: ref.pos, mod: { saturation: 1.12 }, tint: c.soft }), ...ib });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.07, w: b.w, h: capH - 0.07 }, { font: "Arial", size: 10, min: 7.5, bold: true, color: c.ink, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      const fill = { plain: c.panel, soft: c.soft, accent: "FF8C69", dark: "8FB2F7" }[tone];
      const ib = box(X, b, fill);
      return { ...base.inset(ib, 0.22, Math.min(0.2, ib.h * 0.14)), ink: c.ink, muted: c.muted, accent: tone === "plain" ? c.accent : c.ink };
    },

    stat(X, b, s, o = {}) {
      X.statN = (X.statN || 0) + 1;
      const ib = box(X, b, FILLS[(X.statN - 1) % FILLS.length]);
      base.stat(X, base.inset(ib, 0.2, 0.14), s, { ...o, accent: c.ink, ink: c.ink, muted: "2A2A2A", bigSize: o.bigSize || 52 });
    },

    async icon(X, name, b, o = {}) {
      const d = Math.min(b.w, b.h);
      X.slide.addShape("ellipse", { x: b.x, y: b.y, w: d, h: d, fill: { color: o.fill || "FFFFFF" }, line: { color: c.ink, width: 2 } });
      X.slide.addImage({ data: await iconPng(name, c.ink, d * 0.56, 14), x: b.x + d * 0.22, y: b.y + d * 0.22, w: d * 0.56, h: d * 0.56 });
    },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: "Arial Black", size: o.size || 32, min: 14, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if ((kind === "slogan" || kind === "motive") && !head && b.h >= 0.8) {
        X.slide.addImage({ data: await bubble(b.w, b.h), x: b.x, y: b.y, w: b.w, h: b.h });
        base.fit(X, text, { x: b.x + 0.3, y: b.y + 0.36, w: b.w - 0.66, h: b.h - 0.52 }, { font: "Arial Black", size: kind === "slogan" ? 26 : 18, min: 10, color: c.ink, align: "center", valign: "middle" });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "slogan" ? "accent" : kind === "def" ? "plain" : "soft" });
      const hh = head ? 0.42 : 0;
      const slogan = kind === "slogan";
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: slogan ? "Arial Black" : "Arial", size: slogan ? 24 : 17, min: 10, bold: !slogan && !head, color: c.ink, align: slogan ? "center" : "left", valign: slogan || !head ? "middle" : "top" });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Arial Black", size: pt, min: pt, color: inner.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      const citeH = q.cite ? 0.28 : 0, bh = b.h - citeH;
      X.slide.addImage({ data: await bubble(b.w, bh), x: b.x, y: b.y, w: b.w, h: bh });
      base.fit(X, q.claim, { x: b.x + 0.3, y: b.y + 0.36, w: b.w - 0.66, h: bh - 0.52 }, { font: "Arial", size: o.size || 17, min: 10, bold: true, color: c.ink, valign: "middle" });
      X.T.cite(X, q.cite, { x: b.x + 0.2, y: b.y + bh + 0.02, w: b.w - 0.2, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.ink, width: 3 }); },

    async refsPanel(X, b) { const ib = box(X, b, c.panel); return base.inset(ib, 0.25, 0.2); },
  };
  return T;
};
module.exports.letter = "l";
module.exports.aliases = ["漫画", "波普", "漫画波普", "卡通"];
