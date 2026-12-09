// After `next build`: the features every page of the built site must have.
//   node scripts/check-site-features.mjs [out-dir]
//   - the Zendesk widget script is in the <head> of every page, once, with the key of src/lib/site-config.ts
//   - the three list pages (/us/glossary, /us/faq, /us/legislation) exist, are indexable, have their own canonical, are in the
//     sitemap, and link to every page of their type; the footer of every page links to them
//   - the partners page, the Swanson Reed page and the partner logo strip (home, About) are complete
//   - every published case is on its list page, on the search page and in the sitemap
//   - every glossary, FAQ, legislation and case page starts with the Back button (a plain link to its list page)
//   - every link inside the content of those pages opens in a new tab (target="_blank" rel="noopener", never noreferrer);
//     the header, footer and breadcrumb links stay in the same tab
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.resolve(process.argv[2] ?? "out");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://rdtaxcases.com";
const problems = [];
const bad = (m) => problems.push(m);
const count = { pages: 0, contentPages: 0, contentLinks: 0 };

const config = fs.readFileSync(path.join(ROOT, "src", "lib", "site-config.ts"), "utf8");
const KEY = (config.match(/ZENDESK_KEY\s*=\s*"([^"]+)"/) || [])[1];
if (!KEY) bad("src/lib/site-config.ts has no ZENDESK_KEY");
const SNIPPET = `https://static.zdassets.com/ekr/snippet.js?key=${KEY}`;

function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (e.name !== "admin" && e.name !== "_next") walk(p, acc);
    } else if (e.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}
const rel = (f) => path.relative(OUT, f).split(path.sep).join("/");
const read = (p) => fs.readFileSync(path.join(OUT, p), "utf8");

// content addresses
const contentPages = [];
const walkJson = (d, acc = []) => {
  if (!fs.existsSync(d)) return acc;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walkJson(p, acc);
    else if (e.name.endsWith(".json")) acc.push(p);
  }
  return acc;
};
const pagesDir = path.join(ROOT, "content", "pages");
// published pages by country and kind: byKind.ca.glossary = [addresses]
const byKind = {};
const SEG = { "glossary-term": "glossary", "faq-question": "faq", "legislation-page": "legislation" };
for (const f of walkJson(pagesDir)) {
  const p = JSON.parse(fs.readFileSync(f, "utf8"));
  if ((p.status ?? "published") === "draft") continue;
  const a = "/" + path.relative(pagesDir, f).split(path.sep).join("/").replace(/\.json$/, "");
  contentPages.push({ address: a, hub: `/${p.country}/${SEG[p.kind]}` });
  if (p.status === "preview") continue;
  ((byKind[p.country] ||= { glossary: [], faq: [], legislation: [] })[SEG[p.kind]]).push(a);
}
for (const f of fs.readdirSync(path.join(ROOT, "content", "cases")).filter((x) => x.endsWith(".json"))) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "cases", f), "utf8"));
  if ((c.status ?? "published") !== "published") continue;
  const a = c.jurisdictionGroup === "country" ? `/${c.jurisdictionSlug}/${c.slug}` : `/us/${c.slug}`;
  const hub = c.jurisdictionGroup === "usa-federal" ? "/us/federal" : c.jurisdictionGroup === "usa-states" ? `/us/states/${c.jurisdictionSlug}` : `/${c.jurisdictionSlug}`;
  contentPages.push({ address: a, hub, isCase: true });
}
const contentByAddress = new Map(contentPages.map((p) => [p.address, p]));

const sitemap = read("sitemap.xml");

// Every published case is listed on its list page (a country's page, /us/federal or its state's page), on the search page and in the
// sitemap. A case missing from one of them is a case people cannot find, so the build fails.
{
  const searchHtml = fs.existsSync(path.join(OUT, "search.html")) ? read("search.html") : "";
  const hubHtml = new Map();
  let n = 0;
  for (const p of contentPages.filter((x) => x.isCase)) {
    const link = `href="${SITE}${p.address}"`;
    if (!hubHtml.has(p.hub)) {
      const file = path.join(OUT, `${p.hub.slice(1)}.html`);
      hubHtml.set(p.hub, fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);
    }
    const list = hubHtml.get(p.hub);
    if (list === null) bad(`${p.address}: its list page ${p.hub} was not built`);
    else if (!list.includes(link)) bad(`${p.address}: a published case that is missing from its list page ${p.hub}`);
    if (!searchHtml.includes(link)) bad(`${p.address}: a published case that is missing from the search page`);
    if (!sitemap.includes(`<loc>${SITE}${p.address}</loc>`)) bad(`${p.address}: a published case that is missing from the sitemap`);
    n++;
  }
  console.log(`${n} published case(s) checked: each is on its list page, on the search page and in the sitemap.`);
}

