"use strict";
// Slide layouts. Each slide type has 4 variants; presenter i gets variant i % 4, so a group shares
// one style but no two presenters share a layout. Layouts only call theme primitives (X.T.*).
const { photoRef } = require("./util");
const { textWidth, countLines, lineH, plain } = require("./fit");

const cols = (b, n, gap = 0.3) => { const w = (b.w - gap * (n - 1)) / n; return [...Array(n)].map((_, i) => ({ x: b.x + i * (w + gap), y: b.y, w, h: b.h })); };
const rows = (b, n, gap = 0.25) => { const h = (b.h - gap * (n - 1)) / n; return [...Array(n)].map((_, i) => ({ x: b.x, y: b.y + i * (h + gap), w: b.w, h })); };
const at = (arr, i) => (Array.isArray(arr) ? arr[i] : i === 0 ? arr : null);
// the photo for a slot: the one content names, else an unused spare photo (deck.js → X.ph), else null.
// ph() is for optional photo slots: they stay empty on a "lean" build (deck.js does that when text would
// not fit with the photo). need() is for slots the layout is built around, so an empty one gets a warning.
const ph = (X, r) => (X.lean ? null : X.ph ? X.ph(r) : photoRef(r));
const need = (X, r) => {
  const ref = X.ph ? X.ph(r) : photoRef(r);
  if (!ref) (X.warnPhoto || X.warn)("a photo slot is empty: name a photo in content.js, or download more photos into img/raw (unused ones fill empty slots)");
  return ref;
};
// height (inches) that text needs at pt in width w
const textH = (X, text, pt, w, o = {}) => countLines(plain(text), pt, w, o.font || X.T.fonts.body, o) * lineH(pt, 1, o.font || X.T.fonts.body);
const citeOf = (x) => (Array.isArray(x) ? x[1] : x && x.cite) || "";
const textOf = (x) => (Array.isArray(x) ? x[0] : x && x.text) || x || "";

// ───────────────────────── cover: context & problem ─────────────────────────
async function coverHead(X, b, o = {}) {
  const { T, person: p, group: g } = X;
  if (g.question && !o.noQuestion) T.cite(X, g.question, { x: b.x, y: b.y, w: b.w, h: 0.3 }, { size: 12 });
  await T.title(X, p.cover.title, { x: b.x, y: b.y + 0.38, w: b.w, h: b.h - 0.38 - 0.62 }, { size: o.size || 40, min: 24 });
  T.body(X, [{ text: p.name, options: { bold: true, color: T.c.accent } }, { text: p.strategy ? `  —  ${p.strategy}` : "" }], { x: b.x, y: b.y + b.h - 0.5, w: b.w, h: 0.44 }, { size: 17, min: 12 });
}
const cover = [
  async (X) => { // split: text left, two photos right
    const { T, person: p } = X, c = p.cover;
    await T.photo(X, need(X, at(c.photos, 0)), { x: 7.25, y: 0.95, w: 5.35, h: 3.55 });
    await T.photo(X, need(X, at(c.photos, 1)), { x: 8.6, y: 4.62, w: 3.6, h: 2.38 });
    await coverHead(X, { x: 0.6, y: 0.95, w: 6.3, h: 2.75 });
    const st = c.stats.slice(0, 2);
    for (const [i, b] of cols({ x: 0.75, y: 3.85, w: 6.15, h: 2.42 }, st.length, 0.4).entries()) await T.stat(X, b, st[i], { bigSize: 46 });
    if (c.motive) await T.callout(X, { x: 0.6, y: 6.38, w: 7.6, h: 0.62 }, { kind: "motive", text: c.motive });
  },
  async (X) => { // hero photo band across the top
    const { T, person: p } = X, c = p.cover;
    await T.photo(X, need(X, at(c.photos, 0)), { x: 0.6, y: 0.95, w: 12.13, h: 2.6 });
    await coverHead(X, { x: 0.6, y: 3.75, w: 6.6, h: 2.5 }, { size: 36 });
    const st = c.stats.slice(0, 2);
    for (const [i, b] of cols({ x: 7.6, y: 3.8, w: 5.1, h: 2.5 }, st.length, 0.3).entries()) await T.stat(X, b, st[i], { bigSize: 40 });
    if (c.motive) await T.callout(X, { x: 0.6, y: 6.45, w: 12.0, h: 0.55 }, { kind: "motive", text: c.motive });
  },
  async (X) => { // tall photo strip on the left
    const { T, person: p } = X, c = p.cover;
    await T.photo(X, need(X, at(c.photos, 0)), { x: 0.6, y: 0.95, w: 3.7, h: 6.0 });
    await coverHead(X, { x: 4.75, y: 0.95, w: 7.9, h: 2.75 });
    const st = c.stats.slice(0, 2);
    for (const [i, b] of cols({ x: 4.9, y: 3.95, w: 7.6, h: 2.05 }, st.length, 0.45).entries()) await T.stat(X, b, st[i], { align: "left" });
    if (c.motive) await T.callout(X, { x: 4.75, y: 6.25, w: 7.9, h: 0.72 }, { kind: "motive", text: c.motive });
  },
  async (X) => { // three photos along the bottom, numbers on the right
    const { T, person: p } = X, c = p.cover;
    await coverHead(X, { x: 0.6, y: 0.95, w: 7.6, h: 2.6 });
    const st = c.stats.slice(0, 2);
    for (const [i, b] of rows({ x: 8.75, y: 0.95, w: 3.9, h: 3.0 }, st.length, 0.3).entries()) await T.stat(X, b, st[i], { align: "left", bigSize: 40 });
    if (c.motive) await T.callout(X, { x: 0.6, y: 3.6, w: 7.6, h: 0.6 }, { kind: "motive", text: c.motive });
    const list = [0, 1, 2].map((i) => (i === 0 ? need : ph)(X, at(c.photos, i))).filter(Boolean);
    for (const [i, b] of cols({ x: 0.6, y: 4.45, w: 12.13, h: 2.55 }, Math.max(1, list.length), 0.35).entries()) await T.photo(X, list[i], b);
  },
];

