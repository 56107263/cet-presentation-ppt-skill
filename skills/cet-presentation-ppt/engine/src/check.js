"use strict";
// Pre-flight checks: timing, citations ↔ references, APA details, source years, photos, signposts.
const { mmss, wordCount } = require("./util");
const { plainRef, sortKey } = require("./project");
const { findPhoto } = require("./images");
const { placedRefs, sparePools } = require("./photos");

const DEFAULT_SIGNPOSTS = ["That brings me to", "It is important to note", "Critics argue", "ultimate success will depend on"];
const acronym = (s) => s.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join("");
const norm = (s) => s.toLowerCase().replace(/[^a-z一-鿿]/g, "");

// first author / group name + year of each reference
function refKey(r) {
  const t = plainRef(r);
  const m = t.match(/^(.*?)\s*\((\d{4}[a-z]?|n\.d\.)/);
  if (!m) return null;
  const who = m[1].trim();
  const first = /^[^,]+,\s*[A-Z]\./.test(who) ? who.split(",")[0].trim() : who.replace(/\.$/, "").trim();
  return { first, acr: acronym(first), year: m[2], text: t };
}

// every parenthetical or narrative citation in a string
function citesIn(s) {
  const out = [];
  String(s || "").replace(/\(([^()]*?(?:\d{4}|n\.d\.)[a-z]?)\)/g, (m, inner) => {
    for (const part of inner.split(/;\s*/)) {
      const mm = part.match(/^(?:e\.g\.,?\s*|see\s+)?(.*?),?\s*((?:\d{4}|n\.d\.)[a-z]?)$/);
      if (!mm || !/[A-Za-z]/.test(mm[1])) continue;
      let who = mm[1].trim(), m2;
      const years = [mm[2]];
      while ((m2 = who.match(/^(.*?),\s*((?:\d{4}|n\.d\.)[a-z]?)$/))) { years.unshift(m2[2]); who = m2[1].trim(); }
      years.forEach((year) => out.push({ who, year, raw: part.trim(), paren: true }));
    }
    return m;
  });
  String(s || "").replace(/([A-Z][A-Za-z’'-]+(?: et al\.| (?:and|&) [A-Z][A-Za-z’'-]+)?)\s\((\d{4})\)/g, (m, who, year) => { out.push({ who, year, raw: m, paren: false }); return m; });
  return out;
}

function matches(c, k) {
  if (String(c.year).slice(0, 4) !== String(k.year).slice(0, 4)) return false;
  if (/[a-z]$/.test(c.year) && /[a-z]$/.test(k.year) && c.year !== k.year) return false; // 2026a ≠ 2026b
  let who = c.who.replace(/\[[^\]]*\]/g, "").replace(/\s+et al\.?$/, "").split(/\s*(?:&|\band\b|,)\s*/)[0].trim();
  const abbr = (c.who.match(/\[([^\]]+)\]/) || [])[1];
  // no author: APA puts the title first, and the citation uses its first words ("Kakadu Closures Labelled," 2026)
  const short = norm(who).length >= 8 && norm(k.first).startsWith(norm(who));
  return norm(who) === norm(k.first) || who === k.acr || abbr === k.acr || (who.length <= 6 && who === k.acr) || short;
}

function collectText(p) {
  const bits = [];
  const walk = (v) => { if (v == null) return; if (typeof v === "string") bits.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (typeof v === "object") Object.values(v).forEach(walk); };
  walk([p.cover, p.solution, p.evidence, p.challenges, p.conclusion, (p.script || []).map((s) => s.paras), (p.qa || []).map((q) => q[1])]);
  return bits;
}

