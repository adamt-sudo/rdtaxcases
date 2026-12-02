// Change the web address of a case of a country, with a 301 redirect from the old address.
//
//   node scripts/rename-case.mjs <country> <old-slug> <new-slug> [--write]
//   e.g. node scripts/rename-case.mjs gb grazier-learning-v-hmrc-tc08282 grazer-learning-v-hmrc-tc08282 --write
//
// With --write it renames content/cases/<old>.json (and its slug field), records the redirect in content/slug-history.json
// ("countryRenames"; earlier redirects to the old address are pointed straight at the new one, so there is no chain), rewrites links
// to the old address inside the content and regenerates deploy/redirects.nginx.map. Without --write it only says what it would do.
// The redirect map is installed on the server by hand: the automatic deploy does not change nginx. The sheet's URL must be changed to
// the new address too (scripts/import-case-sheet.mjs refuses an address that was renamed). USA cases are not handled here.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { rewriteLegacyLinks } from "./lib/legacy-links.mjs";
import { refreshPending } from "./lib/pending.mjs";
import { loadSiteMap, parseAddress } from "./lib/page-address.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const write = args.includes("--write");
const [cc, from, to] = args.filter((a) => !a.startsWith("--"));
const stop = (m) => {
  console.error(m);
  process.exit(1);
};
if (!cc || !from || !to) stop("Usage: node scripts/rename-case.mjs <country> <old-slug> <new-slug> [--write]");
if (cc === "us") stop("USA cases are not renamed here.");
const oldFile = path.join(ROOT, "content", "cases", `${from}.json`);
const newFile = path.join(ROOT, "content", "cases", `${to}.json`);
if (!fs.existsSync(oldFile)) stop(`There is no case ${from}.`);
const rec = JSON.parse(fs.readFileSync(oldFile, "utf8"));
if (rec.jurisdictionSlug !== cc) stop(`${from} is a case of "${rec.jurisdictionSlug}", not "${cc}".`);
const a = parseAddress(`/${cc}/${to}`, loadSiteMap());
if (!a.ok || a.kind !== "case") stop(`/${cc}/${to} is not a valid case address: ${a.problems?.join("; ")}`);
if (fs.existsSync(newFile)) stop(`A case called ${to} exists already.`);

console.log(`${write ? "Renaming" : "Would rename"} /${cc}/${from} -> /${cc}/${to} (301 from the old address)`);
if (!write) {
  console.log("Nothing saved (add --write to save).");
  process.exit(0);
}
fs.writeFileSync(newFile, JSON.stringify({ ...rec, slug: to }, null, 2) + "\n");
fs.rmSync(oldFile);
const orderFile = path.join(ROOT, "content", "case-order.json");
const order = JSON.parse(fs.readFileSync(orderFile, "utf8"));
if (order.includes(from)) fs.writeFileSync(orderFile, JSON.stringify(order.map((s) => (s === from ? to : s)), null, 2) + "\n");
const histFile = path.join(ROOT, "content", "slug-history.json");
const history = JSON.parse(fs.readFileSync(histFile, "utf8"));
const moved = (history.countryRenames ??= {});
const oldAddress = `/${cc}/${from}`;
const newAddress = `/${cc}/${to}`;
for (const [o, n] of Object.entries(moved)) if (n === oldAddress) moved[o] = newAddress;
delete moved[newAddress];
moved[oldAddress] = newAddress;
history.countryRenames = Object.fromEntries(Object.entries(moved).sort());
fs.writeFileSync(histFile, JSON.stringify(history, null, 2) + "\n");
const links = rewriteLegacyLinks({ write: true });
refreshPending({ write: true });
execFileSync(process.execPath, ["scripts/build-redirects.mjs"], { cwd: ROOT, stdio: "inherit" });
console.log(`Done. ${links.length} link(s) inside the content rewritten. Change the URL in the sheet, and after the merge install deploy/redirects.nginx.map on the server.`);