// ───────────────────────── solution ─────────────────────────
async function pointList(X, b, pts, o = {}) { // icon/numeral + head + body, stacked
  const { T } = X;
  for (const [i, r] of rows(b, pts.length, o.gap ?? 0.22).entries()) {
    const pt = pts[i], d = Math.min(0.62, r.h);
    if (o.numbers) await T.numeral(X, i + 1, { x: r.x, y: r.y, w: d + 0.1, h: d });
    else await T.icon(X, pt.icon || "star", { x: r.x, y: r.y, w: d, h: d });
    const tx = r.x + d + 0.25, tw = r.w - d - 0.25;
    const head = pt.verb ? `${pt.verb} ${pt.head}` : pt.head;
    const lp = T.label(X, head, { x: tx, y: r.y, w: tw, h: Math.min(0.42, r.h * 0.42) }, { color: T.c.ink });
    if (pt.body) T.body(X, pt.body, { x: tx, y: r.y + Math.min(0.42, r.h * 0.42) + 0.02, w: tw, h: r.h - Math.min(0.42, r.h * 0.42) - 0.02 }, { size: Math.min(lp, 14), min: 10.5, color: T.c.muted });
  }
}
const solution = [
  async (X) => { // definition + stacked points left, photo right
    const { T, person: p } = X, s = p.solution;
    await T.title(X, s.title, { x: 0.6, y: 0.95, w: 7.6, h: 1.0 });
    if (s.def) await T.callout(X, { x: 0.6, y: 2.15, w: 7.4, h: 1.05 }, { kind: "def", text: s.def });
    await pointList(X, { x: 0.65, y: 3.45, w: 7.3, h: 3.2 }, s.points);
    T.cite(X, s.pointsCite, { x: 0.65, y: 6.72, w: 7.3, h: 0.26 });
    await T.photo(X, need(X, s.photo), { x: 8.55, y: 1.0, w: 4.1, h: s.highlight ? 3.65 : 5.9 });
    if (s.highlight) await T.stat(X, { x: 8.6, y: 4.95, w: 4.0, h: 2.0 }, s.highlight, { align: "left", bigSize: 40 });
  },
  async (X) => { // photo banner top-left, three cards across
    const { T, person: p } = X, s = p.solution;
    const n = s.points.length, cw = (12.13 - 0.3 * (n - 1)) / n - 0.52;
    const bodyH = Math.max(0, ...s.points.map((pt) => (pt.body ? textH(X, pt.body, 14, cw) : 0)));
    const cardH = Math.max(1.75, Math.min(2.72, 0.72 + bodyH + 0.62)); // short points → shorter cards, bigger photo
    const top = 6.7 - cardH;
    await T.photo(X, need(X, s.photo), { x: 0.6, y: 0.95, w: 5.0, h: top - 0.95 - 0.28 });
    await T.title(X, s.title, { x: 6.0, y: 0.95, w: 6.7, h: 1.05 });
    if (s.def) T.body(X, s.def, { x: 6.0, y: 2.15, w: 6.6, h: top - 2.15 - 0.3 }, { size: 18, min: 12, color: T.c.ink });
    for (const [i, b] of cols({ x: 0.6, y: top, w: 12.13, h: cardH }, n, 0.3).entries()) {
      const inner = T.panel(X, b, { tone: "plain" }), pt = s.points[i];
      await T.icon(X, pt.icon || "star", { x: inner.x, y: inner.y, w: 0.55, h: 0.55 });
      const lp = T.label(X, pt.verb ? `${pt.verb} ${pt.head}` : pt.head, { x: inner.x + 0.7, y: inner.y, w: inner.w - 0.7, h: 0.6 }, { color: inner.ink, valign: "middle" });
      if (pt.body) T.body(X, pt.body, { x: inner.x, y: inner.y + 0.72, w: inner.w, h: inner.h - 0.72 }, { size: Math.min(lp, 14), min: 10.5, color: inner.muted });
    }
    T.cite(X, s.pointsCite, { x: 0.6, y: 6.76, w: 12, h: 0.24 });
  },
  async (X) => { // big statement + photo left, numbered list right
    const { T, person: p } = X, s = p.solution;
    await T.title(X, s.title, { x: 0.6, y: 0.95, w: 5.4, h: 1.3 }, { size: 32 });
    if (s.def) await T.callout(X, { x: 0.6, y: 2.4, w: 5.3, h: 1.35 }, { kind: "def", text: s.def });
    await T.photo(X, need(X, s.photo), { x: 0.6, y: 3.95, w: 5.3, h: 3.0 });
    await pointList(X, { x: 6.55, y: 1.05, w: 6.1, h: 4.15 }, s.points, { numbers: true, gap: 0.3 });
    T.cite(X, s.pointsCite, { x: 6.55, y: 5.3, w: 6.1, h: 0.26 });
    if (s.highlight) await T.stat(X, { x: 6.55, y: 5.7, w: 6.1, h: 1.28 }, { ...s.highlight, note: "" }, { align: "left", bigSize: 34 });
  },
  async (X) => { // hub diagram left, points right (photo above the points when there is one)
    const { T, person: p } = X, s = p.solution, sp = ph(X, s.photo);
    await T.title(X, s.title, { x: 0.6, y: 0.95, w: sp ? 6.0 : 12, h: sp ? 1.05 : 0.85 });
    const items = s.diagram && s.diagram.items ? s.diagram.items.map((it) => (Array.isArray(it) ? { icon: it[0], label: it[1] } : it)) : s.points.map((pt) => ({ icon: pt.icon, label: pt.head }));
    const hub = { x: 0.9, y: 2.15, w: 5.4, h: 4.6 }, cx = hub.x + hub.w / 2, cy = hub.y + hub.h / 2, R = 1.75, d = 0.8;
    items.forEach((_, i) => {
      // dashed spoke from the edge of the hub box to just short of the icon (never through a label)
      const a = -Math.PI / 2 + (2 * Math.PI * i) / items.length, co = Math.cos(a), si = Math.sin(a);
      const r0 = Math.min(Math.abs(co) > 1e-6 ? 1.05 / Math.abs(co) : 99, Math.abs(si) > 1e-6 ? 0.55 / Math.abs(si) : 99) + 0.05, r1 = R - d / 2 - 0.08;
      if (r1 <= r0) return;
      const x1 = cx + r0 * co, y1 = cy + r0 * si, x2 = cx + r1 * co, y2 = cy + r1 * si;
      X.slide.addShape("line", { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.01, h: Math.abs(y2 - y1) || 0.01, flipH: co < -1e-6 !== si < -1e-6 && Math.abs(co) > 1e-6 && Math.abs(si) > 1e-6, line: { color: T.c.line, width: 1.5, dashType: "dash" } });
    });
    const hb = T.panel(X, { x: cx - 1.05, y: cy - 0.55, w: 2.1, h: 1.1 }, { tone: "accent" });
    T.label(X, (s.diagram && s.diagram.center) || p.strategy || "Plan", { ...hb }, { color: hb.ink, align: "center", valign: "middle", size: 15 });
    for (const [i, it] of items.entries()) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / items.length, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      await T.icon(X, it.icon || "star", { x: x - d / 2, y: y - d / 2, w: d, h: d });
      const above = Math.sin(a) < -0.5; // top items: label above the icon, so the spoke stays clear
      T.body(X, it.label, { x: x - 1.1, y: above ? y - d / 2 - 0.54 : y + d / 2 + 0.04, w: 2.2, h: 0.5 }, { size: 12, min: 9, align: "center", bold: true, valign: above ? "bottom" : "top" });
    }
    if (sp) {
      await T.photo(X, sp, { x: 6.85, y: 0.95, w: 5.85, h: 2.05 }, { noCaption: true });
      if (s.def) T.body(X, s.def, { x: 6.85, y: 3.15, w: 5.85, h: 0.95 }, { size: 16, min: 11, italic: true });
      await pointList(X, { x: 6.85, y: s.def ? 4.25 : 3.25, w: 5.85, h: s.def ? 2.4 : 3.4 }, s.points, { numbers: true });
    } else {
      if (s.def) T.body(X, s.def, { x: 6.85, y: 2.0, w: 5.85, h: 1.2 }, { size: 17, min: 12, italic: true });
      await pointList(X, { x: 6.85, y: 3.4, w: 5.85, h: 3.25 }, s.points, { numbers: true });
    }
    T.cite(X, s.pointsCite, { x: 6.85, y: 6.74, w: 5.85, h: 0.26 });
  },
];

