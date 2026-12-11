"use strict";
// Build .pptx decks: one per presenter (mode "each", default) or one shared deck (mode "one").
const PptxGenJS = require("pptxgenjs");
const JSZip = require("jszip");
const { fs, path, ensureDir, slug, stampCore, photoRef } = require("./util");
const { sparePools } = require("./photos");
const { makeTheme } = require("./themes");
const LAYOUTS = require("./layouts");

// PowerPoint has no "hanging indent" option in pptxgenjs, so patch the XML of the shape named RefList.
// Also set the hidden file properties (see stampCore in util.js); nothing visible is added.
async function postProcess(buf, meta = {}) {
  const zip = await JSZip.loadAsync(buf);
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    let xml = await zip.file(name).async("string");
    if (!xml.includes('name="RefList"')) continue;
    xml = xml.replace(/<p:sp>(?:(?!<p:sp>)[\s\S])*?name="RefList"[\s\S]*?<\/p:sp>/, (sp) =>
      sp
        .replace(/<a:pPr([^>]*?)(\/?)>/g, (m, attrs, selfClose) => `<a:pPr${attrs.replace(/\s(marL|indent)="[^"]*"/g, "")} marL="457200" indent="-457200"${selfClose}>`)
        .replace(/<a:p>(?!<a:pPr)/g, '<a:p><a:pPr marL="457200" indent="-457200"/>'));
    zip.file(name, xml);
  }
  const core = "docProps/core.xml";
  if (zip.file(core)) {
    let xml = await zip.file(core).async("string");
    zip.file(core, stampCore(xml));
  }
  const app = "docProps/app.xml";
  if (zip.file(app)) zip.file(app, (await zip.file(app).async("string")).replace(/<Company>[^<]*<\/Company>/, "<Company></Company>"));
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

function newPptx(title) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "";
  pptx.company = "";
  pptx.subject = "";
  pptx.title = title;
  return pptx;
}

async function addSlide(ctx, type, person, refs) {
  const { pptx, T, proj, group } = ctx;
  const slide = pptx.addSlide();
  ctx.n += 1;
  const X = {
    pptx, slide, T, proj, group, person, type, refs,
    n: ctx.n, total: ctx.total, label: T.SECTIONS[type], used: [],
    warn: (m) => proj.warn(`${person.name} · slide ${ctx.n} (${type}): ${m}`),
    // the photo for a slot: the one content names, else the next unused spare (see photos.js), else null.
    // A method (not an arrow) so the dry run below marks spares in its own copy of `taken`.
    ph(r) {
      const ref = photoRef(r);
      if (ref && ref.key) return ref;
      const s = (ctx.spare || []).find((x) => !this.taken.has(x.key));
      if (!s) return null;
      this.taken.add(s.key);
      return s;
    },
    taken: ctx.taken || new Set(),
  };
  if (T.prepare) await T.prepare(X);
  const variants = LAYOUTS[type], layout = variants[person.layout % variants.length];
  // Dry run first: if any text would not fit, build the slide again without its optional photos
  // (layouts ask for those with lean-aware ph()); the words always win over an extra picture.
  let misfits = 0;
  const dry = { ...X, slide: { addText() {}, addImage() {}, addShape() {}, addNotes() {} }, used: [], taken: new Set(X.taken), warn: () => { misfits += 1; }, warnPhoto: () => {} };
  await layout(dry);
  X.lean = misfits > 0;
  await T.bg(X);
  await layout(X);
  await T.chrome(X);
  await T.credits(X);
  if (person.notes && person.notes[type]) slide.addNotes(person.notes[type]);
  else {
    const sc = (person.script || []).find((s) => s.slide === type || s.type === type);
    if (sc) slide.addNotes((sc.paras || []).map((p) => (Array.isArray(p) ? p[0] : p)).join("\n\n"));
  }
}

async function build(proj, o = {}) {
  const g = proj.content;
  ensureDir(proj.outDir);
  const files = [];
  const people = o.only ? g.people.filter((p) => p.name.toLowerCase() === o.only.toLowerCase()) : g.people;
  if (o.only && !people.length) throw new Error(`No presenter named "${o.only}"`);
  if (g.mode === "one") {
    const T = makeTheme(o.style || g.style, o.palette || g.palette);
    const pptx = newPptx(g.topic);
    const ctx = { pptx, T, proj, group: g, n: 0, total: people.length * 5 + 2, taken: new Set() };
    const pools = sparePools(proj, g.people);
    for (const p of people) {
      ctx.spare = pools[g.people.indexOf(p)] || [];
      for (const type of LAYOUTS.ORDER.slice(0, 5)) await addSlide(ctx, type, p, p.refs);
    }
    ctx.spare = [];
    const host = { ...people[0], layout: 0, name: people.map((p) => p.name).join(", ") };
    await addSlide(ctx, "references", host, g.allRefs);
    await addSlide(ctx, "thanks", { ...host, slogan: g.slogan || "" }, g.allRefs);
    const out = path.join(proj.outDir, `${slug(g.deckName || g.topic)}.pptx`);
    fs.writeFileSync(out, await postProcess(await pptx.write({ outputType: "nodebuffer" })));
    files.push(out);
  } else {
    const pools = sparePools(proj, g.people);
    for (const p of people) {
      const T = makeTheme(o.style || p.style || g.style, o.palette || p.palette || g.palette);
      const pptx = newPptx(`${g.topic} — ${p.name}`);
      const ctx = { pptx, T, proj, group: g, n: 0, total: LAYOUTS.ORDER.length, spare: pools[g.people.indexOf(p)] || [], taken: new Set() };
      const person = o.layout != null ? { ...p, layout: o.layout } : p;
      for (const type of LAYOUTS.ORDER) await addSlide(ctx, type, person, p.refs);
      const out = path.join(proj.outDir, `${slug(p.name)}${o.suffix || ""}.pptx`);
      fs.writeFileSync(out, await postProcess(await pptx.write({ outputType: "nodebuffer" })));
      files.push(out);
    }
  }
  return files;
}

module.exports = { build, postProcess };
