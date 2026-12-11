"use strict";
// Previews with Microsoft Office (nothing else to install):
//   .pptx → one PNG per slide + sheet.png (all slides on one page) + a PDF   (PowerPoint)
//   .docx → a PDF                                                            (Word)
// Windows drives Office through PowerShell (COM); macOS through AppleScript (osascript).
// Office is closed again afterwards only if it was not already open, so your own files are never touched.
const { spawnSync } = require("child_process");
const os = require("os");
const sharp = require("sharp");
const { fs, path, ensureDir } = require("./util");

const WIN = process.platform === "win32", MAC = process.platform === "darwin";

function hasApp(app) { // app: "PowerPoint" | "Word"
  if (WIN) return spawnSync("reg", ["query", `HKCR\\${app}.Application`], { stdio: "ignore", windowsHide: true }).status === 0;
  if (MAC) return [`/Applications/Microsoft ${app}.app`, path.join(os.homedir(), `Applications/Microsoft ${app}.app`)].some((p) => fs.existsSync(p));
  return false;
}

const PS_PPT = `param([string]$In, [string]$Dir, [string]$Pdf, [int]$W, [int]$H)
$ErrorActionPreference = 'Stop'
$app = New-Object -ComObject PowerPoint.Application
$before = $app.Presentations.Count
$p = $app.Presentations.Open($In, -1, 0, 0)
try {
  $i = 0
  foreach ($s in $p.Slides) { $i++; $s.Export((Join-Path $Dir ('slide-{0:D2}.png' -f $i)), 'PNG', $W, $H) }
  $p.SaveCopyAs($Pdf, 32)
  Write-Output $i
} finally {
  $p.Close()
  if ($before -eq 0 -and $app.Presentations.Count -eq 0) { $app.Quit() }
}`;
const PS_WORD = `param([string]$In, [string]$Pdf)
$ErrorActionPreference = 'Stop'
$app = New-Object -ComObject Word.Application
$before = $app.Documents.Count
$app.DisplayAlerts = 0
$d = $app.Documents.Open($In, $false, $true, $false)
try { $d.ExportAsFixedFormat($Pdf, 17) } finally {
  $d.Close(0)
  if ($before -eq 0 -and $app.Documents.Count -eq 0) { $app.Quit() }
}`;
const AS_PPT = `on run argv
  set {inPath, outDir, pdfPath} to argv
  set wasRunning to application "Microsoft PowerPoint" is running
  tell application "Microsoft PowerPoint"
    open (POSIX file inPath)
    set p to active presentation
    save p in (POSIX file outDir) as save as PNG
    save p in (POSIX file pdfPath) as save as PDF
    close p saving no
    if not wasRunning then quit
  end tell
end run`;
const AS_WORD = `on run argv
  set {inPath, pdfPath} to argv
  set wasRunning to application "Microsoft Word" is running
  tell application "Microsoft Word"
    open (POSIX file inPath)
    set d to active document
    save as d file name pdfPath file format format PDF
    close d saving no
    if not wasRunning then quit
  end tell
end run`;

function runScript(kind, code, args) {
  const tmp = path.join(os.tmpdir(), `cetppt-render-${process.pid}.${WIN ? "ps1" : "applescript"}`);
  fs.writeFileSync(tmp, WIN ? "﻿" + code : code, "utf8");
  try {
    const r = WIN
      ? spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", tmp, ...args], { encoding: "utf8", timeout: 300000, windowsHide: true })
      : spawnSync("osascript", [tmp, ...args], { encoding: "utf8", timeout: 300000 });
    if (r.status !== 0) throw new Error(`${kind} could not export: ${(r.stderr || r.error || "").toString().trim().split(/\r?\n/).slice(-3).join(" ")}`);
    return r.stdout.trim();
  } finally { fs.rmSync(tmp, { force: true }); }
}

