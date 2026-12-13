"use strict";
// Load a talk folder: content.js (or content.json) + img/raw/*.jpg + img/credits.json
const { fs, path, readJson, wordCount } = require("./util");
const { styleName, STYLES } = require("./themes");

function plainRef(r) { return (Array.isArray(r) ? r.join("") : String(r)).trim(); }
// A→Z by author; for the same author, "(n.d.)" comes before dated works (APA 7), so it sorts as year 0000
const sortKey = (r) => plainRef(r).replace(/^[^A-Za-z0-9一-鿿]+/, "").replace(/\(n\.d\./g, "(0000").toLowerCase();

function load(dir) {
  dir = path.resolve(dir);
  const file = ["content.js", "content.json"].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
  if (!file) throw new Error(`No content.js or content.json in ${dir}\nCreate one with:  node bin/cetppt.js new "${dir}"`);
  let content;
  if (file.endsWith(".json")) content = JSON.parse(fs.readFileSync(file, "utf8"));
  else { delete require.cache[require.resolve(file)]; content = require(file); }

  const proj = {
    dir, file, content,
    imgDir: path.join(dir, "img", "raw"),
    outDir: path.join(dir, "out"),
    credits: readJson(path.join(dir, "img", "credits.json"), {}),
    warnings: [],
    errors: [],
    warn(msg) { if (!this.warnings.includes(msg)) this.warnings.push(msg); },
  };
  normalise(proj);
  return proj;
}

function req(proj, obj, keys, where) {
  for (const k of keys) {
    const v = k.split(".").reduce((o, kk) => (o == null ? o : o[kk]), obj);
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) proj.errors.push(`${where}: missing "${k}"`);
  }
}

function normalise(proj) {
  const g = proj.content;
  g.style = g.style || "broadsheet";
  if (!styleName(g.style)) proj.errors.push(`style "${g.style}" is not one of: ${Object.entries(STYLES).map(([k, m]) => m.letter ? `${k} (${m.letter.toUpperCase()})` : k).join(", ")}`);
  g.palette = g.palette || "green";
  g.wpm = g.wpm || 145;
  g.minutes = g.minutes || [2, 3];
  g.mode = g.mode || "each"; // each = one deck per presenter; one = one shared deck
  g.year = g.year || new Date().getFullYear();
  g.recentYears = g.recentYears || 5;
  req(proj, g, ["topic", "people"], "content");
  (g.people || []).forEach((p, i) => {
    const who = `people[${i}] ${p.name || ""}`.trim();
    req(proj, p, ["name", "cover.title", "cover.stats", "solution.title", "solution.points", "evidence.title", "evidence.cases", "challenges.title", "challenges.limitation", "challenges.critic", "challenges.barrier", "conclusion.thesis", "conclusion.conditions", "refs"], who);
    p.layout = p.layout ?? i % 4;
    p.cover = p.cover || {}; p.cover.photos = p.cover.photos || []; p.cover.stats = p.cover.stats || [];
    p.solution = p.solution || {}; p.solution.points = p.solution.points || [];
    p.evidence = p.evidence || {}; p.evidence.cases = p.evidence.cases || [];
    p.challenges = p.challenges || {};
    p.conclusion = p.conclusion || {}; p.conclusion.conditions = p.conclusion.conditions || []; p.conclusion.photos = p.conclusion.photos || []; // empty spots take spare photos (photos.js)
    p.refs = (p.refs || []).slice().sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
    p.script = p.script || [];
    p.words = p.script.reduce((n, s) => n + (s.paras || []).reduce((m, para) => m + wordCount(Array.isArray(para) ? para[0] : para), 0), 0);
    p.seconds = (p.words / g.wpm) * 60;
  });
  // shared reference list for mode "one" and for the summary document
  const seen = new Map();
  for (const p of g.people || []) for (const r of p.refs) seen.set(plainRef(r), r);
  g.allRefs = [...seen.values()].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
}

module.exports = { load, plainRef, sortKey };
