"use strict";
// `cetppt doctor` — is everything needed installed?
const { findSoffice, findPython } = require("./render");

function run() {
  const ok = (b, msg, fix) => console.log(`${b ? "✓" : "✗"} ${msg}${!b && fix ? `\n    → ${fix}` : ""}`);
  const [maj] = process.versions.node.split(".").map(Number);
  ok(maj >= 18, `Node.js ${process.versions.node}`, "install Node.js 18 or newer from https://nodejs.org");
  for (const m of ["pptxgenjs", "sharp", "docx", "jszip"]) {
    let v = null;
    try { require.resolve(m); v = true; } catch { v = false; }
    ok(v, `npm package ${m}`, "run  npm install  inside skills/cet-presentation-ppt/engine");
  }
  const so = findSoffice();
  ok(!!so, `LibreOffice ${so ? "(" + so + ")" : ""} — only needed for previews`, "install from https://www.libreoffice.org, or set SOFFICE=/path/to/soffice");
  const py = findPython();
  ok(!!py, `Python with pypdfium2 + Pillow — only needed for previews`, "pip install pypdfium2 pillow");
  console.log(`\nPlatform: ${process.platform}. Fonts used by the decks: Georgia, Arial, Arial Black (macOS + Windows); Cambria, Calibri, Consolas (Microsoft Office).`);
}

module.exports = { run };
