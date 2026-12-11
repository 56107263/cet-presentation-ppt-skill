"use strict";
// G · Risograph (孔版印刷): cream paper, two inks (pink + blue) printed slightly off register,
// offset colour blocks, round stickers, a speckle of ink over the whole page.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { W, H } = require("../util");

module.exports = () => {
  const c = { bg: "F5F0E6", ink: "1E2B6B", muted: "4F5A8F", line: "1F4FD6", accent: "E8368F", deep: "1F4FD6", soft: "FDE3EF", accent2: "1F4FD6", panel: "FFFFFF" };
  const offset = (X, b, color, d = 0.09, tr = 25) => X.T.rect(X, { x: b.x + d, y: b.y + d, w: b.w, h: b.h }, color, { transparency: tr });
  // the same text twice, pink underneath and a touch off, blue on top
  const twoInk = (X, text, box, o) => {
    const pt = base.fit(X, text, { ...box, x: box.x + 0.032, y: box.y + 0.032 }, { ...o, color: c.accent, quiet: true });
    base.fit(X, text, box, { ...o, size: pt, min: pt, color: c.deep });
    return pt;
  };

  const T = {
    ...base,
    name: "riso",
    c,
    fonts: { head: "Arial Black", body: "Arial", cite: "Courier New", stat: "Arial Black", label: "Arial" },
    titleBold: false,
    bodySize: 15,

    async bg(X) { X.slide.addImage({ data: await tx.grainBg(c.bg, 6), x: 0, y: 0, w: W, h: H }); },

    async chrome(X) {
      base.fit(X, `${X.person.name} ★ ${X.label}`.toUpperCase(), { x: 0.6, y: 0.32, w: 8, h: 0.3 }, { font: "Courier New", size: 11, bold: true, color: c.deep, valign: "middle", quiet: true });
      X.slide.addShape("ellipse", { x: 12.2, y: 0.2, w: 0.53, h: 0.53, fill: { color: c.accent }, line: { type: "none" } });
      base.fit(X, X.T.pageNo(X), { x: 12.2, y: 0.2, w: 0.53, h: 0.53 }, { font: "Arial Black", size: 13, color: c.bg, align: "center", valign: "middle", quiet: true });
      X.slide.addImage({ data: await tx.speckle(28), x: 0, y: 0, w: W, h: H });
    },

    async title(X, text, box, o = {}) { return twoInk(X, text, box, { font: "Arial Black", size: o.size || 36, min: o.min || 20, ls: 0.95, align: o.align, valign: o.valign || "top" }); },

    label(X, text, box, o = {}) {
      return base.fit(X, text, box, { font: "Arial", size: Math.max(o.size || 15, 12), min: 11, bold: true, color: o.color || c.ink, align: o.align, valign: o.valign || "top" });
    },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.3 : 0;
      const ib = { x: b.x, y: b.y, w: b.w - 0.09, h: b.h - capH - 0.09 };
      offset(X, ib, c.accent, 0.09, 15);
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, ib.w, ib.h, { pos: ref.pos, mod: { saturation: 1.05 }, tint: c.soft }), ...ib });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.06, w: b.w, h: capH - 0.06 }, { font: "Courier New", size: 10, min: 7.5, bold: true, color: c.deep, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      const ib = { x: b.x, y: b.y, w: b.w - 0.08, h: b.h - 0.08 };
      if (tone === "accent" || tone === "dark") {
        const fill = tone === "accent" ? c.accent : c.deep, other = tone === "accent" ? c.deep : c.accent;
        offset(X, ib, other, 0.08, 30);
        X.T.rect(X, ib, fill);
        return { ...base.inset(ib, 0.22, 0.2), ink: "FFFFFF", muted: tone === "accent" ? "FFE3F0" : "DCE4FF", accent: "FFFFFF" };
      }
      offset(X, ib, c.accent, 0.08, 45);
      X.T.rect(X, ib, tone === "soft" ? c.soft : c.panel, { line: c.deep, lineW: 1.25 });
      return { ...base.inset(ib, 0.22, 0.2), ink: c.ink, muted: c.muted, accent: c.accent };
    },

    stat(X, b, s, o = {}) {
      X.statN = (X.statN || 0) + 1;
      base.stat(X, b, s, { ...o, accent: o.accent || (X.statN % 2 ? c.accent : c.deep), bigSize: o.bigSize || 54 });
    },

    async icon(X, name, b, o = {}) {
      X.iconN = (X.iconN || 0) + 1;
      await base.icon(X, name, b, { fill: o.fill || (X.iconN % 2 ? c.accent : c.deep), color: "FFFFFF" });
    },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: "Arial Black", size: o.size || 32, min: 14, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        const inner = T.panel(X, b, { tone: "accent" });
        base.fit(X, text, inner, { font: "Arial Black", size: 28, min: 14, color: "FFFFFF", align: "center", valign: "middle" });
        return;
      }
      if (kind === "motive" || kind === "answer") {
        X.T.vline(X, b.x, b.y, b.h, c.accent, 3);
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x + 0.25, y: b.y + hh, w: b.w - 0.25, h: b.h - hh }, { font: "Arial", size: 18, min: 11, bold: true, color: c.deep, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x + 0.25, y: b.y, w: b.w - 0.25, h: hh }, { font: "Arial Black", size: pt, min: pt, color: c.accent, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "idea" ? "soft" : "plain" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: "Arial", size: 17, min: 11, color: inner.ink });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Arial Black", size: pt, min: pt, color: inner.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.2, w: 0.9, h: 1.0 }, { font: "Arial Black", size: 72, min: 40, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.8, y: b.y, w: b.w - 0.8, h: b.h - citeH }, { font: "Arial", size: o.size || 18, min: 11, bold: true, color: o.ink || c.deep });
      X.T.cite(X, q.cite, { x: b.x + 0.8, y: b.y + b.h - citeH, w: b.w - 0.8, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.accent, width: 3 }); },

    bigText(X, text, b, o = {}) {
      const size = o.size || 72;
      const one = require("../fit").fitSize(require("../fit").plain(text), b.w, b.h, { max: size, min: Math.round(size * 0.55), font: "Arial Black", maxLines: 1 });
      return twoInk(X, text, b, { font: "Arial Black", size: one.ok ? one.pt : size, min: 24, align: o.align || "left", valign: o.valign || "middle", ls: 0.9 });
    },

    async refsPanel(X, b) { X.T.hline(X, b.x, b.y, b.w, c.deep, 2); return { x: b.x, y: b.y + 0.22, w: b.w, h: b.h - 0.22 }; },
  };
  return T;
};
module.exports.letter = "g";
module.exports.aliases = ["孔版", "孔版印刷", "risograph"];