// ───────────────────────── evidence / benefits ─────────────────────────
const labelNeed = (X, cs, w) => textH(X, cs.label || "", X.T.bodySize, w, { font: X.T.fonts.label || X.T.fonts.head, bold: true }) + 0.08;
// height a number block (big number + label + note + cite) needs in width w
const caseNeed = (X, cs, w, bigH) => bigH + 0.06 + labelNeed(X, cs, w) + (cs.note ? textH(X, cs.note, Math.min(X.T.bodySize, 14), w) + 0.06 : 0) + (cs.cite ? 0.27 : 0) + 0.1;
async function caseText(X, b, cs, o = {}) {
  const { T } = X;
  const bigH = o.bigH || 0.85;
  const citeH = cs.cite ? 0.27 : 0;
  const labNeed = labelNeed(X, cs, b.w); // the label gets the lines it needs, so it never runs into the note
  T.fit(X, cs.big, { x: b.x, y: b.y, w: b.w, h: bigH }, { font: T.fonts.stat || T.fonts.head, size: o.bigSize || 44, min: 16, bold: true, color: o.accent || T.c.accent, valign: "bottom", maxLines: 1 });
  const rest = b.h - bigH - 0.06 - citeH;
  // room to spare: the note starts right under the label; tight: the old 42 / 58 split, both shrink to fit
  const noteNeed = cs.note ? textH(X, cs.note, 10, b.w) + 0.04 : 0;
  const labH = !cs.note ? rest : labNeed + noteNeed <= rest ? Math.max(rest * 0.3, Math.min(rest * 0.62, labNeed)) : rest * 0.42;
  const lp = T.label(X, cs.label, { x: b.x, y: b.y + bigH + 0.06, w: b.w, h: labH }, { color: o.ink || T.c.ink });
  if (cs.note) T.body(X, cs.note, { x: b.x, y: b.y + bigH + 0.06 + labH, w: b.w, h: rest - labH }, { size: Math.min(lp, 14), min: 10, color: o.muted || T.c.muted });
  T.cite(X, cs.cite, { x: b.x, y: b.y + b.h - citeH, w: b.w, h: citeH }, { color: o.muted });
}
const evidence = [
  async (X) => { // three columns, photo on top
    const { T, person: p } = X, e = p.evidence;
    await T.title(X, e.title, { x: 0.6, y: 0.95, w: 12, h: 0.9 });
    for (const [i, b] of cols({ x: 0.6, y: 2.05, w: 12.13, h: 4.9 }, e.cases.length, 0.4).entries()) {
      const phH = Math.max(2.2, Math.min(2.8, b.w * 0.47)); // two wide columns get taller photos
      await T.photo(X, need(X, e.cases[i].photo), { x: b.x, y: b.y, w: b.w, h: phH }, { noCaption: true });
      await caseText(X, { x: b.x, y: b.y + phH + 0.1, w: b.w, h: b.h - phH - 0.1 }, e.cases[i]);
    }
  },
  async (X) => { // rows: small photo left, text right, inside cards
    const { T, person: p } = X, e = p.evidence;
    await T.title(X, e.title, { x: 0.6, y: 0.95, w: 3.7, h: 2.3 }, { size: 34 });
    if (e.lead) T.body(X, e.lead, { x: 0.6, y: 3.45, w: 3.6, h: 1.2 }, { size: 16, color: T.c.muted, italic: true });
    for (const [i, r] of rows({ x: 4.7, y: 1.0, w: 8.03, h: 5.95 }, e.cases.length, 0.25).entries()) {
      const inner = T.panel(X, r, { tone: "plain" }), cs = e.cases[i];
      const pw = Math.min(e.cases.length <= 2 ? 3.4 : 2.4, inner.h * 1.5);
      await T.photo(X, need(X, cs.photo), { x: inner.x, y: inner.y, w: pw, h: inner.h }, { noCaption: true, noTape: true, flat: true });
      const tb = { x: inner.x + pw + 0.3, y: inner.y, w: inner.w - pw - 0.3, h: inner.h };
      if (tb.w - 2.45 < 2.6) { await caseText(X, tb, cs, { bigH: 0.8, bigSize: 40, ink: inner.ink, muted: inner.muted, accent: inner.accent }); continue; }
      T.fit(X, cs.big, { x: tb.x, y: tb.y, w: 2.3, h: tb.h * 0.62 }, { font: T.fonts.stat || T.fonts.head, size: 40, min: 16, bold: true, color: inner.accent, valign: "middle", maxLines: 1 });
      const lp = T.label(X, cs.label, { x: tb.x + 2.45, y: tb.y, w: tb.w - 2.45, h: tb.h * 0.36 }, { color: inner.ink });
      if (cs.note) T.body(X, cs.note, { x: tb.x + 2.45, y: tb.y + tb.h * 0.36, w: tb.w - 2.45, h: tb.h * 0.64 - 0.28 }, { size: Math.min(lp, 13), min: 10, color: inner.muted });
      T.cite(X, cs.cite, { x: tb.x, y: tb.y + tb.h - 0.27, w: tb.w, h: 0.27 }, { align: "right" });
    }
  },
  async (X) => { // one featured case + two stacked
    const { T, person: p } = X, e = p.evidence, [a, ...rest] = e.cases;
    await T.title(X, e.title, { x: 0.6, y: 0.95, w: 12, h: 0.9 });
    await T.photo(X, need(X, a.photo), { x: 0.6, y: 2.05, w: 6.6, h: 3.05 });
    await caseText(X, { x: 0.6, y: 5.2, w: 6.6, h: 1.78 }, a, { bigH: 0.7, bigSize: 40 });
    const rp = rest.length === 1 ? ph(X, rest[0].photo) : null; // one case on the right: its photo above it
    if (rp) await T.photo(X, rp, { x: 7.7, y: 2.05, w: 5.03, h: 2.45 }, { noCaption: true });
    for (const [i, r] of rows(rp ? { x: 7.7, y: 4.7, w: 5.03, h: 2.28 } : { x: 7.7, y: 2.05, w: 5.03, h: 4.93 }, rest.length, 0.3).entries()) {
      const inner = T.panel(X, r, { tone: i % 2 ? "plain" : "soft" });
      await caseText(X, inner, rest[i], { bigH: 0.75, bigSize: 38, ink: inner.ink, muted: inner.muted, accent: inner.accent });
    }
  },
  async (X) => { // photo strip + giant numbers in a row
    const { T, person: p } = X, e = p.evidence;
    await T.title(X, e.title, { x: 0.6, y: 0.95, w: 12, h: 0.85 });
    const cs = cols({ x: 0.6, y: 2.0, w: 12.13, h: 4.95 }, e.cases.length, 0.45);
    const phH = e.cases.length <= 2 ? 2.25 : 1.65;
    for (const [i, b] of cs.entries()) await T.photo(X, need(X, e.cases[i].photo), { x: b.x, y: b.y, w: b.w, h: phH }, { noCaption: true, noTape: true });
    for (const [i, b] of cs.entries()) {
      await T.numeral(X, i + 1, { x: b.x, y: b.y + phH + 0.15, w: 0.9, h: 0.5 }, { size: 22 });
      await caseText(X, { x: b.x, y: b.y + phH + 0.65, w: b.w, h: b.h - phH - 0.65 }, e.cases[i], { bigH: 1.0, bigSize: 56 });
    }
  },
];

