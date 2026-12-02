// Build public/admin/config.yml, the settings of the case editor (Decap CMS).
//
// The file is written as JSON, which is valid YAML, so it can be generated
// without a YAML library. The lists of US states and countries come from
// src/data/jurisdictions.ts and src/data/countries.ts, so a new country or
// state shows up in the editor's drop-down by itself.
//
// Placeholders (set these when the client's accounts exist; nothing secret
// goes here):
//   ADMIN_REPO      GitHub "owner/name" of the repository (default adamt-sudo/rdtaxcases)
//   ADMIN_AUTH_URL  address of the login helper (Cloudflare Worker)
//   ADMIN_BRANCH    branch the editor publishes to (default main)
//
// Usage: node scripts/build-admin-config.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

function loadTs(rel) {
  const file = path.join(ROOT, rel);
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  const localRequire = (id) => {
    if (id === "@/types/jurisdiction") return {};
    if (id.startsWith("./")) return loadTs(path.join(path.dirname(rel), id.slice(2) + ".ts"));
    throw new Error("unexpected import " + id);
  };
  vm.runInNewContext(js, { module: mod, exports: mod.exports, require: localRequire, console });
  return mod.exports;
}

const { countries } = loadTs("src/data/countries.ts");
const { usStateJurisdictions } = loadTs("src/data/jurisdictions.ts");

const REPO = process.env.ADMIN_REPO || "adamt-sudo/rdtaxcases";
const AUTH_URL = process.env.ADMIN_AUTH_URL || "https://REPLACE-WORKER.REPLACE-ACCOUNT.workers.dev";
const BRANCH = process.env.ADMIN_BRANCH || "main";

const str = (label, name, extra = {}) => ({ label, name, widget: "string", ...extra });
const text = (label, name, extra = {}) => ({ label, name, widget: "text", ...extra });

// Links and emphasis inside paragraphs, list items and table cells (src/lib/inline-core.mjs).
const MARKUP_HINT =
  'Links and emphasis: <a href="/us/glossary/funded-research">text</a>, <em>text</em>, <strong>text</strong>, <sub>t</sub>, <sup>2</sup>. ' +
  "Links to this site are paths without a trailing slash; links to other sites are https addresses. A link to a page of this site that does not exist yet shows as plain text on the site. " +
  "Write &lt; for a literal < sign. The preview shows the result.";

// The five block types a case body is made of (src/types/case.ts).
const blockTypes = [
  { label: "Heading", name: "heading", widget: "object", fields: [str("Text", "text", { hint: "Plain text: no links." })] },
  { label: "Subheading", name: "subheading", widget: "object", fields: [str("Text", "text")] },
  { label: "Paragraph", name: "paragraph", widget: "object", fields: [text("Text", "text", { hint: MARKUP_HINT })] },
  {
    label: "List",
    name: "list",
    widget: "object",
    fields: [{ label: "Items", name: "items", widget: "list", field: text("Item", "item", { hint: MARKUP_HINT }) }],
  },
  {
    label: "Table",
    name: "table",
    widget: "object",
    fields: [
      str("Caption (optional)", "caption", { required: false }),
      {
        label: "Column headings",
        name: "headers",
        widget: "list",
        field: str("Heading", "heading"),
      },
      {
        label: "Rows",
        name: "rows",
        widget: "list",
        fields: [{ label: "Cells", name: "cells", widget: "list", field: text("Cell", "cell", { hint: MARKUP_HINT }) }],
      },
    ],
  },
];

// The text of a page, built block by block. Optional: a page with an HTML body (below) takes its text from that.
const body = {
  label: "Text blocks (only when there is no HTML body)",
  name: "body",
  widget: "list",
  required: false,
  types: blockTypes,
  hint:
    "Build the page from blocks, or leave this empty and paste the document's HTML in the HTML body box instead. " +
    "No reference list and no footnote markers. Put quotation marks only around the court's exact words.",
};