function run(proj) {
  const g = proj.content;
  let ok = !proj.errors.length;
  const line = (sym, msg) => console.log(`${sym} ${msg}`);
  console.log(`\nCheck · ${g.topic}`);
  const pools = sparePools(proj, g.people || []);
  for (const p of g.people || []) {
    console.log(`\n— ${p.name} —`);
    // timing
    const [lo, hi] = g.minutes;
    if (!p.script.length) line("!", "no script yet (script: [...])");
    else if (p.seconds > hi * 60) line("!", `${p.words} words ≈ ${mmss(p.seconds)} at ${g.wpm} wpm — longer than ${hi} minutes`);
    else if (p.seconds < lo * 60) line("!", `${p.words} words ≈ ${mmss(p.seconds)} at ${g.wpm} wpm — shorter than ${lo} minutes`);
    else line("✓", `${p.words} words ≈ ${mmss(p.seconds)} at ${g.wpm} wpm`);
    // citations ↔ references
    const keys = p.refs.map(refKey);
    keys.forEach((k, i) => { if (!k) { line("✗", `reference ${i + 1} has no "(Year)" after the author: ${plainRef(p.refs[i]).slice(0, 60)}…`); ok = false; } });
    const used = new Set(), missing = new Map();
    for (const t of collectText(p)) for (const c of citesIn(t)) {
      const hit = keys.findIndex((k) => k && matches(c, k));
      if (hit < 0) missing.set(c.raw, true); else used.add(hit);
      // a group author's own "and" (Department of Biodiversity, Conservation and Attractions) is part of its name
      const group = hit >= 0 && / and |,/.test(keys[hit].first) && !/^[^,]+,\s*[A-Z]\./.test(keys[hit].text) && norm(c.who.replace(/\[[^\]]*\]/g, "")) === norm(keys[hit].first);
      if (group) continue;
      if (c.paren && /\band\b/.test(c.who) && !/et al/.test(c.who)) line("!", `APA: use “&” inside brackets: (${c.raw})`);
      if (!c.paren && /&/.test(c.who)) line("!", `APA: use “and” in a sentence: ${c.raw}`);
      if ((c.who.match(/,/g) || []).length >= 1 && !/et al|\[/.test(c.who) && /,.*(&|and)/.test(c.who)) line("!", `APA: three or more authors → “et al.”: (${c.raw})`);
    }
    if (missing.size) { ok = false; [...missing.keys()].forEach((m) => line("✗", `citation with no matching reference: (${m})`)); }
    else line("✓", "every citation has a reference");
    keys.forEach((k, i) => { if (k && !used.has(i)) line("!", `reference never cited: ${k.first} (${k.year})`); });
    // years
    keys.forEach((k) => { if (k && (k.year === "n.d." || parseInt(k.year, 10) < g.year - g.recentYears)) line("!", `old or undated source: ${k.first} (${k.year}) — find a more recent one if you can`); });
    const sorted = [...p.refs].map(sortKey);
    if (sorted.join("\n") !== [...sorted].sort((a, b) => a.localeCompare(b)).join("\n")) line("!", "reference list is not in A→Z order");
    // italics present in references
    p.refs.forEach((r) => { if (!Array.isArray(r) || r.length < 2 || !r[1]) line("!", `reference has no italic part ([roman, italic, roman]): ${plainRef(r).slice(0, 50)}…`); });
    // photos
    const keysUsed = new Set();
    const addPh = (x) => { if (!x) return; const k = typeof x === "string" ? x : Array.isArray(x) ? x[0] : x.key; if (k) keysUsed.add(k); };
    (p.cover.photos || []).forEach(addPh); addPh(p.solution.photo); (p.evidence.cases || []).forEach((c) => addPh(c.photo)); addPh(p.challenges.photo); (p.conclusion.photos || []).forEach(addPh); ((p.thanks || {}).photos || []).forEach(addPh); (p.photos || []).forEach(addPh);
    const noFile = [...keysUsed].filter((k) => !findPhoto(proj, k)), noCredit = [...keysUsed].filter((k) => findPhoto(proj, k) && !proj.credits[k]);
    if (noFile.length) line("!", `photos missing in img/raw/: ${noFile.join(", ")} (placeholders will show)`);
    if (noCredit.length) line("!", `photos without a credit in img/credits.json: ${noCredit.join(", ")}`);
    if (!noFile.length && !noCredit.length && keysUsed.size) line("✓", `${keysUsed.size} photos, all credited`);
    // enough photos for a photo on every slide: cover 2, solution 1, one per evidence case, challenges 1, conclusion 1, thank you 1
    const spare = (pools[g.people.indexOf(p)] || []).length, have = new Set(placedRefs(p).map((r) => r.key)).size + spare;
    const want = 6 + Math.max(2, (p.evidence.cases || []).length);
    if (have < want) line("!", `${have} different photos — about ${want} gives every slide its own photo (cover 2, solution 1, 1 per evidence case, challenges 1, conclusion 1, thank you 1). Download more into img/raw/: ones no slide names fill the empty photo spots.`);
    else if (spare) line("✓", `${spare} spare photo${spare > 1 ? "s" : ""} in img/raw/ fill photo spots that content.js leaves empty`);
    // signposts, slogan, idea
    const script = (p.script || []).flatMap((s) => (s.paras || []).map((x) => (Array.isArray(x) ? x[0] : x))).join(" ");
    if (script) {
      const sp = (g.signposts || DEFAULT_SIGNPOSTS).filter((s) => !script.toLowerCase().includes(s.toLowerCase()));
      if (sp.length) line("!", `signposts not found in the script: ${sp.map((s) => `“${s}”`).join(", ")}`);
      if (p.slogan && !script.toLowerCase().includes(p.slogan.toLowerCase().replace(/[.!]$/, ""))) line("!", "the slogan is not said in the script");
      const zhMissing = (p.script || []).filter((s) => !s.zh || (Array.isArray(s.zh) && s.zh.length < (s.paras || []).length)).length;
      if (zhMissing) line("!", `${zhMissing} script block(s) missing Chinese meaning (zh)`);
    }
    if (!p.slogan) line("!", "no slogan");
    if (!p.idea) line("!", "no new idea");
  }
  if (proj.warnings.length) line("!", `${proj.warnings.length} layout warning(s) from the last build (see below)`);
  console.log(ok ? "\n✓ check passed" : "\n✗ check found problems");
  return ok;
}

module.exports = { run, citesIn, refKey, matches };