// ───────────────────────── challenges ─────────────────────────
// height of the limitation list (label + points + cites) at body size pt, in inner width w
function limitNeed(X, L, w, pt) {
  const pts = L.points || [];
  return 0.5 + pts.reduce((h, p) => h + textH(X, `•  ${textOf(p)}`, pt, w) + 0.04 + (citeOf(p) ? 0.26 : 0), 0) + 0.16 * Math.max(0, pts.length - 1);
}
// outer height a limitation panel needs (so a short list gets a short panel and the rest of the column for a photo)
const limitPanelH = (X, L, w) => limitNeed(X, L, w - 0.52, 15) + 0.5;
async function limitBlock(X, b, L, o = {}) {
  const { T } = X;
  const inner = T.panel(X, b, { tone: o.tone || "plain" });
  const lp = T.label(X, L.head || "Limitations", { ...inner, h: 0.42 }, { color: inner.accent });
  const pts = L.points || [];
  // largest size up to the label's that fits; points stack from the top with each cite right under its point
  let pt = Math.min(lp, 15);
  while (pt > 10 && limitNeed(X, L, inner.w, pt) > inner.h) pt -= 0.5;
  const gap = 0.16 + Math.min(0.3, Math.max(0, inner.h - limitNeed(X, L, inner.w, pt)) / Math.max(1, pts.length));
  let y = inner.y + 0.5;
  for (const p of pts) {
    const th = textH(X, `•  ${textOf(p)}`, pt, inner.w) + 0.04;
    T.body(X, [{ text: "•  ", options: { color: inner.accent, bold: true } }, { text: textOf(p) }], { x: inner.x, y, w: inner.w, h: th }, { size: pt, min: 10, color: inner.ink });
    y += th;
    if (citeOf(p)) { T.cite(X, citeOf(p), { x: inner.x + 0.25, y, w: inner.w - 0.25, h: 0.24 }, { color: inner.muted }); y += 0.26; }
    y += gap;
  }
}
async function criticBlock(X, b, C, answer, o = {}) {
  const { T } = X;
  const qh = b.h * (answer ? 0.5 : 1);
  const lp = T.label(X, o.head || "Critics argue…", { x: b.x, y: b.y, w: b.w, h: 0.42 }, { color: T.c.accent, size: 17 });
  await T.quote(X, { x: b.x, y: b.y + 0.5, w: b.w, h: qh - 0.5 }, { claim: C.claim + (C.example ? `  ${C.example}` : ""), cite: [C.cite, C.exampleCite].filter(Boolean).join("; ") }, { size: lp });
  if (answer) await T.callout(X, { x: b.x, y: b.y + qh + 0.15, w: b.w, h: b.h - qh - 0.15 }, { kind: "answer", text: answer, head: "Our answer" });
}
async function barrierBlock(X, b, B, o = {}) {
  const { T } = X;
  const inner = T.panel(X, b, { tone: o.tone || "soft" });
  const bigH = Math.min(1.0, inner.h * 0.33), need = 0.45 + caseNeed(X, B, inner.w, bigH);
  const r = inner.h - need > 0.5 ? { ...inner, y: inner.y + (inner.h - need) / 2, h: need } : inner; // a tall card with little in it: keep the block together, in the middle
  T.label(X, B.head || "Major barrier", { ...r, h: 0.42 }, { color: inner.accent });
  await caseText(X, { x: r.x, y: r.y + 0.45, w: r.w, h: r.h - 0.45 }, B, { bigH, bigSize: 50, ink: inner.ink, muted: inner.muted, accent: inner.accent });
}
const challenges = [
  async (X) => { // three panels in a row (photo above the barrier when there is one)
    const { T, person: p } = X, c = p.challenges, cp = ph(X, c.photo);
    await T.title(X, c.title, { x: 0.6, y: 0.95, w: 12, h: 0.9 });
    const [a, b, d] = cols({ x: 0.6, y: 2.05, w: 12.13, h: 4.9 }, 3, 0.35);
    const room = a.h - limitPanelH(X, c.limitation, a.w) - 0.2; // a short list leaves room for the photo above it
    if (cp && room >= 1.8) {
      const h = Math.min(2.8, room);
      await T.photo(X, cp, { x: a.x, y: a.y, w: a.w, h }, { noCaption: true });
      await limitBlock(X, { ...a, y: a.y + h + 0.2, h: a.h - h - 0.2 }, c.limitation);
    } else await limitBlock(X, a, c.limitation);
    await criticBlock(X, b, c.critic, c.answer);
    if (cp && room < 1.8) {
      await T.photo(X, cp, { x: d.x, y: d.y, w: d.w, h: 1.85 }, { noCaption: true });
      await barrierBlock(X, { ...d, y: d.y + 2.05, h: d.h - 2.05 }, c.barrier);
    } else await barrierBlock(X, d, c.barrier);
  },
  async (X) => { // critic quote large left, stack right (photo under the title when there is one)
    const { T, person: p } = X, c = p.challenges, cp = ph(X, c.photo);
    await T.title(X, c.title, { x: 0.6, y: 0.95, w: 7.0, h: 0.95 });
    if (cp) {
      await T.photo(X, cp, { x: 0.6, y: 2.1, w: 6.9, h: 1.85 }, { noCaption: true });
      await criticBlock(X, { x: 0.6, y: 4.15, w: 6.9, h: 2.8 }, c.critic, c.answer);
    } else await criticBlock(X, { x: 0.6, y: 2.15, w: 6.9, h: 4.8 }, c.critic, c.answer);
    await limitBlock(X, { x: 7.95, y: 0.95, w: 4.78, h: 3.0 }, c.limitation);
    await barrierBlock(X, { x: 7.95, y: 4.2, w: 4.78, h: 2.75 }, c.barrier, { tone: "accent" });
  },
  async (X) => { // photo left full height
    const { T, person: p } = X, c = p.challenges;
    await T.photo(X, need(X, c.photo), { x: 0.6, y: 0.95, w: 3.9, h: 6.0 });
    await T.title(X, c.title, { x: 4.9, y: 0.95, w: 7.8, h: 0.85 });
    await limitBlock(X, { x: 4.9, y: 2.0, w: 3.75, h: 2.55 }, c.limitation, { tone: "soft" });
    await barrierBlock(X, { x: 8.95, y: 2.0, w: 3.78, h: 2.55 }, c.barrier, { tone: "plain" });
    await criticBlock(X, { x: 4.9, y: 4.8, w: c.answer ? 3.85 : 7.83, h: 2.15 }, c.critic, null);
    if (c.answer) await T.callout(X, { x: 9.0, y: 5.25, w: 3.7, h: 1.7 }, { kind: "answer", text: c.answer, head: "Our answer" });
  },
  async (X) => { // 2 × 2 grid (photo column on the left when there is one)
    const { T, person: p } = X, c = p.challenges, cp = ph(X, c.photo);
    await T.title(X, c.title, { x: 0.6, y: 0.95, w: 12, h: 0.85 });
    if (cp) await T.photo(X, cp, { x: 0.6, y: 2.0, w: 3.1, h: 4.95 }, { noCaption: true });
    const [top, bot] = rows(cp ? { x: 4.05, y: 2.0, w: 8.68, h: 4.95 } : { x: 0.6, y: 2.0, w: 12.13, h: 4.95 }, 2, 0.3);
    const [a, b] = cols(top, 2, 0.4), [d, e] = cols(bot, 2, 0.4);
    await limitBlock(X, a, c.limitation);
    await criticBlock(X, b, c.critic, null);
    await barrierBlock(X, d, c.barrier, { tone: "dark" });
    if (c.answer) await T.callout(X, e, { kind: "def", text: c.answer, head: "Our answer" });
  },
];