// The HTML of a Google Doc, pasted. It is turned into the page's text when the site is built, with the same cleaning and
// link rules as the bulk import (scripts/lib/html-body.mjs). When it is filled, it is the page text and the blocks are ignored.
const htmlBodyField = {
  label: "HTML body (paste the Google Doc's HTML here)",
  name: "htmlBody",
  widget: "text",
  required: false,
  hint:
    "Paste the document's HTML. It becomes the page text when the site is built: the document's title heading, scripts, styles, reference lists and footnote numbers are removed; " +
    "links to this site are fixed (a link to a page that does not exist yet shows as plain text and is listed as pending); each outside address is linked once. " +
    "The answer capsule (the box at the start, <section class=\"answer-capsule\">) becomes the summary and, when the meta description is empty, the meta description. " +
    "When this box is filled, the text blocks are ignored.",
};

const metaDescriptionField = (name) =>
  str("Meta description (at most 155 characters)", name, {
    required: false,
    hint: "The sentence search results show. At most 155 characters. Leave empty to use the first sentence of the answer capsule in the HTML body. The check stops the page if both are empty.",
    pattern: ["^[\\s\\S]{0,155}$", "At most 155 characters. Shorten it, or leave it empty to use the answer capsule"],
  });

function caseFields({ group, slugField, countryCode }) {
  return [
    str("Slug (web address)", "slug", {
      hint:
        "Only the last part of the address: no /ca/ or /us/ prefix and no slashes (the country is set by the list you add the case to). " +
        "Lowercase letters, numbers and hyphens. Cannot be changed after saving.",
      pattern: [
        "^[a-z0-9]+(-[a-z0-9]+)*$",
        "Type only the last part of the address, with no /ca/ or /us/ prefix and no slashes: lowercase letters, numbers and hyphens",
      ],
    }),
    str("Title", "title", { hint: "Case name as it is cited" }),
    str("Subtitle", "articleTitle", { required: false }),
    str("Case number", "caseNumber", {
      hint: "Docket number or citation exactly as printed on the decision",
    }),
    str("Court", "court", { hint: "Full name of the deciding court, for example Tax Court of Canada" }),
    { label: "Year", name: "year", widget: "number", value_type: "int", min: 1800, max: 2100 },
    str("Decision date", "decisionDate", {
      required: false,
      hint: "As the decision states it, yyyy-mm-dd",
      pattern: ["^\\d{4}-\\d{2}-\\d{2}$", "Use yyyy-mm-dd"],
    }),
    str("Parties", "parties", {
      required: false,
      hint: 'As named in the decision, separate with " / " (anonymised names stay as printed)',
    }),
    text("Outcome", "outcome", {
      required: false,
      hint: "The decision's own words, copied exactly",
    }),
    str("Subject", "subject"),
    { label: "Section", name: "jurisdictionGroup", widget: "hidden", default: group },
    slugField,
    countryCode
      ? { label: "Country code", name: "country", widget: "hidden", default: countryCode }
      : str("Country code", "country", {
          required: false,
          hint: "Two letters, e.g. IT. Countries only.",
          pattern: ["^[A-Z]{2}$", "Two capital letters"],
        }),
    str("Language of the page text", "language", {
      required: false,
      hint: "Code of the language the text is written in, e.g. it, de, es. Leave empty for English.",
    }),
    str("Source link", "sourceDocUrl", {
      required: false,
      hint: "Official page of the decision where there is one",
    }),
    str("Where the text comes from", "pdfSource", {
      required: false,
      hint: "Name the official site or database the decision was read at",
    }),
    {
      label: "Publication state",
      name: "status",
      widget: "select",
      required: false,
      // a new page is shown (published) unless this is changed: a page must not be hidden by mistake
      default: "published",
      hint: "Published: shown on the site once it has been put live. Draft: saved but hidden.",
      options: [
        { label: "Published", value: "published" },
        { label: "Draft (kept, not shown)", value: "draft" },
        { label: "Withdrawn (kept, not shown)", value: "withdrawn" },
      ],
    },
    metaDescriptionField("metaDescription"),
    text("Summary", "summary", {
      required: false,
      hint: "Two to four sentences, from the decision. Leave empty to use the answer capsule of the HTML body.",
    }),
    htmlBodyField,
    body,
  ];
}

