"use strict";
// Which photos a presenter uses, and the spare photos that fill empty photo slots.
// Content places photos with `photo` / `photos` fields on each slide. Photos in img/raw/ that no slide
// names (plus a presenter's own `photos: [...]` list) are spares: a slot with no photo takes the next
// unused spare, so every slide can carry a photo without the same picture showing twice.
const { fs, photoRef } = require("./util");
const { findPhoto } = require("./images");

const SECTIONS = ["cover", "solution", "evidence", "challenges", "conclusion", "thanks"];
const RECOMMENDED = 9; // cover 2 · solution 1 · evidence 3 · challenges 1 · conclusion 1 · thank you 1

// every photo reference on a presenter's slides, in slide order (repeats kept, so callers can spot them)
function placedRefs(p) {
  const out = [];
  const walk = (v) => {
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v)) return v.forEach(walk);
    for (const [k, x] of Object.entries(v)) {
      if (k === "photo") { const r = photoRef(x); if (r && r.key) out.push(r); }
      else if (k === "photos" && Array.isArray(x)) x.forEach((y) => { const r = photoRef(y); if (r && r.key) out.push(r); });
      else walk(x);
    }
  };
  for (const s of SECTIONS) walk(p[s]);
  return out;
}

function folderKeys(proj) {
  try { return fs.readdirSync(proj.imgDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => f.replace(/\.[^.]+$/, "")).sort(); } catch { return []; }
}

// spare photos for each presenter (same order as people): their own `photos` list first, then the
// unplaced photos in img/raw shared out in turn, so two presenters never get the same spare
function sparePools(proj, people) {
  const placed = new Set(people.flatMap((p) => placedRefs(p).map((r) => r.key)));
  const own = people.map((p) => (p.photos || []).map(photoRef).filter((r) => r && r.key && !placed.has(r.key) && findPhoto(proj, r.key)));
  const ownKeys = new Set(own.flat().map((r) => r.key));
  const free = folderKeys(proj).filter((k) => !placed.has(k) && !ownKeys.has(k));
  return people.map((_, i) => [...own[i], ...free.filter((__, j) => j % people.length === i).map((key) => ({ key, caption: "", pos: "centre" }))]);
}

module.exports = { placedRefs, sparePools, folderKeys, RECOMMENDED };
