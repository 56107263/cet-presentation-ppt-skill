// Developer tool: measure real glyph advance widths of the deck fonts (as installed on this computer)
// and write src/metrics.json, which fit.js uses to predict line breaks.
//   node tools/calibrate-fonts.js
// The fonts are the same files on Windows and macOS (they ship with the OS or with Microsoft Office).
"use strict";
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const FONTS = ["Georgia", "Cambria", "Calibri", "Arial", "Arial Black", "Courier New", "Consolas", "Trebuchet MS"];
const CHARS = [...Array(95)].map((_, i) => String.fromCharCode(32 + i)).join("") + "—–“”‘’•…→é·×≈≥≤€£°₂";
const PX = 200;

async function width(font, bold, s) {
  const esc = s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const { info } = await sharp({ text: { text: `<span font_family="${font}" font_weight="${bold ? "bold" : "normal"}" font_size="${PX * 1024}">${esc}</span>`, dpi: 72, rgba: true } }).png().toBuffer({ resolveWithObject: true });
  return info.width;
}

(async () => {
  const out = {};
  for (const font of FONTS) {
    out[font] = {};
    for (const bold of [false, true]) {
      const map = {};
      for (const ch of CHARS) {
        const c = ch === " " ? "x" + " ".repeat(10) + "x" : ch.repeat(11);
        const ref = ch === " " ? "xx" : ch;
        const adv = ((await width(font, bold, c)) - (await width(font, bold, ref))) / 10 / PX;
        map[ch] = Math.round(adv * 1000) / 1000;
      }
      out[font][bold ? "bold" : "regular"] = map;
    }
    console.log(font, "a:", out[font].regular.a, "M:", out[font].regular.M, "bold a:", out[font].bold.a);
  }
  fs.writeFileSync(path.join(__dirname, "..", "src", "metrics.json"), JSON.stringify(out));
  console.log("wrote src/metrics.json");
})();