const stateSelect = {
  label: "State",
  name: "jurisdictionSlug",
  widget: "select",
  options: usStateJurisdictions.map((s) => ({ label: s.name, value: s.slug })),
};
const federalHidden = { label: "Federal", name: "jurisdictionSlug", widget: "hidden", default: "federal" };
const countrySelect = {
  label: "Country",
  name: "jurisdictionSlug",
  widget: "select",
  options: [...countries]
    .filter((c) => !["ca", "gb"].includes(c.slug)) // Canada and the UK have their own lists, so a case cannot land in the wrong country
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => ({ label: c.name, value: c.slug })),
};

const canadaHidden = { label: "Country", name: "jurisdictionSlug", widget: "hidden", default: "ca" };
const ukHidden = { label: "Country", name: "jurisdictionSlug", widget: "hidden", default: "gb" };

const caseCollection = (name, label, group, slugField, description, extra = {}) => ({
  name,
  label,
  description,
  folder: "content/cases",
  extension: "json",
  format: "json",
  create: true,
  delete: true,
  slug: "{{fields.slug}}",
  identifier_field: "title",
  summary: "{{title}}, {{caseNumber}}",
  sortable_fields: ["title", "year"],
  filter: extra.filter ?? { field: "jurisdictionGroup", value: group },
  fields: caseFields({ group, slugField, countryCode: extra.countryCode }),
});

// ---- glossary, FAQ and legislation pages (content/pages/<cc>/<folder>/<slug>.json), one list per country and section.
// ONE place to say which countries the editor offers them for: add a country code here (its section folders and language come
// from content/site-map.json, its name from src/data/countries.ts) and its three lists appear. Italy: add "it".
const PAGE_COUNTRIES = ["us", "ca", "gb"];
const siteMap = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "site-map.json"), "utf8"));
const SECTIONS = [
  { key: "glossary", kind: "glossary-term", label: "glossary", one: "glossary term" },
  { key: "faq", kind: "faq-question", label: "FAQ", one: "FAQ question" },
  { key: "legislation", kind: "legislation-page", label: "legislation", one: "legislation page" },
];
const countryName = (cc) => (cc === "us" ? "USA" : countries.find((c) => c.slug === cc)?.name ?? cc.toUpperCase());

function pageCollection(cc, section) {
  const sm = siteMap.countries[cc];
  if (!sm) throw new Error(`PAGE_COUNTRIES has "${cc}", which is not in content/site-map.json`);
  const name = countryName(cc);
  return {
    name: `${cc}_${section.key}`,
    label: `${name} ${section.label}`,
    label_singular: `${name} ${section.one}`,
    description: `${name} ${section.label} pages. The address is /${cc}/${sm.folders[section.key]}/<slug>: type the slug without that prefix.`,
    folder: `content/pages/${cc}/${sm.folders[section.key]}`,
    extension: "json",
    format: "json",
    create: true,
    delete: true,
    slug: "{{fields.slug}}",
    identifier_field: "title",
    summary: "{{title}}",
    sortable_fields: ["title"],
    fields: [
      str("Slug (web address)", "slug", {
        hint:
          `Only the last part of the address: no /${cc}/ prefix, no /${sm.folders[section.key]}/ and no slashes (for example funded-research). ` +
          "Lowercase letters, numbers and hyphens. Cannot be changed after saving.",
        pattern: [
          "^[a-z0-9]+(-[a-z0-9]+)*$",
          "Type only the last part of the address, with no /ca/ or /us/ prefix and no slashes: lowercase letters, numbers and hyphens",
        ],
      }),
      str("Title", "title", { hint: "The page title, as the other pages of this list have it (for example: Defining Technological Uncertainty | Canada FAQ)" }),
      metaDescriptionField("description"),
      str("Key phrase", "keyPhrase", { required: false, hint: "The phrase the page is about (not shown on the page)" }),
      text("Summary", "summary", {
        required: false,
        hint: "The short answer. Leave empty to use the answer capsule of the HTML body. For a FAQ question it is the answer shown to search engines.",
      }),
      { label: "Kind", name: "kind", widget: "hidden", default: section.kind },
      { label: "Country", name: "country", widget: "hidden", default: cc },
      { label: "Language", name: "language", widget: "hidden", default: sm.htmlLang },
      {
        label: "Publication state",
        name: "status",
        widget: "select",
        required: false,
        default: "published",
        hint: "Published: shown on the site once it has been put live. Draft: saved but hidden.",
        options: [
          { label: "Published", value: "published" },
          { label: "Draft (kept, not shown)", value: "draft" },
        ],
      },
      htmlBodyField,
      body,
    ],
  };
}

