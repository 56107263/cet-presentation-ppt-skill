#!/usr/bin/env node
// Builds the example talk in every style × layout, renders them with PowerPoint, and writes:
//   docs/gallery/<style>.jpg          the full deck (7 slides) for that style, one layout each
//   docs/gallery/overview.jpg         every style's cover, side by side
//   examples/four-day-week/out/review-<style>.png   all 4 layouts × 7 slides (for checking, not committed)
// Needs Microsoft PowerPoint (Windows or macOS).
// Usage: node scripts/make-gallery.js [--styles broadsheet,lab] [--review-only]
"use strict";
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const ENGINE = path.join(ROOT, "skills", "cet-presentation-ppt", "engine");
const CLI = path.join(ENGINE, "bin", "cetppt.js");
const sharp = require(path.join(ENGINE, "node_modules", "sharp"));
const { deckPreview } = require(path.join(ENGINE, "src", "render"));
const { BUILTIN } = require(path.join(ENGINE, "src", "themes"));
const EX = path.join(ROOT, "examples", "four-day-week");
const OUT = path.join(EX, "out");
const GAL = path.join(ROOT, "docs", "gallery");
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const PUBLIC = BUILTIN; // only the styles that ship with the skill
const styles = arg("--styles") ? arg("--styles").split(",") : PUBLIC;
const reviewOnly = process.argv.includes("--review-only");

const grid = async (files, cols, tw, pad, bg, out, q) => {
  const m = await sharp(files[0]).metadata(), th = Math.round(tw * m.height / m.width), rows = Math.ceil(files.length / cols), comp = [];
  for (let i = 0; i < files.length; i++) comp.push({ input: await sharp(files[i]).resize(tw, th).toBuffer(), left: pad + (i % cols) * (tw + pad), top: pad + Math.floor(i / cols) * (th + pad) });
  const img = sharp({ create: { width: cols * (tw + pad) + pad, height: rows * (th + pad) + pad, channels: 3, background: bg } }).composite(comp);
  await (q ? img.jpeg({ quality: q, progressive: true }) : img.png()).toFile(out);
};

(async () => {
  fs.mkdirSync(GAL, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const covers = [];
  for (const [si, s] of styles.entries()) {
    const rows = [];
    for (let l = 0; l < 4; l++) {
      const suffix = `-${s}-L${l}`;
      const r = execFileSync("node", [CLI, "build", EX, "--style", s, "--layout", String(l), "--suffix", suffix], { encoding: "utf8" });
      const warn = r.split("\n").filter((x) => x.trim().startsWith("- "));
      if (warn.length) console.log(`${s} L${l}:\n${warn.join("\n")}`);
      rows.push((await deckPreview(path.join(OUT, `Alex${suffix}.pptx`))).files);
    }
    await grid(rows.flat(), 7, 420, 8, "#DDDDDD", path.join(OUT, `review-${s}.png`));
    console.log(`✓ review-${s}.png`);
    if (reviewOnly) continue;
    const deck = rows[PUBLIC.indexOf(s) % 4] || rows[si % 4];
    await grid(deck, 3, 640, 18, "#EDEDED", path.join(GAL, `${s}.jpg`), 82);
    covers.push(deck[0]);
  }
  if (!reviewOnly && covers.length) { await grid(covers, covers.length > 8 ? 3 : 2, covers.length > 8 ? 700 : 900, 20, "#EDEDED", path.join(GAL, "overview.jpg"), 84); console.log("✓ gallery written"); }
})().catch((e) => { console.error(e.message); process.exit(1); });