function need(app) {
  if (hasApp(app)) return;
  throw new Error(WIN || MAC
    ? `Microsoft ${app} not found. Previews use ${app}; open the file yourself to look at it.`
    : `Previews need Microsoft ${app} (Windows or macOS). Copy the file to a computer with Office to look at it.`);
}

// macOS writes "Slide1.png …" into a folder; give them the same names as on Windows
function tidyPngs(dir) {
  const found = [];
  const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.png$/i.test(f) && f !== "sheet.png") found.push(p); } };
  walk(dir);
  const num = (p) => Number((path.basename(p).match(/(\d+)\D*$/) || [0, 0])[1]);
  found.sort((a, b) => num(a) - num(b));
  return found.map((p, i) => { const to = path.join(dir, `slide-${String(i + 1).padStart(2, "0")}.png`); if (p !== to) fs.renameSync(p, to); return to; });
}

async function contactSheet(files, out) {
  const tw = 560, meta = await sharp(files[0]).metadata(), th = Math.round(tw * meta.height / meta.width), pad = 16, cols = 3;
  const rows = Math.ceil(files.length / cols), comp = [];
  for (let i = 0; i < files.length; i++) {
    const x = pad + (i % cols) * (tw + pad), y = pad + Math.floor(i / cols) * (th + pad + 22);
    comp.push({ input: await sharp(files[i]).resize(tw, th).toBuffer(), left: x, top: y });
    comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><text x="0" y="15" font-family="Arial" font-size="14" fill="#333">${i + 1}</text></svg>`), left: x, top: y + th + 2 });
  }
  await sharp({ create: { width: cols * (tw + pad) + pad, height: rows * (th + pad + 22) + pad, channels: 3, background: "#E9E9E9" } }).composite(comp).png().toFile(out);
  return out;
}

async function deckPreview(pptx, o = {}) {
  need("PowerPoint");
  pptx = path.resolve(pptx); // Office automation on Windows rejects forward slashes
  const dir = path.join(path.dirname(pptx), "preview", path.basename(pptx).replace(/\.pptx$/i, ""));
  fs.rmSync(dir, { recursive: true, force: true });
  ensureDir(dir);
  const pdf = pptx.replace(/\.pptx$/i, ".pdf");
  const W = o.width || 1600, H = Math.round(W * 9 / 16);
  if (WIN) runScript("PowerPoint", PS_PPT, [pptx, dir, pdf, String(W), String(H)]);
  else runScript("PowerPoint", AS_PPT, [pptx, dir, pdf]);
  const files = tidyPngs(dir);
  if (!files.length) throw new Error("PowerPoint did not write any slide images for " + pptx);
  const sheet = await contactSheet(files, path.join(dir, "sheet.png"));
  return { files, sheet, pdf };
}

function docPdf(docx) {
  need("Word");
  docx = path.resolve(docx);
  const pdf = docx.replace(/\.docx$/i, ".pdf");
  runScript("Word", WIN ? PS_WORD : AS_WORD, [docx, pdf]);
  return pdf;
}

async function run(target, o = {}) {
  target = path.resolve(target);
  const files = fs.statSync(target).isDirectory()
    ? fs.readdirSync(path.join(target, "out")).filter((f) => /\.(pptx|docx)$/i.test(f) && !f.startsWith("~$")).map((f) => path.join(target, "out", f))
    : [target];
  if (!files.length) throw new Error("No .pptx or .docx found. Run build first.");
  const rel = (p) => path.relative(process.cwd(), p);
  for (const f of files) {
    if (/\.pptx$/i.test(f)) {
      const r = await deckPreview(f, o);
      console.log(`✓ ${rel(r.pdf)}\n✓ ${r.files.length} slide images + ${rel(r.sheet)}`);
    } else if (!o.slidesOnly && !o["slides-only"]) console.log(`✓ ${rel(docPdf(f))}`);
  }
}

module.exports = { run, hasApp, deckPreview, docPdf, contactSheet };