const config = {
  backend: {
    name: "github",
    repo: REPO,
    branch: BRANCH,
    base_url: AUTH_URL,
    auth_endpoint: "auth",
    commit_messages: {
      create: 'Add {{collection}} "{{slug}}"',
      update: 'Edit {{collection}} "{{slug}}"',
      delete: 'Delete {{collection}} "{{slug}}"',
      uploadMedia: 'Upload "{{path}}"',
      deleteMedia: 'Delete "{{path}}"',
      openAuthoring: "{{message}}",
    },
  },
  // One step: "Publish" commits straight to the branch (main). That push starts .github/workflows/deploy.yml, which runs every check
  // and only then puts the site live. (Before: editorial_workflow, a draft pull request first.)
  publish_mode: "simple",
  media_folder: "public/documents",
  public_folder: "/documents",
  site_url: "https://rdtaxcases.com",
  display_url: "https://rdtaxcases.com",
  locale: "en",
  collections: [
    caseCollection(
      "usa_federal",
      "USA federal cases",
      "usa-federal",
      federalHidden,
      "Cases from federal courts and agencies.",
    ),
    caseCollection(
      "usa_states",
      "USA state cases",
      "usa-states",
      stateSelect,
      "Cases from state courts and agencies.",
    ),
    caseCollection(
      "canada",
      "Canada cases",
      "country",
      canadaHidden,
      "Cases from Canadian courts. The address is /ca/<slug>: type the slug without /ca/ (for example northwest-hydraulic-consultants-v-the-queen-1998-tcc).",
      { filter: { field: "jurisdictionSlug", value: "ca" }, countryCode: "CA" },
    ),
    caseCollection(
      "uk",
      "United Kingdom cases",
      "country",
      ukHidden,
      "Cases from United Kingdom courts and tribunals. The address is /gb/<slug>: type the slug without /gb/.",
      { filter: { field: "jurisdictionSlug", value: "gb" }, countryCode: "GB" },
    ),
    caseCollection(
      "countries",
      "Country cases (other countries)",
      "country",
      countrySelect,
      "Cases from other countries (Canada and the United Kingdom have their own lists). The text is written in the language of the decision.",
    ),
    ...PAGE_COUNTRIES.flatMap((cc) => SECTIONS.map((s) => pageCollection(cc, s))),
    {
      name: "translations",
      label: "English translations (reviewer only)",
      description:
        "One file per case, block for block with the case text. Only the reviewer sets Reviewed.",
      folder: "content/translations",
      extension: "json",
      format: "json",
      create: true,
      delete: true,
      slug: "{{fields.slug}}",
      identifier_field: "title",
      summary: "{{title}}",
      fields: [
        str("Slug of the case", "slug", {
          pattern: ["^[a-z0-9]+(-[a-z0-9]+)*$", "Use the case's slug exactly"],
        }),
        { label: "Language", name: "locale", widget: "hidden", default: "en" },
        str("Title", "title"),
        str("Subtitle", "articleTitle", { required: false }),
        text("Summary", "summary"),
        { ...body, label: "Case text", required: true },
        {
          label: "Reviewed",
          name: "reviewed",
          widget: "boolean",
          default: false,
          hint: "Only the reviewer sets this. Until then the page says: English translation, machine-assisted, under review.",
        },
      ],
    },
  ],
};

