"use strict";
// Find and download freely licensed photos from Wikimedia Commons, recording credits.
const sharp = require("sharp");
const { fs, path, ensureDir, readJson } = require("./util");

const UA = "cet-presentation-ppt-skill/0.1 (https://github.com/56107263/cet-presentation-ppt-skill)";
const strip = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const FREE = /^(CC0|CC BY(-SA)?( \d\.\d)?|Public domain|PD|Attribution|No restrictions)/i;

async function api(params) {
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  for (const [k, v] of Object.entries({ ...params, format: "json", formatversion: 2 })) u.searchParams.set(k, v);
  const r = await fetch(u, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`Wikimedia API ${r.status}`);
  return r.json();
}

function info(p) {
  const ii = (p.imageinfo || [])[0] || {}, m = ii.extmetadata || {};
  return {
    title: p.title, width: ii.width, height: ii.height, mime: ii.mime,
    license: strip(m.LicenseShortName && m.LicenseShortName.value), licenseUrl: strip(m.LicenseUrl && m.LicenseUrl.value),
    artist: strip(m.Artist && m.Artist.value), desc: strip(m.ImageDescription && m.ImageDescription.value).slice(0, 200),
    date: strip(m.DateTimeOriginal && m.DateTimeOriginal.value).slice(0, 10),
    page: ii.descriptionurl, url: ii.thumburl || ii.url,
  };
}

async function search(q, n = 12) {
  const j = await api({ action: "query", generator: "search", gsrsearch: `${q} filetype:bitmap`, gsrnamespace: 6, gsrlimit: n, prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: 800 });
  return ((j.query && j.query.pages) || []).sort((a, b) => a.index - b.index).map(info);
}

async function get(projDir, key, title, width = 2000) {
  if (!/^File:/i.test(title)) title = "File:" + title;
  const j = await api({ action: "query", titles: title, prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: width });
  const p = j.query && j.query.pages && j.query.pages[0];
  if (!p || p.missing || !p.imageinfo) throw new Error(`Not found on Wikimedia Commons: ${title}`);
  const it = info(p);
  if (!FREE.test(it.license || "")) console.warn(`! check the licence before using: "${it.license}"`);
  const r = await fetch(it.url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`download failed (${r.status}): ${it.url}`);
  const raw = Buffer.from(await r.arrayBuffer());
  const dir = ensureDir(path.join(projDir, "img", "raw"));
  const out = path.join(dir, `${key}.jpg`);
  // re-encoding drops EXIF / GPS metadata
  await sharp(raw).rotate().flatten({ background: "#ffffff" }).resize({ width, withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  const cf = path.join(projDir, "img", "credits.json");
  const credits = readJson(cf, {});
  credits[key] = { title: it.title, page: it.page, artist: it.artist, license: it.license, licenseUrl: it.licenseUrl, desc: it.desc };
  fs.writeFileSync(cf, JSON.stringify(credits, null, 2) + "\n");
  return { out, ...credits[key] };
}

module.exports = { search, get, UA };