// ───────────────────────── conclusion ─────────────────────────
async function conditionTiles(X, b, conds, o = {}) {
  const { T } = X;
  const cs = cols(b, conds.length, o.gap ?? 0.3);
  for (const [i, r] of cs.entries()) {
    const [icon, text] = Array.isArray(conds[i]) ? conds[i] : [conds[i].icon, conds[i].text];
    const inner = T.panel(X, r, { tone: o.tone || "plain" });
    await T.icon(X, icon || "check", { x: inner.x, y: inner.y, w: 0.55, h: 0.55 });
    T.body(X, text, { x: inner.x, y: inner.y + 0.68, w: inner.w, h: inner.h - 0.68 }, { size: 16, min: 11, color: inner.ink, bold: true });
    if (o.arrows && i < cs.length - 1) await T.arrow(X, { x: r.x + r.w + 0.1, y: r.y + r.h / 2 - 0.2, w: (o.gap ?? 0.3) - 0.2, h: 0.4 });
  }
}
const conclusion = [
  async (X) => { // thesis, tiles, slogan, idea (photo top right when there is one)
    const { T, person: p } = X, c = p.conclusion, cp = ph(X, at(c.photos, 0));
    await T.title(X, c.thesis, { x: 0.6, y: 0.95, w: cp ? 8.0 : 12, h: 1.4 }, { size: 30 });
    // no new idea → the photo fills the right column instead of leaving a gap under it
    if (cp) await T.photo(X, cp, { x: 9.0, y: 0.95, w: 3.7, h: p.idea ? 1.8 : 4.1 }, { noCaption: true });
    T.label(X, "It will work if…", { x: 0.6, y: 2.48, w: 6, h: 0.44 }, { size: 17 });
    await conditionTiles(X, { x: 0.6, y: 3.0, w: 8.0, h: 2.0 }, c.conditions);
    if (p.idea) await T.callout(X, { x: 9.0, y: 2.95, w: 3.7, h: 2.1 }, { kind: "idea", text: p.idea, head: "New idea" });
    if (p.slogan) await T.callout(X, { x: 1.6, y: 5.45, w: 10.1, h: 1.35 }, { kind: "slogan", text: p.slogan });
  },
  async (X) => { // photo left half
    const { T, person: p } = X, c = p.conclusion;
    await T.photo(X, ph(X, at(c.photos, 0)) || photoRef(at(p.cover.photos, 0)) || need(X, null), { x: 0.6, y: 0.95, w: 5.4, h: 6.0 }); // spare, else the cover photo again
    await T.title(X, c.thesis, { x: 6.45, y: 0.95, w: 6.25, h: 1.75 }, { size: 28 });
    for (const [i, r] of rows({ x: 6.45, y: 2.9, w: 6.25, h: 2.05 }, c.conditions.length, 0.12).entries()) {
      const [icon, text] = Array.isArray(c.conditions[i]) ? c.conditions[i] : [c.conditions[i].icon, c.conditions[i].text];
      const d = Math.min(0.5, r.h);
      await T.icon(X, icon || "check", { x: r.x, y: r.y, w: d, h: d });
      T.body(X, text, { x: r.x + d + 0.2, y: r.y, w: r.w - d - 0.2, h: r.h }, { size: 16, min: 11, valign: "middle", bold: true });
    }
    if (p.idea) await T.callout(X, { x: 6.45, y: 5.15, w: 2.9, h: 1.8 }, { kind: "idea", text: p.idea, head: "New idea" });
    if (p.slogan) await T.callout(X, { x: 9.55, y: 5.15, w: 3.15, h: 1.8 }, { kind: "slogan", text: p.slogan });
  },
  async (X) => { // slogan in the middle, between two photos when there are photos
    const { T, person: p } = X, c = p.conclusion;
    const pics = [ph(X, at(c.photos, 0)), ph(X, at(c.photos, 1))].filter(Boolean);
    T.body(X, c.thesis, { x: 1.2, y: 1.0, w: 10.9, h: 1.0 }, { size: 20, min: 13, align: "center", italic: true, color: T.c.muted });
    const sb = pics.length === 2 ? { x: 3.45, y: 2.1, w: 6.43, h: 1.9 } : pics.length ? { x: 4.15, y: 2.1, w: 8.5, h: 1.9 } : { x: 0.9, y: 2.1, w: 11.5, h: 1.9 };
    if (pics[0]) await T.photo(X, pics[0], { x: 0.6, y: 2.1, w: pics.length === 2 ? 2.6 : 3.3, h: 1.9 }, { noCaption: true });
    if (pics[1]) await T.photo(X, pics[1], { x: 10.13, y: 2.1, w: 2.6, h: 1.9 }, { noCaption: true });
    if (p.slogan) await T.bigText(X, p.slogan, sb, { align: "center", size: 60, color: T.c.accent });
    await conditionTiles(X, { x: 0.6, y: 4.3, w: p.idea ? 8.4 : 12.13, h: 2.6 }, c.conditions, { tone: "soft" });
    if (p.idea) await T.callout(X, { x: 9.35, y: 4.3, w: 3.38, h: 2.6 }, { kind: "idea", text: p.idea, head: "New idea" });
  },
  async (X) => { // steps with arrows (photo at the end of the steps when there is one)
    const { T, person: p } = X, c = p.conclusion, cp = ph(X, at(c.photos, 0));
    await T.title(X, c.thesis, { x: 0.6, y: 0.95, w: 7.3, h: 2.2 }, { size: 30 });
    if (p.idea) await T.callout(X, { x: 8.4, y: 0.95, w: 4.3, h: 2.15 }, { kind: "idea", text: p.idea, head: "New idea" });
    await conditionTiles(X, { x: 0.6, y: 3.45, w: cp ? 8.85 : 12.13, h: 2.0 }, c.conditions, { arrows: true, gap: 0.6 });
    if (cp) await T.photo(X, cp, { x: 9.85, y: 3.45, w: 2.88, h: 2.0 }, { noCaption: true });
    if (p.slogan) await T.callout(X, { x: 0.6, y: 5.8, w: 12.13, h: 1.15 }, { kind: "slogan", text: p.slogan });
  },
];