const out = path.join(ROOT, "public", "admin", "config.yml");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(
  out,
  "# GENERATED by scripts/build-admin-config.mjs. Do not edit by hand.\n" +
    "# JSON is valid YAML.\n" +
    JSON.stringify(config, null, 2) +
    "\n",
);
// ---- the editor preview (public/admin/preview.js), generated from src/lib/inline-core.mjs
const core =
  fs.readFileSync(path.join(ROOT, "src", "lib", "inline-core.mjs"), "utf8").replace(/^export /gm, "") +
  fs.readFileSync(path.join(ROOT, "src", "lib", "list-label.mjs"), "utf8").replace(/^export /gm, "");
const names = JSON.stringify(config.collections.map((c) => c.name));
const previewCss = [
  ".rdp{font-family:system-ui,sans-serif;color:#1e293b;line-height:1.6;padding:16px;max-width:720px}",
  ".rdp h1{font-size:26px;margin:0 0 6px}.rdp h2{font-size:20px;margin:22px 0 6px}.rdp h3{font-size:16px;margin:16px 0 4px}",
  ".rdp .sub{font-style:italic;color:#475569;margin:0 0 10px}.rdp .sum{background:#eff6ff;border:1px solid #bfdbfe;padding:10px 12px;border-radius:6px;font-size:14px}",
  ".rdp a{color:#1d4ed8;text-decoration:underline}.rdp table{border-collapse:collapse;width:100%;font-size:13px}",
  ".rdp th,.rdp td{border-bottom:1px solid #e2e8f0;padding:6px 8px;text-align:left;vertical-align:top}",
  ".rdp .bad{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:8px 12px;border-radius:6px;font-size:13px;margin:0 0 12px}",
  ".rdp .ok{background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;padding:6px 12px;border-radius:6px;font-size:13px;margin:0 0 12px}",
].join("");
const previewJs = `// GENERATED by scripts/build-admin-config.mjs from src/lib/inline-core.mjs. Do not edit by hand.
// Shows a case the way the site will (links, emphasis) and lists problems in the text.
(function () {
${core}
  var h = window.h;
  if (!window.CMS || !h) return;
  function nodesToEls(nodes, key) {
    return nodes.map(function (n, i) {
      var k = key + "." + i;
      if (n.t === "text") return n.s;
      if (n.t === "em") return h("em", { key: k }, nodesToEls(n.c, k));
      if (n.t === "strong") return h("strong", { key: k }, nodesToEls(n.c, k));
      if (n.t === "sub") return h("sub", { key: k }, nodesToEls(n.c, k));
      if (n.t === "sup") return h("sup", { key: k }, nodesToEls(n.c, k));
      return h("a", { key: k, href: n.href, target: "_blank", rel: "noopener" }, nodesToEls(n.c, k));
    });
  }
  function inl(src, key, problems) {
    var r = parseInline(String(src == null ? "" : src));
    r.problems.forEach(function (p) { if (problems.indexOf(p) < 0) problems.push(p); });
    return nodesToEls(r.nodes, key);
  }
  function Preview(props) {
    var d = props.entry.get("data").toJS();
    var problems = [];
    var body = (d.body || []).map(function (b, i) {
      var k = "b" + i;
      if (b.type === "heading") return h("h2", { key: k }, plainText(b.text || ""));
      if (b.type === "subheading") return h("h3", { key: k }, plainText(b.text || ""));
      if (b.type === "paragraph") return h("p", { key: k }, inl(b.text, k, problems));
      if (b.type === "list") return h("ul", { key: k }, (b.items || []).map(function (t, j) { return h("li", { key: k + "." + j }, inl(t, k + "." + j, problems)); }));
      if (b.type === "table") {
        return h("table", { key: k },
          h("thead", null, h("tr", null, (b.headers || []).map(function (t, j) { return h("th", { key: j }, plainText(t || "")); }))),
          h("tbody", null, (b.rows || []).map(function (r, j) {
            return h("tr", { key: j }, (r.cells || []).map(function (t, c) { return h("td", { key: c }, inl(t, k + "." + j + "." + c, problems)); }));
          })));
      }
      return null;
    });
    var links = 0;
    (d.body || []).forEach(function (b) {
      var texts = b.type === "list" ? b.items || [] : b.type === "paragraph" ? [b.text] : b.type === "table" ? (b.rows || []).reduce(function (a, r) { return a.concat(r.cells || []); }, []) : [];
      texts.forEach(function (t) { links += linksIn(String(t || "")).length; });
    });
    // An HTML body is turned into the page text when the site is built; here it is only looked over (never shown as it was pasted).
    var htmlInfo = null;
    var capsule = "";
    if (typeof d.htmlBody === "string" && d.htmlBody.replace(/\\s+/g, "") !== "") {
      var doc = new DOMParser().parseFromString(d.htmlBody, "text/html");
      var cap = doc.querySelector("section.answer-capsule");
      capsule = cap ? cap.textContent.replace(/\\s+/g, " ").trim() : "";
      var n = function (sel) { return doc.querySelectorAll(sel).length; };
      var meta = typeof d.metaDescription === "string" ? d.metaDescription : typeof d.description === "string" ? d.description : "";
      var notes = [];
      if (!capsule && !meta) notes.push("no answer capsule found and the meta description is empty: fill in the meta description");
      if (meta.length > 155) notes.push("the meta description is " + meta.length + " characters (at most 155)");
      var info = [];
      if (n("h1")) info.push("the h1 heading will be removed (the page writes its own title)");
      if (n("script, style")) info.push("scripts and styles will be removed");
      htmlInfo = h("div", { className: notes.length ? "bad" : "ok" },
        "HTML body: " + n("h2, h3, h4") + " headings, " + n("p") + " paragraphs, " + n("li") + " list items, " + n("table") + " tables, " + n("a") + " links. " +
        "It becomes the page text when the site is built; the text blocks are ignored." +
        (notes.length ? " Problem: " + notes.join("; ") + "." : "") +
        (info.length ? " Cleaned automatically: " + info.join("; ") + "." : ""));
    }
    return h("div", { className: "rdp" },
      problems.length
        ? h("div", { className: "bad" }, "Problems in the text (the check will stop publishing): " + problems.join("; "))
        : h("div", { className: "ok" }, "Text markup is fine. Links in this case: " + links + "."),
      htmlInfo,
      h("h1", null, plainText(d.title || "")),
      d.articleTitle ? h("p", { className: "sub" }, plainText(d.articleTitle)) : null,
      (d.summary || capsule) ? h("div", { className: "sum" }, plainText(d.summary || capsule)) : null,
      body);
  }
  ${names}.forEach(function (n) { CMS.registerPreviewTemplate(n, Preview); });
  CMS.registerPreviewStyle(${JSON.stringify(previewCss)}, { raw: true });

  // In the case list, do not show the case number twice (see src/lib/list-label.mjs).
  var pending = false;
  function tidyList() {
    pending = false;
    var cards = document.querySelectorAll('a[href*="/entries/"]');
    for (var i = 0; i < cards.length; i++) {
      var walker = document.createTreeWalker(cards[i], NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        var shown = dropRepeatedNumber(node.nodeValue);
        if (shown !== node.nodeValue) node.nodeValue = shown;
      }
    }
  }
  new MutationObserver(function () {
    if (!pending) {
      pending = true;
      window.setTimeout(tidyList, 30);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
`;
fs.writeFileSync(path.join(ROOT, "public", "admin", "preview.js"), previewJs);

console.log(
  `admin config: ${config.collections.length} collections, repo ${REPO}, login ${AUTH_URL}`,
);
