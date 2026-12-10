"use strict";
// `cetppt doctor` — is everything needed installed?
const { hasApp } = require("./render");

function run() {
  const ok = (b, msg, fix) => console.log(`${b ? "✓" : "✗"} ${msg}${!b && fix ? `\n    → ${fix}` : ""}`);
  const [maj] = process.versions.node.split(".").map(Number);
  ok(maj >= 18, `Node.js ${process.versions.node}`, "install Node.js 18 or newer from https://nodejs.org");
  for (const m of ["pptxgenjs", "sharp", "docx", "jszip"]) {
    let v = null;
    try { require.resolve(m); v = true; } catch { v = false; }
    ok(v, `npm package ${m}`, "run  npm install  inside skills/cet-presentation-ppt/engine");
  }
  // Office is optional: without it everything still builds, only `render` previews are skipped
  for (const app of ["PowerPoint", "Word"]) {
    const has = hasApp(app), what = app === "PowerPoint" ? "slide images" : "PDFs of the Word files";
    console.log(has ? `✓ Microsoft ${app} (previews: ${what})` : `! Microsoft ${app} not found — optional, only needed for previews (${what})\n    → install Microsoft Office, or open the .pptx / .docx files yourself`);
  }
  console.log(`\nPlatform: ${process.platform}. Fonts used by the decks: Georgia, Arial, Arial Black (macOS + Windows); Cambria, Calibri, Consolas (Microsoft Office).`);
}

module.exports = { run };
