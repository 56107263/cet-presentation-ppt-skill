#!/usr/bin/env node
"use strict";
// cetppt — build presentation decks and speaker documents from a content file.
const path = require("path");
const fs = require("fs");

const HELP = `
cetppt <command> [options]

  new <folder>                    create a talk folder with a content.js template
  build <folder> [opts]           make the .pptx deck(s) in <folder>/out
      --only <name>                 just one presenter
      --style <name or letter>      broadsheet F · lab B · editorial C · swiss D · blueprint E · riso G
                                    bento H · gallery I · cinema J · glass K · comic L · bauhaus M · zen N · report O
      --palette green|ocean|clay|plum
      --layout 0-3                  force one layout variant (default: presenter i gets i % 4)
  docs <folder>                   make the Word files (script + cue card per presenter, summary)
  check <folder>                  word count / timing, citations vs references, years, photos, text fit
  all <folder>                    build + docs + check
  render <folder|file.pptx>       slide PNGs + sheet.png + PDFs (uses Microsoft PowerPoint / Word)
  images search "<query>" [--n 12]          find free photos on Wikimedia Commons
  images get <folder> <key> "<File:…>"      download one into img/raw/<key>.jpg and record its credit
  scrub <folder|file>             remove metadata (EXIF in photos; personal author fields in .pptx/.docx)
  doctor                          check that everything needed is installed
`;

function args(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) { const k = a.slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; opt[k] = v; }
    else pos.push(a);
  }
  return { pos, opt };
}

function printWarnings(proj) {
  if (proj.errors.length) { console.log("\n✗ content problems:"); proj.errors.forEach((e) => console.log("  - " + e)); }
  if (proj.warnings.length) { console.log("\n! warnings:"); proj.warnings.forEach((w) => console.log("  - " + w)); }
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { pos, opt } = args(rest);
  const need = (n, what) => { if (!pos[n]) { console.error(`missing ${what}\n${HELP}`); process.exit(2); } return pos[n]; };

  switch (cmd) {
    case "new": return require("../src/scaffold").create(need(0, "<folder>"), opt);
    case "build":
    case "docs":
    case "check":
    case "all": {
      const proj = require("../src/project").load(need(0, "<folder>"));
      if (proj.errors.length && cmd !== "check") { printWarnings(proj); process.exit(1); }
      if (cmd === "build" || cmd === "all") {
        const files = await require("../src/deck").build(proj, { only: opt.only, style: opt.style, palette: opt.palette, layout: opt.layout != null ? Number(opt.layout) : undefined, suffix: opt.suffix });
        files.forEach((f) => console.log("✓ " + path.relative(process.cwd(), f)));
      }
      if (cmd === "docs" || cmd === "all") {
        const files = await require("../src/docs").build(proj, { only: opt.only });
        files.forEach((f) => console.log("✓ " + path.relative(process.cwd(), f)));
      }
      if (cmd === "check" || cmd === "all") { const ok = require("../src/check").run(proj); printWarnings(proj); if (!ok) process.exitCode = 1; }
      else printWarnings(proj);
      return;
    }
    case "render": return require("../src/render").run(need(0, "<folder or .pptx>"), opt);
    case "images": {
      const wm = require("../src/wikimedia");
      if (pos[0] === "search") {
        const r = await wm.search(need(1, '"<query>"'), Number(opt.n) || 12);
        r.forEach((x) => console.log(`${x.title}\n    ${x.width}×${x.height} · ${x.license || "?"} · ${x.artist || "unknown"}\n    ${x.page}`));
        return;
      }
      if (pos[0] === "get") {
        const r = await wm.get(need(1, "<folder>"), need(2, "<key>"), need(3, '"<File:…>"'), Number(opt.width) || 2000);
        console.log(`✓ ${path.relative(process.cwd(), r.out)}  (${r.license}, ${r.artist})`);
        return;
      }
      console.error(HELP); process.exit(2);
    }
    case "scrub": return require("../src/scrub").run(need(0, "<folder or file>"));
    case "doctor": return require("../src/doctor").run();
    default: console.log(HELP); if (cmd && cmd !== "help" && cmd !== "--help") process.exit(2);
  }
}

main().catch((e) => { console.error("✗ " + (e && e.message ? e.message : e)); if (process.env.CETPPT_DEBUG) console.error(e); process.exit(1); });
