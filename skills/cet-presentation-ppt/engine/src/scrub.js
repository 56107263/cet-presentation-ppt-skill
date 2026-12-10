"use strict";
// Remove metadata that can identify you: EXIF/GPS in photos, author fields in Office files.
const sharp = require("sharp");
const JSZip = require("jszip");
const { fs, path } = require("./util");

async function scrubImage(f) {
  const buf = fs.readFileSync(f);
  const out = /\.png$/i.test(f) ? await sharp(buf).png().toBuffer() : await sharp(buf).rotate().jpeg({ quality: 90, mozjpeg: true }).toBuffer(); // sharp drops metadata unless asked to keep it
  fs.writeFileSync(f, out);
}

async function scrubOffice(f) {
  const zip = await JSZip.loadAsync(fs.readFileSync(f));
  const core = zip.file("docProps/core.xml");
  if (core) zip.file("docProps/core.xml", (await core.async("string")).replace(/<dc:creator>[^<]*<\/dc:creator>/, "<dc:creator>CET PPT</dc:creator>").replace(/<cp:lastModifiedBy>[^<]*<\/cp:lastModifiedBy>/, "<cp:lastModifiedBy>CET PPT</cp:lastModifiedBy>"));
  const app = zip.file("docProps/app.xml");
  if (app) zip.file("docProps/app.xml", (await app.async("string")).replace(/<Company>[^<]*<\/Company>/, "<Company></Company>").replace(/<Manager>[^<]*<\/Manager>/, "<Manager></Manager>"));
  for (const n of Object.keys(zip.files)) if (/^(ppt|word)\/comments|^docProps\/custom\.xml$/.test(n)) zip.remove(n);
  fs.writeFileSync(f, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

async function run(target) {
  target = path.resolve(target);
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory() && e.name !== "node_modules" && !e.name.startsWith(".")) walk(p); else if (e.isFile()) files.push(p); } };
  fs.statSync(target).isDirectory() ? walk(target) : files.push(target);
  let n = 0;
  for (const f of files) {
    if (/\.(jpe?g|png)$/i.test(f)) { await scrubImage(f); n++; }
    else if (/\.(pptx|docx|xlsx)$/i.test(f) && !path.basename(f).startsWith("~$")) { await scrubOffice(f); n++; }
  }
  console.log(`✓ cleaned metadata in ${n} file(s)`);
}

module.exports = { run };
