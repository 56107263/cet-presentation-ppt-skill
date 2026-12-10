"use strict";
// Word files: one "script + cue card" per presenter, and one summary for the group.
const docx = require("docx");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, ShadingType, HeadingLevel } = docx;
const { fs, path, ensureDir, slug, wordCount, mmss, blankCore } = require("./util");
const JSZip = require("jszip");
const { plainRef } = require("./project");

const ZH = process.platform === "darwin" ? "PingFang SC" : "Microsoft YaHei";
const EN = "Cambria";
const font = (f = EN) => ({ ascii: f, hAnsi: f, eastAsia: ZH, cs: f });
const W = 9026; // A4 text width in twips (1-inch margins)
const CUE_W = 3150;

const run = (text, o = {}) => new TextRun({ text, font: font(o.font), size: (o.size || 11) * 2, bold: o.bold, italics: o.italic, color: o.color });
const para = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [run(children, o)], spacing: { after: o.after ?? 120, before: o.before || 0, line: o.line || 276 }, alignment: o.align, indent: o.indent, heading: o.heading, keepNext: o.keepNext });
const h = (text, level = 1) => para([run(text, { size: level === 1 ? 18 : 14, bold: true, color: level === 1 ? "17402A" : "222222" })], { before: level === 1 ? 0 : 240, after: 120, keepNext: true });
const border = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
const borders = { top: border, bottom: border, left: border, right: border };
const cell = (children, o = {}) => new TableCell({ children: children.length ? children : [para("")], width: { size: o.w || W, type: WidthType.DXA }, columnSpan: o.span, borders, shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined, margins: { top: 80, bottom: 80, left: 120, right: 120 } });
const table = (rows, widths) => new Table({ rows, width: { size: W, type: WidthType.DXA }, columnWidths: widths });
const simpleTable = (head, rows, widths) => table([
  new TableRow({ tableHeader: true, children: head.map((t, i) => cell([para([run(t, { bold: true, size: 10 })], { after: 0 })], { w: widths[i], fill: "E3F0E6" })) }),
  ...rows.map((r) => new TableRow({ children: r.map((t, i) => cell([para([run(String(t ?? ""), { size: 10 })], { after: 0 })], { w: widths[i] })) })),
], widths);

// APA reference paragraph: [roman, italic, roman] with a 0.5-inch hanging indent
const refPara = (r) => para((Array.isArray(r) ? r : [r]).map((t, k) => run(t, { italic: k === 1, size: 11 })), { indent: { left: 720, hanging: 720 }, after: 120 });
const paraText = (p) => (Array.isArray(p) ? p[0] : p);

function personDoc(g, p) {
  const total = p.words, secs = p.seconds;
  const [lo, hi] = g.minutes;
  const kids = [
    h(`${p.name} — script & cue card`),
    para([run(`${g.topic}`, { bold: true }), run(g.question ? `  ·  ${g.question}` : "", { color: "555555" })]),
    para([run(`${total} words  ·  about ${mmss(secs)} at ${g.wpm} words per minute  ·  target ${lo}–${hi} minutes`, { size: 10, color: secs > hi * 60 || secs < lo * 60 ? "B00020" : "2E7D4F", bold: true })]),
    para([run("Left: cue card (glance at it). Right: what you say, with the Chinese meaning under each paragraph.  左栏是提示卡，右栏是英文讲稿，每段下面是中文意思。", { size: 9, color: "666666" })], { after: 200 }),
  ];
  const rows = [];
  (p.script || []).forEach((s, i) => {
    const w = (s.paras || []).reduce((n, x) => n + wordCount(paraText(x)), 0);
    rows.push(new TableRow({ cantSplit: true, children: [cell([para([run(`${i + 1}. ${s.title || s.slide}`, { bold: true, size: 12, color: "FFFFFF" }), run(`   ${w} words · ${mmss((w / g.wpm) * 60)}`, { size: 9, color: "E3F0E6" })], { after: 0 })], { span: 2, fill: "2E7D4F" })] }));
    const cues = (s.cue || []).map((c) => para([run(/^[◆»·①-⑨]/.test(c) ? c : `◆ ${c}`, { size: 11, bold: true })], { after: 80 }));
    const zh = Array.isArray(s.zh) ? s.zh : s.zh ? [s.zh] : [];
    const right = [];
    (s.paras || []).forEach((x, k) => {
      right.push(para([run(paraText(x), { size: 12 })], { after: 60, line: 300 }));
      if (zh[k]) right.push(para([run(zh[k], { size: 10, color: "666666" })], { after: 160 }));
    });
    if (zh.length > (s.paras || []).length) zh.slice((s.paras || []).length).forEach((z) => right.push(para([run(z, { size: 10, color: "666666" })])));
    rows.push(new TableRow({ children: [cell(cues, { w: CUE_W, fill: "F4F8F5" }), cell(right, { w: W - CUE_W })] }));
  });
  if (rows.length) kids.push(table(rows, [CUE_W, W - CUE_W]));
  if (p.pron && p.pron.length) { kids.push(h("Pronunciation  发音", 2)); kids.push(simpleTable(["Word", "Say it like"], p.pron, [3500, W - 3500])); }
  if (p.qa && p.qa.length) {
    kids.push(h("Possible questions  可能被问到的问题", 2));
    p.qa.forEach(([q, a]) => { kids.push(para([run("Q: ", { bold: true }), run(q, { bold: true })], { after: 40, keepNext: true })); kids.push(para([run("A: ", { bold: true, color: "2E7D4F" }), run(a)], { after: 160 })); });
  }
  kids.push(h("References", 2));
  p.refs.forEach((r) => kids.push(refPara(r)));
  return kids;
}

