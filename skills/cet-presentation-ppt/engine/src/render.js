"use strict";
// .pptx → PDF (LibreOffice, headless) → PNG per slide + one contact sheet (Python + pypdfium2).
// Works on Windows, macOS and Linux. Set SOFFICE=/path/to/soffice if LibreOffice is somewhere unusual.
const { execFileSync, spawnSync } = require("child_process");
const os = require("os");
const { fs, path, ensureDir } = require("./util");

function findSoffice() {
  const c = [process.env.SOFFICE];
  if (process.platform === "win32") {
    for (const base of [process.env.ProgramFiles, process.env["ProgramFiles(x86)"]]) if (base) c.push(path.join(base, "LibreOffice", "program", "soffice.exe"));
    for (const d of "CDEFG") c.push(`${d}:\\Program Files\\LibreOffice\\program\\soffice.exe`, `${d}:\\LibreOffice\\program\\soffice.exe`);
  } else if (process.platform === "darwin") {
    c.push("/Applications/LibreOffice.app/Contents/MacOS/soffice", path.join(os.homedir(), "Applications/LibreOffice.app/Contents/MacOS/soffice"));
  } else c.push("/usr/bin/soffice", "/usr/local/bin/soffice", "/snap/bin/libreoffice");
  for (const p of c) if (p && fs.existsSync(p)) return p;
  const which = spawnSync(process.platform === "win32" ? "where" : "which", ["soffice"], { encoding: "utf8" });
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim().split(/\r?\n/)[0];
  return null;
}

function findPython() {
  for (const p of process.platform === "win32" ? ["python", "py"] : ["python3", "python"]) {
    const r = spawnSync(p, ["-c", "import pypdfium2, PIL; print('ok')"], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.includes("ok")) return p;
  }
  return null;
}

function toPdf(pptx, outDir) {
  const soffice = findSoffice();
  if (!soffice) throw new Error("LibreOffice not found. Install it from https://www.libreoffice.org (or set SOFFICE=/path/to/soffice), then try again.");
  // a private profile folder avoids clashing with an open LibreOffice window
  const profile = ensureDir(path.join(os.tmpdir(), "cetppt-lo-profile"));
  const url = "file:///" + profile.replace(/\\/g, "/").replace(/^\//, "");
  execFileSync(soffice, [`-env:UserInstallation=${url}`, "--headless", "--convert-to", "pdf", "--outdir", outDir, pptx], { stdio: "ignore", timeout: 240000 });
  const pdf = path.join(outDir, path.basename(pptx).replace(/\.(pptx|docx)$/i, ".pdf"));
  if (!fs.existsSync(pdf)) throw new Error("LibreOffice did not produce a PDF for " + pptx);
  return pdf;
}

function toPng(pdf, outDir, o = {}) {
  const py = findPython();
  if (!py) throw new Error("Python with pypdfium2 + Pillow not found. Run:  pip install pypdfium2 pillow");
  const script = path.join(__dirname, "..", "tools", "pdf2png.py");
  const r = spawnSync(py, ["-I", script, pdf, outDir, String(o.scale || 1.2)], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || "pdf2png failed");
  return r.stdout.trim().split(/\r?\n/).filter(Boolean);
}

async function run(target, o = {}) {
  target = path.resolve(target);
  const decks = fs.statSync(target).isDirectory()
    ? fs.readdirSync(path.join(target, "out")).filter((f) => /\.(pptx|docx)$/i.test(f) && !f.startsWith("~$")).map((f) => path.join(target, "out", f))
    : [target];
  if (!decks.length) throw new Error("No .pptx found. Run build first.");
  for (const d of decks) {
    const dir = ensureDir(path.join(path.dirname(d), "preview", path.basename(d).replace(/\.(pptx|docx)$/i, "")));
    const pdf = toPdf(d, path.dirname(d));
    const files = toPng(pdf, dir, o);
    console.log(`✓ ${path.relative(process.cwd(), pdf)}\n✓ ${files.length - 1} slide images + ${path.relative(process.cwd(), files[files.length - 1])}`);
  }
}

module.exports = { run, findSoffice, findPython, toPdf, toPng };
