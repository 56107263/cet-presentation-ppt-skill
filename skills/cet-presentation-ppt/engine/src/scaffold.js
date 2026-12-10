"use strict";
// `cetppt new <folder>` — a talk folder with a commented content.js to fill in.
const { fs, path, ensureDir } = require("./util");

function create(dir, o = {}) {
  dir = path.resolve(dir);
  const file = path.join(dir, "content.js");
  if (fs.existsSync(file) && !o.force) throw new Error(`${file} already exists (use --force to overwrite)`);
  ensureDir(path.join(dir, "img", "raw"));
  fs.copyFileSync(path.join(__dirname, "..", "..", "templates", "content.template.js"), file);
  const cf = path.join(dir, "img", "credits.json");
  if (!fs.existsSync(cf)) fs.writeFileSync(cf, "{}\n");
  console.log(`✓ ${file}\n✓ ${path.join(dir, "img", "raw")}  (put photos here as <key>.jpg, or use: cetppt images get)`);
}

module.exports = { create };