for (const f of walk(OUT)) {
  const name = rel(f);
  const html = fs.readFileSync(f, "utf8");
  count.pages++;
  const isNotFound = name === "404.html" || name === "_not-found.html";

  // Zendesk
  const head = (html.match(/<head>[\s\S]*?<\/head>/) || [""])[0];
  const tags = head.match(/<script[^>]*id="ze-snippet"[^>]*>/g) || [];
  if (tags.length !== 1) bad(`${name}: ${tags.length} Zendesk snippet(s) in the head (needs exactly 1)`);
  else if (!tags[0].includes(`src="${SNIPPET}"`)) bad(`${name}: the Zendesk snippet has the wrong src`);

  // footer links to the list pages
  if (!isNotFound) {
    const footer = (html.match(/<footer[\s\S]*?<\/footer>/) || [""])[0];
    // on the pages of a country (/ca, /ca/...) the footer shows only that country's list links; elsewhere, every country's
    const pageCountry = (name.match(/^([a-z]{2})(?:\/|\.html$)/) || [])[1];
    const expected = pageCountry && byKind[pageCountry] ? [pageCountry] : Object.keys(byKind);
    for (const cc of Object.keys(byKind))
      for (const seg of ["glossary", "faq", "legislation"]) {
        const h = `/${cc}/${seg}`;
        const has = footer.includes(`href="${SITE}${h}"`);
        if (expected.includes(cc) && !has) bad(`${name}: the footer has no link to ${h}`);
        if (!expected.includes(cc) && has) bad(`${name}: the footer of a ${pageCountry} page links to ${h} (only ${pageCountry} links belong there)`);
      }
    if (/<a\b[^>]*target="_blank"/.test(footer.replace(/<a\b[^>]*href="https:\/\/(?!rdtaxcases\.com)[^"]*"[^>]*>/g, ""))) bad(`${name}: a footer link to this site opens in a new tab`);
  }

  // content pages
  const address = "/" + name.replace(/\.html$/, "");
  const cp = contentByAddress.get(address);
  if (cp) {
    count.contentPages++;
    const art = (html.match(/<article[\s\S]*<\/article>/) || [""])[0];
    // after the structured-data scripts, the Back button is the first thing of the article
    if (!/<article[^>]*>(?:\s*<script[\s\S]*?<\/script>)*\s*<nav aria-label="Back" data-back/.test(art)) bad(`${name}: the Back button is not the first thing in the content`);
    const back = (art.match(/<nav aria-label="Back" data-back[^>]*>[\s\S]*?<\/nav>/) || [""])[0];
    if (!back.includes(`href="${SITE}${cp.hub}"`)) bad(`${name}: the Back button does not go to ${cp.hub} (${(back.match(/href="([^"]*)"/) || [])[1]})`);
    if (!/&larr;|←/.test(back) || !/Back to /.test(back)) bad(`${name}: the Back button has no arrow or label`);
    // the content block: from its <div data-content> to the matching </div> (the link below it, "Back to ...", is not content)
    const startAt = art.search(/<div class="[^"]*" data-content[^>]*>/);
    let content = "";
    if (startAt >= 0) {
      let depth = 0;
      for (const m of art.slice(startAt).matchAll(/<div\b|<\/div>/g)) {
        depth += m[0] === "</div>" ? -1 : 1;
        if (depth === 0) {
          content = art.slice(startAt, startAt + m.index + 6);
          break;
        }
      }
    }
    if (!content) bad(`${name}: the content block (data-content) was not found`);
    for (const m of content.matchAll(/<a\b([^>]*)>/g)) {
      count.contentLinks++;
      const attrs = m[1];
      if (!/target="_blank"/.test(attrs)) bad(`${name}: a content link does not open in a new tab (${(attrs.match(/href="([^"]*)"/) || [])[1]})`);
      if (!/rel="noopener"/.test(attrs)) bad(`${name}: a content link has no rel="noopener"`);
      if (/noreferrer/.test(attrs)) bad(`${name}: a content link has noreferrer`);
    }
  }
}

// Every country with published content (a case or a glossary, FAQ or legislation page) is in every list of countries: the menu in
// the header, the header links, the footer and the home page; and the menu offers no country without content.
{
  const withContent = new Set(Object.keys(byKind).filter((cc) => Object.values(byKind[cc]).some((a) => a.length)));
  for (const p of contentPages.filter((x) => x.isCase)) withContent.add(p.address.split("/")[1]);
  const home = read("index.html");
  const header = (home.match(/<header[\s\S]*?<\/header>/) || [""])[0];
  const menu = (header.match(/<select[^>]*data-jurisdiction-menu[\s\S]*?<\/select>/) || [""])[0];
  const footer = (home.match(/<footer[\s\S]*?<\/footer>/) || [""])[0];
  const list = (home.match(/<ul[^>]*data-country-list[\s\S]*?<\/ul>/) || [""])[0];
  const others = [...withContent].filter((cc) => cc !== "us").sort();
  for (const cc of others) {
    if (!menu.includes(`value="/${cc}"`)) bad(`country menu: ${cc} has published content and is not offered`);
    if (!new RegExp(`data-header-country="${cc}"`).test(header)) bad(`header: ${cc} has published content and has no link`);
  }
  for (const cc of withContent) {
    if (!footer.includes(`data-footer-country="${cc}"`)) bad(`footer: ${cc} has published content and is not listed`);
    if (!list.includes(`href="${SITE}/${cc}"`)) bad(`home page: ${cc} has published content and is not in the list of countries`);
  }
  for (const m of menu.matchAll(/<option value="\/([a-z]{2})"/g)) if (!withContent.has(m[1])) bad(`country menu: ${m[1]} is offered but has nothing published`);
  console.log(`countries with published content: ${[...withContent].sort().join(", ")}: checked in the menu, header, footer and home page.`);
}

// The partners page lists Swanson Reed and every partner of src/data/partners.ts, each with its logo (a file that exists
// under a versioned folder, /brand/partners/vN/) and its link; the Swanson Reed page lists its country sites; the logo
// strip on the home and About pages shows the same logos; the header and footer link to the partners page.
{
  const data = fs.readFileSync(path.join(ROOT, "src", "data", "partners.ts"), "utf8");
  const slugs = [...data.matchAll(/^\s{4}slug: "([^"]+)"/gm)].map((m) => m[1]);
  const srcs = [...data.matchAll(/src: `\$\{V\}\/([^`]+)`/g)].map((m) => m[1]);
  const V = (data.match(/const V = "([^"]+)"/) || [])[1] ?? "";
  if (!/^\/brand\/partners\/v\d+$/.test(V)) bad(`partners: the logo folder ${V} is not a versioned folder (/brand/partners/vN)`);
  for (const s of srcs) if (!fs.existsSync(path.join(OUT, V, s))) bad(`partners: the logo ${V}/${s} is not in the build`);
  const page = fs.existsSync(path.join(OUT, "partners.html")) ? read("partners.html") : "";
  if (!page) bad("/partners: the page does not exist");
  const listed = [...page.matchAll(/data-partner="([^"]+)"/g)].map((m) => m[1]);
  if (listed.join() !== slugs.join()) bad(`/partners: lists ${listed.length} partner(s), the data has ${slugs.length} (or the order differs)`);
  if (slugs[0] !== "swanson-reed") bad("/partners: Swanson Reed is not first");
  const imgs = [...page.matchAll(/<li[^>]*data-partner="[^"]+"[\s\S]*?<img[^>]*src="([^"]+)"/g)].map((m) => m[1]);
  if (imgs.length !== slugs.length) bad(`/partners: ${imgs.length} logo(s) for ${slugs.length} partner(s)`);
  const sr = fs.existsSync(path.join(OUT, "partners", "swanson-reed.html")) ? read("partners/swanson-reed.html") : "";
  if (!sr) bad("/partners/swanson-reed: the page does not exist");
  const sites = fs.readFileSync(path.join(ROOT, "src", "data", "swanson-reed-sites.ts"), "utf8");
  const hrefs = [...sites.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
  for (const h of hrefs) if (!sr.includes(`href="${h}"`)) bad(`/partners/swanson-reed: does not link to ${h}`);
  const flags = [...sr.matchAll(/<img[^>]*src="(\/brand\/flags\/v\d+\/[a-z]{2}\.svg)"/g)].map((m) => m[1]);
  if (flags.length !== hrefs.length) bad(`/partners/swanson-reed: ${flags.length} flag image(s) for ${hrefs.length} site(s)`);
  for (const fl of flags) if (!fs.existsSync(path.join(OUT, fl))) bad(`/partners/swanson-reed: the flag ${fl} is not in the build`);
  for (const [addr, file] of [["/partners", "partners.html"], ["/partners/swanson-reed", "partners/swanson-reed.html"]]) {
    const html = read(file);
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) bad(`${addr}: noindex`);
    if (!html.includes(`<link rel="canonical" href="${SITE}${addr}"`)) bad(`${addr}: the canonical link is not its own address`);
    if (!sitemap.includes(`<loc>${SITE}${addr}</loc>`)) bad(`${addr}: not in the sitemap`);
  }
  for (const [addr, file] of [["/", "index.html"], ["/about", "about.html"]]) {
    const html = read(file);
    const strip = (html.match(/<section[^>]*data-partner-carousel[\s\S]*?<\/section>/) || [""])[0];
    const shown = [...strip.matchAll(/<img[^>]*alt="([^"]+)"/g)].length;
    if (shown !== slugs.length) bad(`${addr}: the partner logo strip shows ${shown} named logo(s), the data has ${slugs.length}`);
    if (!html.includes(`href="${SITE}/partners"`)) bad(`${addr}: no link to the partners page`);
  }
  const home = read("index.html");
  if (!/<header[\s\S]*?href="https:\/\/rdtaxcases\.com\/partners"[\s\S]*?<\/header>/.test(home)) bad("header: no link to the partners page");
  if (!/<footer[\s\S]*?href="https:\/\/rdtaxcases\.com\/partners"[\s\S]*?<\/footer>/.test(home)) bad("footer: no link to the partners page");
  console.log(`partners: ${listed.length} on /partners (Swanson Reed first), ${srcs.length} logo file(s) under ${V}, ${hrefs.length} Swanson Reed site(s) with ${flags.length} flag image(s), logo strip on / and /about.`);
}

// list pages
const hubJobs =Object.keys(byKind).flatMap((cc) => [["glossary", "Glossary"], ["faq", "FAQ"], ["legislation", "Legislation"]].map(([kind, label]) => [cc, kind, label]));
for (const [cc, kind, label] of hubJobs) {
  const addr = `/${cc}/${kind}`;
  const f = path.join(OUT, `${cc}/${kind}.html`);
  if (!fs.existsSync(f)) {
    bad(`${addr}: the list page does not exist`);
    continue;
  }
  const html = fs.readFileSync(f, "utf8");
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) bad(`${addr}: the list page is noindex`);
  if (!html.includes(`<link rel="canonical" href="${SITE}${addr}"`)) bad(`${addr}: the canonical link is not its own address`);
  if (!sitemap.includes(`<loc>${SITE}${addr}</loc>`)) bad(`${addr}: not in the sitemap`);
  const list = (html.match(/<ul[^>]*data-hub-list[^>]*>[\s\S]*?<\/ul>/) || [""])[0];
  const missing = byKind[cc][kind].filter((a) => !list.includes(`href="${SITE}${a}"`));
  if (missing.length) bad(`${addr}: does not link to ${missing.length} page(s), e.g. ${missing[0]}`);
  const listed = (list.match(/<li>/g) || []).length;
  if (listed !== byKind[cc][kind].length) bad(`${addr}: lists ${listed} page(s), the content has ${byKind[cc][kind].length}`);
  console.log(`${addr}: ${listed} page(s) listed, ${label} list page indexable, canonical and in the sitemap`);
}

console.log(`${count.pages} page(s) checked, ${count.contentPages} content page(s) with the Back button, ${count.contentLinks} content link(s) opening in a new tab, ${problems.length} problem(s).`);
for (const p of problems.slice(0, 40)) console.log(`::error::${p}`);
process.exit(problems.length ? 1 : 0);
