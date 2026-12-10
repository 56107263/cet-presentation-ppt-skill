#!/usr/bin/env node
// Privacy scan: run before every commit (see .githooks/pre-commit) or by hand:
//   node scripts/privacy-scan.js            # scan every tracked + untracked (not ignored) file
//   node scripts/privacy-scan.js --staged   # scan only files staged for commit
//
// Built-in checks (generic, safe to publish):
//   - e-mail addresses (except *@users.noreply.github.com, *@example.com, noreply@anthropic.com)
//   - personal folders such as C:\Users\<name>\ or /Users/<name>/, and absolute paths on other drives
//   - mainland China mobile numbers
//   - author / company fields inside .pptx / .docx (docProps) that are not empty or whitelisted
//   - EXIF blocks inside JPEG files
// Private checks: extra words you never want to publish (real names, IDs, course codes…).
//   Put them one per line in  .git/info/privacy-denylist.txt  — that file lives inside .git,
//   so it is never committed. Lines starting with # are comments; matching is case-insensitive.
"use strict";
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = execSync("git rev-parse --show-toplevel", { encoding: "utf8" }).trim();
const staged = process.argv.includes("--staged");
const list = (cmd) => execSync(cmd, { cwd: ROOT, encoding: "utf8" }).split("\n").map((s) => s.trim()).filter(Boolean);
const files = staged
  ? list("git diff --cached --name-only --diff-filter=ACMR")
  : [...new Set([...list("git ls-files"), ...list("git ls-files --others --exclude-standard")])];

const denyFile = path.join(ROOT, ".git", "info", "privacy-denylist.txt");
const deny = fs.existsSync(denyFile)
  ? fs.readFileSync(denyFile, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"))
  : [];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// local-only list of exact phrases that are allowed even though they contain a private word
const allowFile = path.join(ROOT, ".git", "info", "privacy-allowlist.txt");
const allow = fs.existsSync(allowFile)
  ? fs.readFileSync(allowFile, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"))
  : [];
const allowRe = allow.length ? new RegExp(allow.map(esc).join("|"), "giu") : null;
const unallowed = (s) => (allowRe ? s.replace(allowRe, " ") : s);
const wordsRe = (list) => (list.length ? new RegExp(`(^|[^\\p{L}\\p{N}])(${list.map(esc).join("|")})(?=$|[^\\p{L}\\p{N}])`, "iu") : null);
const denyRe = wordsRe(deny);
// inside binary files short words match random bytes, so only look for the longer ones there
const denyBinRe = wordsRe(deny.filter((w) => w.length >= 6));

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const EMAIL_OK = /(@users\.noreply\.github\.com|@example\.(com|org)|^noreply@anthropic\.com)$/i;
const CHECKS = [
  ["personal folder", /\b[A-Za-z]:\\Users\\(?!Public\\|<)[^\\\s"'`]+|\/Users\/(?!Shared\/|<|\$)[A-Za-z0-9._-]+\/|\/home\/(?!runner\/|<|\$)[a-z0-9._-]+\//],
  ["drive path", /(^|[\s"'`(=])[D-Zd-z]:[\\/][^\s"'`)]*/],
  ["CN mobile number", /(^|\D)1[3-9]\d{9}(?!\d)/],
];
const TEXT_EXT = /\.(md|txt|js|mjs|cjs|json|ya?ml|py|sh|html|css|svg|xml|toml|ini|cfg|gitignore|gitattributes)$|(^|\/)[^.\/]+$/i;
const SKIP = /(^|\/)(node_modules|\.cache)\//;
const SELF = "scripts/privacy-scan.js";

const problems = [];
const report = (f, line, what, text) => problems.push(`${f}${line ? ":" + line : ""}  [${what}]  ${String(text).trim().slice(0, 120)}`);

function scanText(f, txt, origin = "") {
  txt.split(/\r?\n/).forEach((ln, i) => {
    const where = origin ? `${origin}` : i + 1;
    for (const m of ln.match(EMAIL) || []) if (!EMAIL_OK.test(m)) report(f, where, "e-mail", m);
    if (f !== SELF) for (const [what, re] of CHECKS) if (re.test(ln)) report(f, where, what, ln);
    const rest = unallowed(ln);
    if (denyRe && denyRe.test(rest)) report(f, where, "private word", rest.match(denyRe)[2]);
  });
}

// minimal zip reader (central directory) so this script needs no npm packages
function unzip(buf) {
  const out = {};
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) return out;
  let p = buf.readUInt32LE(eocd + 16);
  const n = buf.readUInt16LE(eocd + 10);
  for (let k = 0; k < n; k++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nlen).toString("utf8");
    const lnlen = buf.readUInt16LE(off + 26), lelen = buf.readUInt16LE(off + 28);
    const data = buf.slice(off + 30 + lnlen + lelen, off + 30 + lnlen + lelen + csize);
    if (/^docProps\/|\.xml$|\.rels$/.test(name)) {
      try { out[name] = (method === 8 ? zlib.inflateRawSync(data) : data).toString("utf8"); } catch { /* ignore */ }
    }
    p += 46 + nlen + elen + clen;
  }
  return out;
}

for (const f of files) {
  if (SKIP.test(f)) continue;
  const abs = path.join(ROOT, f);
  if (!fs.existsSync(abs) || fs.statSync(abs).isDirectory()) continue;
  const buf = fs.readFileSync(abs);
  if (/\.(pptx|docx|xlsx)$/i.test(f)) {
    const parts = unzip(buf);
    for (const [name, xml] of Object.entries(parts)) {
      if (/^docProps\//.test(name)) {
        for (const tag of ["dc:creator", "cp:lastModifiedBy", "Company", "Manager"]) {
          const m = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
          if (m && m[1].trim() && !/^(Better call Saul|Example|Alex|Sam|Mia|Kai|python-docx|PptxGenJS)$/i.test(m[1].trim())) report(f, name, `metadata ${tag}`, m[1]);
        }
      }
      scanText(f, xml.replace(/<[^>]+>/g, " "), name);
    }
  } else if (/\.(jpe?g)$/i.test(f)) {
    if (buf.includes(Buffer.from("Exif\0\0"))) report(f, 0, "EXIF block", "strip with: node skills/cet-presentation-ppt/engine/bin/cetppt.js scrub <file>");
    if (denyBinRe && denyBinRe.test(buf.toString("latin1"))) report(f, 0, "private word in image bytes", buf.toString("latin1").match(denyBinRe)[2]);
  } else if (/\.(png|pdf|gif|webp|ttf|otf|woff2?)$/i.test(f)) {
    if (denyBinRe && denyBinRe.test(buf.toString("latin1"))) report(f, 0, "private word in file bytes", buf.toString("latin1").match(denyBinRe)[2]);
  } else if (TEXT_EXT.test(f) && buf.length < 5e6) {
    scanText(f, buf.toString("utf8"));
  }
}

if (problems.length) {
  console.error(`\nprivacy-scan: ${problems.length} problem(s) — commit blocked\n`);
  for (const p of problems) console.error("  " + p);
  console.error("\nFix them (or, if a hit is a false alarm, reword it) and try again.\n");
  process.exit(1);
}
console.log(`privacy-scan: ${files.length} file(s) clean${deny.length ? ` (${deny.length} private words checked)` : " (no private word list found)"}`);