// ───────────────────────── references (one layout) ─────────────────────────
const references = [
  async (X) => {
    const { T } = X;
    await T.title(X, "References", { x: 0.6, y: 0.95, w: 8, h: 0.8 }, { size: 32 });
    const refs = X.refs;
    // size the panel to the list: a short list gets larger type and a shorter panel, not a half-empty one
    const font = T.fonts.body, mw = 12.13 - 0.5 - 0.5, size = refs.length <= 4 ? 16 : refs.length <= 7 ? 15 : 14;
    const lines = refs.reduce((n, r) => n + countLines(plain(Array.isArray(r) ? r.join("") : r), size, mw, font), 0);
    const hNeed = lines * lineH(size, 1.0, font) + (refs.length - 1) * (6 / 72) + 0.75;
    const box = await T.refsPanel(X, { x: 0.6, y: 1.95, w: 12.13, h: Math.min(5.0, Math.max(1.6, hNeed)) });
    const runs = [];
    refs.forEach((r, i) => {
      const parts = Array.isArray(r) ? r : [r];
      parts.forEach((t, k) => { if (t) runs.push({ text: t, options: { italic: k === 1 } }); });
      runs[runs.length - 1].options.breakLine = i < refs.length - 1;
    });
    // hanging indent is added after saving (deck.js → fixHangingIndent), so measure with the indent
    T.fit(X, runs, box, { size, min: 9, color: T.c.ink, paraAfter: 6, name: "RefList", ls: 1.0, measureW: box.w - 0.5 });
  },
];

