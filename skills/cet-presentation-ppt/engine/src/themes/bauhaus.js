"use strict";
// M · Bauhaus (包豪斯): cream page, red / blue / yellow geometry (circle, square, triangle),
// heavy sans serif, numbers set inside shapes, photos cut into circles or backed by a colour block.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { iconPng } = require("../icons");
const { H } = require("../util");

module.exports = () => {
  const c = { bg: "F1EADB", ink: "1A1A1A", muted: "4D4A44", line: "1A1A1A", accent: "D9452B", deep: "1F4E9C", soft: "F2B631", accent2: "1F4E9C", panel: "F1EADB" };
  const SHAPES = [["circle", c.accent], ["square", c.deep], ["triangle", c.soft]];
  const shape = async (X, kind, fill, b) => {
    if (kind === "circle") X.slide.addShape("ellipse", { x: b.x, y: b.y, w: b.w, h: b.h, fill: { color: fill }, line: { type: "none" } });
    else if (kind === "square") X.T.rect(X, b, fill);
    else X.slide.addImage({ data: await tx.shape(b.w, b.h, `<polygon points="${b.w * 75},4 ${b.w * 150 - 4},${b.h * 150 - 4} 4,${b.h * 150 - 4}" fill="#${fill}"/>`), ...b });
  };
  const quarter = (w, fill, corner) => { // a quarter circle filling a w × w square from the given corner
    const R = w * 150, [cx, cy] = { tr: [R, 0], br: [R, R] }[corner];
    return tx.shape(w, w, `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#${fill}"/>`);
  };

  const T = {
    ...base,
    name: "bauhaus",
    c,
    fonts: { head: "Arial Black", body: "Arial", cite: "Arial", stat: "Arial Black", label: "Arial" },
    titleBold: false,
    bodySize: 15,

    async chrome(X) {
      X.slide.addImage({ data: await quarter(0.88, c.accent, "tr"), x: 13.333 - 0.88, y: 0, w: 0.88, h: 0.88 });
      X.slide.addImage({ data: await quarter(0.5, c.soft, "br"), x: 13.333 - 0.5, y: 7.0, w: 0.5, h: 0.5 });
      // a red / blue / yellow bar down the left edge, inside the margin
      X.T.rect(X, { x: 0, y: 0, w: 0.2, h: 2.6 }, c.accent);
      X.T.rect(X, { x: 0, y: 2.6, w: 0.2, h: 2.9 }, c.deep);
      X.T.rect(X, { x: 0, y: 5.5, w: 0.2, h: H - 5.5 }, c.soft);
      X.T.rect(X, { x: 0.6, y: 0.38, w: 0.17, h: 0.17 }, c.accent);
      base.fit(X, `${X.person.name}  /  ${X.label}`.toUpperCase(), { x: 0.9, y: 0.32, w: 8, h: 0.3 }, { font: "Arial", size: 11, bold: true, charSpacing: 2.5, color: c.ink, valign: "middle", quiet: true });
      X.T.rect(X, { x: 11.82, y: 0.24, w: 0.48, h: 0.48 }, c.deep);
      base.fit(X, X.T.pageNo(X), { x: 11.82, y: 0.24, w: 0.48, h: 0.48 }, { font: "Arial Black", size: 12, color: "FFFFFF", align: "center", valign: "middle", quiet: true });
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 36, ...o }); },

    // squarish photos become circles; others sit on an offset colour block
    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      X.photoN = (X.photoN || 0) + 1;
      const capH = ref.caption && !o.noCaption ? 0.3 : 0;
      const ib = { x: b.x, y: b.y, w: b.w, h: b.h - capH }, r = ib.w / ib.h;
      if (r > 0.8 && r < 1.25) {
        const d = Math.min(ib.w, ib.h), cb = { x: ib.x + (ib.w - d) / 2, y: ib.y + (ib.h - d) / 2, w: d, h: d };
        X.slide.addImage({ data: await images.photo(X.proj, ref.key, d, d, { pos: ref.pos, shape: "circle", tint: c.soft }), ...cb });
      } else {
        const [, fill] = SHAPES[(X.photoN - 1) % 3], off = 0.14;
        X.T.rect(X, { x: ib.x + off, y: ib.y + off, w: ib.w - off, h: ib.h - off }, fill);
        X.slide.addImage({ data: await images.photo(X.proj, ref.key, ib.w - off, ib.h - off, { pos: ref.pos, tint: c.soft }), x: ib.x, y: ib.y, w: ib.w - off, h: ib.h - off });
      }
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.07, w: b.w, h: capH - 0.07 }, { font: "Arial", size: 9.5, min: 7.5, bold: true, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "plain") { X.T.rect(X, b, null, { line: c.ink, lineW: 1.75 }); return { ...base.inset(b, 0.24, Math.min(0.2, b.h * 0.14)), ink: c.ink, muted: c.muted, accent: c.accent }; }
      const fill = { soft: c.soft, accent: c.accent, dark: c.deep }[tone];
      X.T.rect(X, b, fill);
      const light = tone === "soft";
      return { ...base.inset(b, 0.24, Math.min(0.2, b.h * 0.14)), ink: light ? c.ink : "FFFFFF", muted: light ? "3A3020" : "F3E9E6", accent: light ? c.ink : "FFFFFF" };
    },

    // the number sits inside a circle / square / triangle
    async stat(X, b, s, o = {}) {
      X.statN = (X.statN || 0) + 1;
      const [kind, fill] = SHAPES[(X.statN - 1) % 3], onFill = kind === "triangle" ? c.ink : "FFFFFF";
      const wide = b.w > b.h * 1.6;
      const d = wide ? Math.min(b.h, 1.35, b.w * 0.34) : Math.min(b.w * 0.6, b.h * 0.46, 1.45);
      const sb = { x: b.x, y: wide ? b.y + (b.h - d) / 2 : b.y, w: d, h: d };
      await shape(X, kind, fill, sb);
      const nb = kind === "triangle" ? { x: sb.x + d * 0.2, y: sb.y + d * 0.45, w: d * 0.6, h: d * 0.45 } : base.inset(sb, d * 0.1);
      base.fit(X, s.big, nb, { font: "Arial Black", size: 40, min: 9, color: onFill, align: "center", valign: "middle", maxLines: s.big.length > 6 ? 2 : 1, quiet: true });
      const tb = wide ? { x: b.x + d + 0.22, y: b.y, w: b.w - d - 0.22, h: b.h } : { x: b.x, y: b.y + d + 0.12, w: b.w, h: b.h - d - 0.12 };
      const citeH = s.cite ? 0.24 : 0, labH = s.note ? (tb.h - citeH) * 0.55 : tb.h - citeH;
      const pt = X.T.label(X, s.label, { ...tb, h: labH }, { color: c.ink, valign: wide && !s.note ? "middle" : "top" });
      if (s.note) X.T.body(X, s.note, { x: tb.x, y: tb.y + labH, w: tb.w, h: tb.h - labH - citeH }, { color: c.muted, size: Math.min(pt, 13), min: 9.5 });
      X.T.cite(X, s.cite, { x: tb.x, y: tb.y + tb.h - citeH, w: tb.w, h: citeH });
    },

    label(X, text, box, o = {}) {
      return base.fit(X, text, box, { font: "Arial", size: Math.max(o.size || 15, 12), min: 11, bold: true, color: o.color || c.ink, align: o.align, valign: o.valign || "top" });
    },

    async icon(X, name, b, o = {}) {
      X.iconN = (X.iconN || 0) + 1;
      const [kind, fill] = SHAPES[(X.iconN - 1) % 3], d = Math.min(b.w, b.h);
      await shape(X, kind, o.fill || fill, { x: b.x, y: b.y, w: d, h: d });
      const k = kind === "triangle" ? 0.42 : 0.56, top = kind === "triangle" ? 0.44 : 0.22;
      X.slide.addImage({ data: await iconPng(name, kind === "triangle" ? c.ink : "FFFFFF", d * k, 14), x: b.x + d * (1 - k) / 2, y: b.y + d * top, w: d * k, h: d * k });
    },

    numeral(X, n, b, o = {}) {
      base.fit(X, String(n).padStart(2, "0"), b, { font: "Arial Black", size: o.size || 32, min: 14, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "motive" || kind === "answer") {
        const t = Math.min(0.36, b.h * 0.6);
        await shape(X, "triangle", c.soft, { x: b.x, y: b.y + (head ? 0.04 : (b.h - t) / 2), w: t, h: t });
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x + t + 0.18, y: b.y + hh, w: b.w - t - 0.18, h: b.h - hh }, { font: "Arial", size: 18, min: 11, bold: !head, color: c.ink, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x + t + 0.18, y: b.y, w: b.w - t - 0.18, h: hh }, { font: "Arial Black", size: pt, min: pt, color: c.ink, quiet: true });
        return;
      }
      const inner = T.panel(X, b, { tone: kind === "slogan" ? "accent" : kind === "idea" ? "soft" : kind === "def" ? "dark" : "plain" });
      const hh = head ? 0.42 : 0;
      const slogan = kind === "slogan";
      const pt = base.fit(X, text, { ...inner, y: inner.y + hh, h: inner.h - hh }, { font: slogan ? "Arial Black" : "Arial", size: slogan ? 28 : 17, min: 11, color: inner.ink, align: slogan ? "center" : "left", valign: slogan || !head ? "middle" : "top" });
      if (head) base.fit(X, head, { ...inner, h: hh }, { font: "Arial Black", size: pt, min: pt, color: inner.accent, quiet: true });
    },

    async quote(X, b, q, o = {}) {
      base.fit(X, "“", { x: b.x - 0.05, y: b.y - 0.2, w: 0.9, h: 1.0 }, { font: "Arial Black", size: 72, min: 40, color: c.deep, quiet: true });
      const citeH = q.cite ? 0.28 : 0;
      base.fit(X, q.claim, { x: b.x + 0.8, y: b.y, w: b.w - 0.8, h: b.h - citeH }, { font: "Arial", size: o.size || 18, min: 11, bold: true, color: o.ink || c.ink });
      X.T.cite(X, q.cite, { x: b.x + 0.8, y: b.y + b.h - citeH, w: b.w - 0.8, h: citeH });
    },

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.ink, width: 3 }); },

    async refsPanel(X, b) { X.T.rect(X, { x: b.x, y: b.y, w: b.w, h: 0.1 }, c.ink); return { x: b.x, y: b.y + 0.28, w: b.w, h: b.h - 0.28 }; },
  };
  return T;
};
module.exports.letter = "m";
module.exports.aliases = ["包豪斯"];
