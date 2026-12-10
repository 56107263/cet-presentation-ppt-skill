"use strict";
// I · Gallery (美术馆): warm white wall, photos hung in a dark frame with a white mat and a soft shadow,
// small museum placards, light serif type and a lot of empty wall.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { mix, W, H } = require("../util");

module.exports = (P) => {
  const c = { bg: "EFEBE4", ink: "1F1D1A", muted: "6E675D", line: "B9B1A4", accent: mix(P.accent, P.deep, 0.25), deep: P.deep, soft: "F8F6F1", accent2: P.accent2, panel: "FFFFFF", frame: "2A2622", mat: "FBFAF7" };
  const card = (X, b, fill = c.panel) => X.T.rect(X, b, fill, { shadow: { blur: 6, offset: 2, opacity: 0.14 } });

  const T = {
    ...base,
    name: "gallery",
    c,
    fonts: { head: "Georgia", body: "Georgia", cite: "Arial", stat: "Georgia" },
    titleBold: false,
    bodySize: 15,

    async bg(X) { X.slide.addImage({ data: await tx.grainBg(c.bg, 2), x: 0, y: 0, w: W, h: H }); },

    chrome(X) {
      base.fit(X, `${X.person.name}  —  ${X.label}`.toUpperCase(), { x: 0.6, y: 0.32, w: 8, h: 0.3 }, { font: "Arial", size: 10, bold: true, charSpacing: 3, color: c.muted, valign: "middle", quiet: true });
      base.fit(X, `No. ${X.T.pageNo(X)}`, { x: 10.73, y: 0.32, w: 2, h: 0.3 }, { font: "Georgia", size: 11, italic: true, color: c.muted, align: "right", valign: "middle", quiet: true });
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 40, ...o }); },

    // hung like a picture: dark frame, white mat, shadow on the wall
    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.32 : 0;
      const fb = { x: b.x, y: b.y, w: b.w, h: b.h - capH };
      const f = 0.05, m = Math.max(0.1, Math.min(0.3, Math.min(fb.w, fb.h) * 0.07));
      X.T.rect(X, fb, c.frame, { shadow: { blur: 12, offset: 5, opacity: 0.26 } });
      X.T.rect(X, base.inset(fb, f), c.mat);
      const ib = base.inset(fb, f + m);
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, ib.w, ib.h, { pos: ref.pos, tint: c.soft }), ...ib });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.08, w: b.w, h: capH - 0.08 }, { font: "Georgia", size: 10, min: 8, italic: true, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "accent" || tone === "dark") {
        const fill = tone === "accent" ? c.accent : c.frame;
        X.T.rect(X, b, fill);
        return { ...base.inset(b, 0.26, 0.22), ink: "FFFFFF", muted: mix(fill, "FFFFFF", 0.72), accent: "FFFFFF" };
      }
      card(X, b, tone === "soft" ? c.soft : c.panel);
      return { ...base.inset(b, 0.26, Math.min(0.22, b.h * 0.14)), ink: c.ink, muted: c.muted, accent: c.accent };
    },

    stat(X, b, s, o = {}) { base.stat(X, b, s, { ...o, bigSize: o.bigSize || 54 }); },

    async icon(X, name, b, o = {}) { await base.plainIcon(X, name, b, o.color || c.accent); },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n), b, { font: "Georgia", size: o.size || 32, min: 14, italic: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        X.T.hline(X, b.x + b.w / 2 - 0.35, b.y + 0.04, 0.7, c.ink, 1);
        base.fit(X, text, { x: b.x, y: b.y + 0.14, w: b.w, h: b.h - 0.28 }, { font: "Georgia", size: 32, min: 14, italic: true, color: c.ink, align: "center", valign: "middle" });
        X.T.hline(X, b.x + b.w / 2 - 0.35, b.y + b.h - 0.06, 0.7, c.ink, 1);
        return;
      }
      if (kind === "motive" || kind === "answer") {
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, head ? text : `→  ${text}`, { x: b.x, y: b.y + hh, w: b.w, h: b.h - hh }, { font: "Georgia", size: 19, min: 11, italic: true, color: c.ink, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x, y: b.y, w: b.w, h: hh }, { font: "Georgia", size: pt, min: pt, color: c.accent, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "idea" ? "soft" : "plain" });
      const hh = head ? 0.42 : 0;
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: "Georgia", size: 17, min: 11, italic: kind === "idea", color: c.ink });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Georgia", size: pt, min: pt, bold: true, color: c.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.25, w: 0.9, h: 1.0 }, { font: "Georgia", size: 72, min: 40, color: c.accent, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.75, y: b.y, w: b.w - 0.75, h: b.h - citeH }, { font: "Georgia", size: o.size || 19, min: 11, italic: true, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.75, y: b.y + b.h - citeH, w: b.w - 0.75, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.ink, width: 1 }); },

    bigText(X, text, b, o = {}) { return base.bigText(X, text, b, { ...o, color: o.color || c.ink }); },

    async refsPanel(X, b) { return T.panel(X, b, { tone: "plain" }); },
  };
  return T;
};
module.exports.letter = "i";
module.exports.aliases = ["美术馆"];
