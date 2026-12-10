"use strict";
// style × palette → theme object
const PALETTES = {
  green: { accent: "2E7D4F", deep: "17402A", soft: "E3F0E6", accent2: "E0A43A" },
  ocean: { accent: "1F6FA8", deep: "123A5C", soft: "E2EEF7", accent2: "E07A3A" },
  clay: { accent: "B5562F", deep: "5A2A17", soft: "F6E6DC", accent2: "3F7F7A" },
  plum: { accent: "7A3E7A", deep: "3D1F3D", soft: "F1E4F0", accent2: "D9A441" },
};
// order = letters in the docs: F (default) B C D E G H I J K L M N O
const STYLES = {
  broadsheet: require("./broadsheet"),
  lab: require("./lab"),
  editorial: require("./editorial"),
  swiss: require("./swiss"),
  blueprint: require("./blueprint"),
  riso: require("./riso"),
  bento: require("./bento"),
  gallery: require("./gallery"),
  cinema: require("./cinema"),
  glass: require("./glass"),
  comic: require("./comic"),
  bauhaus: require("./bauhaus"),
  zen: require("./zen"),
  report: require("./report"),
};
// letters and names used in the docs and in the user's own words (F 报纸 / B 实验台卡片 / …)
const ALIAS = { f: "broadsheet", b: "lab", c: "editorial", d: "swiss", "报纸": "broadsheet", newspaper: "broadsheet", "实验台": "lab", "实验台卡片": "lab", "杂志": "editorial", magazine: "editorial", "瑞士": "swiss", "瑞士网格": "swiss" };
for (const [k, m] of Object.entries(STYLES)) for (const a of [m.letter, ...(m.aliases || [])].filter(Boolean)) ALIAS[a] = k;
const BUILTIN = Object.keys(STYLES); // the styles that ship with the skill (shown in the gallery)
// extra style files dropped into this folder (module.exports = (palette) => theme; optional .letter / .aliases) load automatically
for (const f of require("fs").readdirSync(__dirname)) {
  const k = f.replace(/\.js$/, "");
  if (!f.endsWith(".js") || STYLES[k] || ["base", "index"].includes(k)) continue;
  try { const m = require("./" + f); if (typeof m !== "function") continue; STYLES[k] = m; for (const a of [m.letter, ...(m.aliases || [])].filter(Boolean)) ALIAS[a] = k; } catch { /* skip */ }
}

function styleName(s) { const k = String(s || "broadsheet").trim().toLowerCase(); const n = STYLES[k] ? k : ALIAS[k]; return n && STYLES[n] ? n : null; }

function makeTheme(style, palette) {
  const name = styleName(style);
  if (!name) throw new Error(`Unknown style "${style}". Use one of: ${Object.keys(STYLES).join(", ")}`);
  let P = PALETTES[palette || "green"];
  if (!P && palette && typeof palette === "object") P = { ...PALETTES.green, ...palette };
  if (!P) throw new Error(`Unknown palette "${palette}". Use one of: ${Object.keys(PALETTES).join(", ")} (or an object with accent/deep/soft/accent2 hex colours)`);
  return STYLES[name](P);
}

module.exports = { makeTheme, PALETTES, STYLES, BUILTIN, styleName };
