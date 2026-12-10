#!/usr/bin/env node
// Builds the example talk in every style × layout, renders them, and writes:
//   docs/gallery/<style>.jpg          the full deck (7 slides) for that style, one layout each
//   docs/gallery/overview.jpg         the four covers side by side
//   examples/four-day-week/out/review-<style>.png   all 4 layouts × 7 slides (for checking, not committed)
// Needs LibreOffice + Python (pypdfium2, Pillow).  Usage: node scripts/make-gallery.js [--styles broadsheet,lab]
"use strict";
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const CLI = path.join(ROOT, "skills", "cet-presentation-ppt", "engine", "bin", "cetppt.js");
const EX = path.join(ROOT, "examples", "four-day-week");
const OUT = path.join(EX, "out");
const GAL = path.join(ROOT, "docs", "gallery");
const arg = process.argv.indexOf("--styles");
const STYLES = arg > 0 ? process.argv[arg + 1].split(",") : ["broadsheet", "lab", "editorial", "swiss"];
const PY = process.platform === "win32" ? "python" : "python3";

fs.mkdirSync(GAL, { recursive: true });
fs.rmSync(OUT, { recursive: true, force: true });
STYLES.forEach((s, si) => {
  for (let l = 0; l < 4; l++) {
    const r = execFileSync("node", [CLI, "build", EX, "--style", s, "--layout", String(l), "--suffix", `-${s}-L${l}`], { encoding: "utf8" });
    const warn = r.split("\n").filter((x) => x.trim().startsWith("- "));
    if (warn.length) console.log(`${s} L${l}:\n${warn.join("\n")}`);
  }
});
execFileSync("node", [CLI, "render", EX], { stdio: "inherit" });

const py = `
import sys, os, glob
from PIL import Image
out, gal, styles = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
def slides(name): return [Image.open(f) for f in sorted(glob.glob(os.path.join(out, "preview", name, "slide-*.png")))]
covers = []
for si, s in enumerate(styles):
    rows = [slides(f"Alex-{s}-L{l}") for l in range(4)]
    tw = 420; th = int(tw * rows[0][0].height / rows[0][0].width)
    m = Image.new("RGB", (7 * (tw + 8) + 8, 4 * (th + 8) + 8), "#DDDDDD")
    for r, row in enumerate(rows):
        for c, im in enumerate(row): m.paste(im.resize((tw, th), Image.LANCZOS), (8 + c * (tw + 8), 8 + r * (th + 8)))
    m.save(os.path.join(out, f"review-{s}.png"))
    deck = rows[si % 4]
    tw = 640; th = int(tw * deck[0].height / deck[0].width); pad = 18
    g = Image.new("RGB", (3 * (tw + pad) + pad, 3 * (th + pad) + pad), "#EDEDED")
    for i, im in enumerate(deck): g.paste(im.resize((tw, th), Image.LANCZOS), (pad + (i % 3) * (tw + pad), pad + (i // 3) * (th + pad)))
    g.save(os.path.join(gal, f"{s}.jpg"), quality=84, optimize=True, progressive=True)
    covers.append(deck[0])
tw = 900; th = int(tw * covers[0].height / covers[0].width); pad = 20
o = Image.new("RGB", (2 * (tw + pad) + pad, ((len(covers) + 1) // 2) * (th + pad) + pad), "#EDEDED")
for i, im in enumerate(covers): o.paste(im.resize((tw, th), Image.LANCZOS), (pad + (i % 2) * (tw + pad), pad + (i // 2) * (th + pad)))
o.save(os.path.join(gal, "overview.jpg"), quality=86, optimize=True, progressive=True)
print("gallery written")
`;
const tmp = path.join(require("os").tmpdir(), "cetppt-gallery.py");
fs.writeFileSync(tmp, py);
execFileSync(PY, ["-I", tmp, OUT, GAL, STYLES.join(",")], { stdio: "inherit" });
