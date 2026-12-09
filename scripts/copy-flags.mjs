// Copies the flag images the site uses from the circle-flags package (MIT, https://github.com/HatScripts/circle-flags,
// a devDependency pinned in package.json) to public/brand/flags/v1/, with the package's licence. Run it after changing
// src/data/swanson-reed-sites.ts or upgrading circle-flags (a new version of the images goes in a new folder, v2/).
//   node scripts/copy-flags.mjs          copy
//   node scripts/copy-flags.mjs --check  fail if a flag is missing or differs from the package
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PKG = path.join(ROOT, "node_modules", "circle-flags");
const OUT = path.join(ROOT, "public", "brand", "flags", "v1");
const check = process.argv.includes("--check");

/** The ISO country code of a flag emoji (two regional indicator letters): "🇨🇦" -> "ca". */
export const flagCode = (flag) => [...flag].map((c) => String.fromCharCode(c.codePointAt(0) - 0x1f1e6 + 97)).join("");

const sites = fs.readFileSync(path.join(ROOT, "src", "data", "swanson-reed-sites.ts"), "utf8");
const codes = [...new Set([...sites.matchAll(/flag: "([^"]+)"/g)].map((m) => flagCode(m[1])))].sort();
if (!fs.existsSync(PKG)) throw new Error("circle-flags is not installed: run npm ci");
const files = [...codes.map((c) => [path.join(PKG, "flags", `${c}.svg`), path.join(OUT, `${c}.svg`)]), [path.join(PKG, "LICENSE.md"), path.join(OUT, "LICENSE.md")]];

let problems = 0;
if (!check) fs.mkdirSync(OUT, { recursive: true });
for (const [from, to] of files) {
  if (!fs.existsSync(from)) {
    problems++;
    console.log(`::error::circle-flags has no ${path.basename(from)}`);
    continue;
  }
  if (check) {
    // compared without line endings: a Windows checkout may turn LF into CRLF
    const text = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
    if (!fs.existsSync(to) || text(to) !== text(from)) {
      problems++;
      console.log(`::error::${path.relative(ROOT, to)} is missing or differs from circle-flags: run node scripts/copy-flags.mjs`);
    }
  } else fs.copyFileSync(from, to);
}
console.log(`${codes.length} flag(s) ${check ? "checked" : "copied"} in public/brand/flags/v1, ${problems} problem(s).`);
process.exit(problems ? 1 : 0);