// ───────────────────────── thanks ─────────────────────────
// photo i for the thank-you slide: thanks.photos, else an unused spare, else the cover photo again
const thanksPh = (X, i) => {
  const p = X.person, t = p.thanks || {};
  return ph(X, at(t.photos && t.photos.length ? t.photos : null, i)) || photoRef(at(p.cover.photos, i)) || (i ? null : need(X, null));
};
const thanks = [
  async (X) => {
    const { T, person: p } = X, t = p.thanks || {};
    await T.bigText(X, "Thank you", { x: 0.6, y: 1.6, w: 6.6, h: 2.2 }, { size: 80 });
    T.body(X, [{ text: p.name, options: { bold: true, color: T.c.accent } }, { text: X.group.topic ? `\n${X.group.topic}` : "" }], { x: 0.65, y: 4.0, w: 6.4, h: 1.1 }, { size: 20, min: 13 });
    await T.photo(X, thanksPh(X, 0), { x: 7.6, y: 1.0, w: 5.1, h: 5.9 });
  },
  async (X) => {
    const { T, person: p } = X, t = p.thanks || {};
    await T.photo(X, thanksPh(X, 0), { x: 0.6, y: 0.95, w: 12.13, h: 4.1 }, { noCaption: true });
    await T.bigText(X, "Thank you", { x: 0.6, y: 5.2, w: 7.2, h: 1.75 }, { size: 66 });
    T.body(X, [{ text: p.name, options: { bold: true, color: T.c.accent } }, { text: p.slogan ? `\n${p.slogan}` : "" }], { x: 8.1, y: 5.3, w: 4.6, h: 1.5 }, { size: 18, min: 12, valign: "middle" });
  },
  async (X) => {
    const { T, person: p } = X, t = p.thanks || {};
    await T.bigText(X, "Thank you", { x: 1.0, y: 1.0, w: 11.3, h: 2.2 }, { size: 88, align: "center" });
    T.body(X, [{ text: p.name, options: { bold: true, color: T.c.accent } }, { text: X.group.topic ? `  ·  ${X.group.topic}` : "" }], { x: 1.0, y: 3.25, w: 11.3, h: 0.6 }, { size: 18, min: 12, align: "center" });
    const list = [];
    for (const i of [0, 1, 2]) { const r = thanksPh(X, i); if (r && !list.some((x) => x.key === r.key)) list.push(r); }
    for (const [i, b] of cols({ x: 0.6, y: 4.2, w: 12.13, h: 2.75 }, Math.max(1, list.length), 0.35).entries()) await T.photo(X, list[i], b, { noCaption: true });
  },
  async (X) => {
    const { T, person: p } = X, t = p.thanks || {};
    await T.photo(X, thanksPh(X, 0), { x: 0.6, y: 0.95, w: 4.6, h: 6.0 });
    if (p.slogan) await T.callout(X, { x: 5.7, y: 1.2, w: 7.0, h: 1.6 }, { kind: "slogan", text: p.slogan });
    await T.bigText(X, "Thank you", { x: 5.7, y: 3.1, w: 7.0, h: 2.2 }, { size: 80 });
    T.body(X, [{ text: p.name, options: { bold: true, color: T.c.accent } }], { x: 5.75, y: 5.4, w: 6.9, h: 0.6 }, { size: 20, min: 13 });
  },
];

module.exports = { cover, solution, evidence, challenges, conclusion, references, thanks, ORDER: ["cover", "solution", "evidence", "challenges", "conclusion", "references", "thanks"] };