function summaryDoc(proj) {
  const g = proj.content;
  const yearOf = (r) => { const m = plainRef(r).match(/\((\d{4})/); return m ? Number(m[1]) : null; };
  const kids = [
    h(`${g.topic} — summary`),
    para([run(g.question || "", { italic: true, color: "555555" })]),
    h("Presenters  分工与时长", 2),
    simpleTable(["Presenter", "Strategy", "Slogan", "New idea", "Words", "Time"], g.people.map((p) => [p.name, p.strategy || "", p.slogan || "", p.idea || "", p.words, mmss(p.seconds)]), [1200, 1700, 1800, 2526, 900, 900]),
  ];
  for (const p of g.people) {
    kids.push(h(`${p.name}: structure  结构`, 2));
    kids.push(simpleTable(["Slide", "Section", "Main point"], [
      ["1", "Context & problem", p.cover.title],
      ["2", "Solution  (That brings me to…)", p.solution.title],
      ["3", "Benefits / evidence", p.evidence.title],
      ["4", "Challenges  (It is important to note… / Critics argue…)", p.challenges.title],
      ["5", "Conclusion  (…ultimate success will depend on…)", p.conclusion.thesis],
      ["6", "References", `${p.refs.length} sources`],
    ], [700, 3300, W - 4000]));
    if (p.facts && p.facts.length) { kids.push(para([run("Facts used  用到的事实", { bold: true })], { before: 160, keepNext: true })); kids.push(simpleTable(["Fact", "Source"], p.facts, [6300, W - 6300])); }
  }
  kids.push(h("Source years  来源年份", 2));
  kids.push(simpleTable(["Reference", "Year", "Recent?"], g.allRefs.map((r) => { const y = yearOf(r); return [plainRef(r).slice(0, 90) + (plainRef(r).length > 90 ? "…" : ""), y || "n.d.", y && y >= g.year - g.recentYears ? "yes" : "CHECK"]; }), [6600, 1000, W - 7600]));
  kids.push(h("APA 7 reminders  APA 格式提醒", 2));
  [
    "In-text: (Author, Year). Two authors: (Brown & Shteyman, 2025) in brackets, “Brown and Shteyman (2025)” in a sentence. Three or more: (Fan et al., 2025).",
    "Group authors: write the full name the first time with the short form in square brackets — (Australian Bureau of Statistics [ABS], 2025) — then (ABS, 2025).",
    "Reference list: A→Z by first author, hanging indent 0.5 inch, double-check every URL opens.",
    "Italics: journal name and volume; titles of reports, web pages and media releases; magazine or newspaper names.",
  ].forEach((t) => kids.push(para([run("• " + t, { size: 10 })], { after: 60 })));
  kids.push(h("All references", 2));
  g.allRefs.forEach((r) => kids.push(refPara(r)));
  const cr = Object.entries(proj.credits || {});
  if (cr.length) {
    kids.push(h("Photo credits  图片来源", 2));
    kids.push(simpleTable(["Key", "Author", "Licence", "Source"], cr.map(([k, c]) => [k, c.artist || "", c.license || "", c.page || ""]), [1300, 2200, 1500, W - 5000]));
  }
  return kids;
}

async function write(file, children) {
  const doc = new Document({
    creator: "", lastModifiedBy: "", title: path.basename(file, ".docx"),
    styles: { default: { document: { run: { font: font(), size: 22 } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1440, right: 1440 } } }, children }],
  });
  // empty the author fields (the docx library fills in a default name when they are blank)
  const zip = await JSZip.loadAsync(await Packer.toBuffer(doc));
  zip.file("docProps/core.xml", blankCore(await zip.file("docProps/core.xml").async("string")));
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  return file;
}

async function build(proj, o = {}) {
  const g = proj.content;
  ensureDir(proj.outDir);
  const files = [];
  for (const p of g.people) {
    if (o.only && p.name.toLowerCase() !== o.only.toLowerCase()) continue;
    files.push(await write(path.join(proj.outDir, `${slug(p.name)} - script and cue card.docx`), personDoc(g, p)));
  }
  if (!o.only) files.push(await write(path.join(proj.outDir, `${slug(g.deckName || g.topic)} - summary.docx`), summaryDoc(proj)));
  return files;
}

module.exports = { build };
