"use strict";
// N · Zen (和纸极简): washi paper with faint fibres, a vermilion seal with the presenter's initials,
// a vertical section label, hairlines, calm colour photos and generous empty space.
const base = require("./base");
const tx = require("../textures");
const images = require("../images");
const { W, H } = require("../util");

module.exports = () => {
  const c = { bg: "F5F1E8", ink: "2A2926", muted: "7D776C", line: "CFC7B8", accent: "B5432F", deep: "2A2926", soft: "EFE9DC", accent2: "7D776C", panel: "FBF8F1" };
  const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];
  const seal = (X, x, y, d) => {
    const n = String(X.person.name).split(/[\s,]+/)[0].replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 4) || "CET";
    X.T.rect(X, { x, y, w: d, h: d }, c.accent, { round: 0.05 });
    base.fit(X, n.length > 2 ? `${n.slice(0, 2)}\n${n.slice(2)}` : n, { x, y, w: d, h: d }, { font: "Georgia", size: d * 20, min: 6, bold: true, color: c.bg, align: "center", valign: "middle", ls: 0.85, quiet: true, balance: false });
  };

  const T = {
    ...base,
    name: "zen",
    c,
    fonts: { head: "Georgia", body: "Georgia", cite: "Arial", stat: "Georgia" },
    titleBold: false,
    bodySize: 15,

    async bg(X) { X.slide.addImage({ data: await tx.washi(c.bg), x: 0, y: 0, w: W, h: H }); },

    chrome(X) {
      base.fit(X, X.T.kicker(X).toUpperCase(), { x: 0.3 - 2.2, y: 3.75 - 0.14, w: 4.4, h: 0.28 }, { font: "Arial", size: 9.5, charSpacing: 4, color: c.muted, valign: "middle", rotate: 270, quiet: true });
      seal(X, 12.25, 0.2, 0.48);
      base.fit(X, `— ${X.T.pageNo(X)}`, { x: 11.73, y: 7.1, w: 1, h: 0.26 }, { font: "Georgia", size: 10, italic: true, color: c.muted, align: "right", valign: "middle", quiet: true });
    },

    async title(X, text, box, o = {}) { return base.title(X, text, box, { size: 38, ...o }); },

    async photo(X, ref, b, o = {}) {
      if (!ref) return;
      X.used.push(ref.key);
      const capH = ref.caption && !o.noCaption ? 0.32 : 0;
      X.slide.addImage({ data: await images.photo(X.proj, ref.key, b.w, b.h - capH, { pos: ref.pos, mod: { saturation: 0.88, brightness: 1.02 }, tint: c.soft }), x: b.x, y: b.y, w: b.w, h: b.h - capH });
      if (capH) base.fit(X, ref.caption, { x: b.x, y: b.y + b.h - capH + 0.08, w: b.w, h: capH - 0.08 }, { font: "Georgia", size: 10, min: 8, italic: true, color: c.muted, quiet: true });
    },

    panel(X, b, o = {}) {
      const tone = o.tone || "plain";
      if (tone === "accent" || tone === "dark") {
        const fill = tone === "accent" ? c.accent : c.ink;
        X.T.rect(X, b, fill);
        return { ...base.inset(b, 0.26, Math.min(0.22, b.h * 0.14)), ink: c.bg, muted: "E6DDD0", accent: c.bg };
      }
      if (tone === "soft") X.T.rect(X, b, c.soft);
      X.T.hline(X, b.x, b.y, b.w, tone === "soft" ? c.accent : c.line, tone === "soft" ? 1.5 : 0.75);
      const pad = tone === "soft" ? 0.22 : 0;
      return { x: b.x + pad, y: b.y + 0.18, w: b.w - 2 * pad, h: b.h - 0.24, ink: c.ink, muted: c.muted, accent: c.accent };
    },

    stat(X, b, s, o = {}) {
      X.T.hline(X, b.x, b.y, b.w, c.line, 0.75);
      base.stat(X, { ...b, y: b.y + 0.12, h: b.h - 0.12 }, s, { ...o, bigSize: o.bigSize || 52 });
    },

    async icon(X, name, b, o = {}) { await base.plainIcon(X, name, b, o.color || c.accent); },

    numeral(X, n, b, o = {}) {
      base.fit(X, `${ROMAN[(Number(n) || 1) - 1] || n}.`, b, { font: "Georgia", size: o.size || 30, min: 14, italic: true, color: o.color || c.accent, valign: o.valign || "top", quiet: true });
    },

    async callout(X, b, { kind, text, head }) {
      if (kind === "slogan") {
        X.T.hline(X, b.x + b.w / 2 - 0.2, b.y + 0.06, 0.4, c.accent, 2);
        base.fit(X, text, { x: b.x, y: b.y + 0.18, w: b.w, h: b.h - 0.2 }, { font: "Georgia", size: 32, min: 14, italic: true, color: c.ink, align: "center", valign: "middle" });
        return;
      }
      if (kind === "motive" || kind === "answer") {
        X.T.hline(X, b.x, b.y + 0.06, 0.35, c.accent, 2);
        const hh = head ? 0.42 : 0;
        const pt = base.fit(X, text, { x: b.x, y: b.y + 0.18 + hh, w: b.w, h: b.h - 0.18 - hh }, { font: "Georgia", size: 19, min: 11, italic: true, color: c.ink, valign: head ? "top" : "middle" });
        if (head) base.fit(X, head, { x: b.x, y: b.y + 0.18, w: b.w, h: hh }, { font: "Georgia", size: pt, min: pt, bold: true, color: c.accent, quiet: true });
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

    arrow(X, b, dir = "right") { base.arrow(X, b, dir, { color: c.muted, width: 1 }); },

    bigText(X, text, b, o = {}) { return base.bigText(X, text, b, { ...o, color: o.color || c.ink }); },

    async refsPanel(X, b) { X.T.hline(X, b.x, b.y, b.w, c.line, 0.75); return { x: b.x, y: b.y + 0.2, w: b.w, h: b.h - 0.2 }; },
  };
  return T;
};
module.exports.letter = "n";
module.exports.aliases = ["和纸", "和纸极简", "极简"];
