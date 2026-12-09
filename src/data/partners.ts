/**
 * The partners page (/partners) and the partner logo carousel. Swanson Reed comes first, then the 21 brands of
 * https://www.swansonreed.com/about-us/partnerships-and-alliances/ in that page's order (checked 2026-12-08).
 *
 * Logos: downloaded from that page on 2026-12-08 (`logoSource`), converted to WebP (at most 800 px wide, never enlarged)
 * and stored under a versioned folder. When Swanson Reed changes a logo, add the new files under /brand/partners/v2/
 * and point the entries there; never overwrite a file in place (browsers and caches keep the old one).
 */
export interface Partner {
  slug: string;
  name: string;
  /** One sentence, from the brand's own description on the Swanson Reed page; no new facts. */
  description: string;
  /** Where the card links: the brand's site, or a page of this site (a path). */
  href: string;
  linkLabel: string;
  logo: { src: string; width: number; height: number };
  logoSource: string;
}

const V = "/brand/partners/v1";
const SR = "https://www.swansonreed.com/wp-content/uploads";

export const partners: Partner[] = [
  {
    slug: "swanson-reed",
    name: "Swanson Reed",
    description: "Specialist R&D tax advisors, and the publisher of RDTAXCASES.com.",
    href: "/partners/swanson-reed",
    linkLabel: "Country sites",
    logo: { src: `${V}/swanson-reed.webp`, width: 299, height: 104 },
    logoSource: "https://www.swansonreed.com/wp-content/themes/jupiter-child/assets/logo.png",
  },
  {
    slug: "grantsearch",
    name: "GrantSearch",
    description: "A free database of government and philanthropic funding opportunities.",
    href: "https://grantsearch.org",
    linkLabel: "Open site",
    logo: { src: `${V}/grantsearch.webp`, width: 300, height: 222 },
    logoSource: `${SR}/2026/09/grantsearch_logo-1-e1788265517913-300x222.webp`,
  },
  {
    slug: "inventionindex",
    name: "inventionINDEX",
    description: "A proprietary metric that tracks patent activity against GDP to benchmark innovation.",
    href: "https://inventionindex.com",
    linkLabel: "Open site",
    logo: { src: `${V}/inventionindex.webp`, width: 800, height: 207 },
    logoSource: `${SR}/2026/11/swanson-reeds-inventionindex-scaled.jpg`,
  },
  {
    slug: "research-credit-integrity-alliance",
    name: "Research Credit Integrity Alliance",
    description: "Advocates fixed-fee pricing and an end to success-based fees on federal R&D claims.",
    href: "https://researchcreditintegrity.org",
    linkLabel: "Open site",
    logo: { src: `${V}/research-credit-integrity-alliance.webp`, width: 800, height: 364 },
    logoSource: `${SR}/2026/09/research-credit-integrity-alliance-e1789850551478.webp`,
  },
  {
    slug: "rd-tax-academy",
    name: "R&D Tax Academy",
    description: "Training on R&D tax incentives around the world, for businesses and tax professionals.",
    href: "https://rdtaxacademy.com",
    linkLabel: "Open site",
    logo: { src: `${V}/rd-tax-academy.webp`, width: 600, height: 234 },
    logoSource: `${SR}/2026/09/rd-tax-academy-logo-resized.png`,
  },
  {
    slug: "costseg-si",
    name: "CostSeg SI",
    description: "AI-driven cost segregation studies for real estate tax planning.",
    href: "https://costseg.si",
    linkLabel: "Open site",
    logo: { src: `${V}/costseg-si.webp`, width: 800, height: 244 },
    logoSource: `${SR}/2026/10/costseg-si.jpeg`,
  },
  {
    slug: "grant-ninja",
    name: "Grant Ninja®",
    description: "Advisors on preparing and financing research grants.",
    href: "https://grant.ninja",
    linkLabel: "Open site",
    logo: { src: `${V}/grant-ninja.webp`, width: 800, height: 256 },
    logoSource: `${SR}/2026/11/grant-ninja-logo-white.jpg`,
  },
  {
    slug: "cost-guru",
    name: "Cost.guru",
    description: "Custom AI agents and automation for small and mid-sized businesses.",
    href: "https://www.cost.guru",
    linkLabel: "Open site",
    logo: { src: `${V}/cost-guru.webp`, width: 300, height: 252 },
    logoSource: `${SR}/2026/09/costguru-e1788745114488-300x252.png`,
  },
  {
    slug: "ausgrant",
    name: "AusGrant",
    description: "An index of R&D grants covering 13 countries and more than 4,300 funding records.",
    href: "https://ausgrant.com",
    linkLabel: "Open site",
    logo: { src: `${V}/ausgrant.webp`, width: 300, height: 200 },
    logoSource: `${SR}/2026/01/AUSGRANT-300x200.jpg`,
  },
  {
    slug: "innovationcafe",
    name: "innovationCAFE",
    description: "Policy workshops and advocacy on R&D tax credit legislation.",
    href: "https://innovation.cafe",
    linkLabel: "Open site",
    logo: { src: `${V}/innovationcafe.webp`, width: 800, height: 533 },
    logoSource: `${SR}/2026/01/innovationCAFE.jpg`,
  },
  {
    slug: "quotiens",
    name: "Quotiens",
    description: "A science journal publishing pre-commercialization research on hyperfields, valuations and compactifications.",
    href: "https://quotiens.org",
    linkLabel: "Open site",
    logo: { src: `${V}/quotiens.webp`, width: 600, height: 560 },
    logoSource: `${SR}/2026/12/quotiens-stacked-preview.png`,
  },
  {
    slug: "179d-si",
    name: "179D.SI",
    description: "AI-driven 179D energy-efficiency studies and certifications for commercial buildings.",
    href: "https://179d.si",
    linkLabel: "Open site",
    logo: { src: `${V}/179d-si.webp`, width: 800, height: 256 },
    logoSource: `${SR}/2026/11/179d-si-logo-white-background.jpg`,
  },
  {
    slug: "bate-levina-meylan-chua",
    name: "Bate Levina Meylan and Chua",
    description: "A practice focused on federal and state R&D tax credit examinations.",
    href: "https://blmc.com",
    linkLabel: "Open site",
    logo: { src: `${V}/bate-levina-meylan-chua.webp`, width: 800, height: 447 },
    logoSource: `${SR}/2026/11/bate-levina-meylan-chua-logo-white-bg.jpg`,
  },
  {
    slug: "invention-cafe",
    name: "Invention Cafe®",
    description: "Executive workshops on patent commercialization and innovation culture.",
    href: "https://invention.cafe",
    linkLabel: "Open site",
    logo: { src: `${V}/invention-cafe.webp`, width: 300, height: 92 },
    logoSource: `${SR}/2026/09/inventioncafe-e1788273065355-300x92.png`,
  },
  {
    slug: "taxtrex",
    name: "TaxTrex",
    description: "An AI platform for preparing R&D tax credit studies in-house, reviewed by Swanson Reed.",
    href: "https://taxtrex.ai",
    linkLabel: "Open site",
    logo: { src: `${V}/taxtrex.webp`, width: 300, height: 200 },
    logoSource: `${SR}/2026/01/TAXTREX-300x200.jpg`,
  },
  {
    slug: "patent-grants-think-tank",
    name: "Patent Grants Think Tank",
    description: "A Swanson Reed think tank proposing patent grants of up to $50,000 for small businesses.",
    href: "https://patentgrants.org",
    linkLabel: "Open site",
    logo: { src: `${V}/patent-grants-think-tank.webp`, width: 800, height: 229 },
    logoSource: `${SR}/2026/12/patent-grants-think-tank-logo-white-bg-scaled.jpg`,
  },
  {
    slug: "creditarmor",
    name: "creditARMOR",
    description: "AI-driven claim analysis paired with specialist review and audit defense.",
    href: "https://creditarmor.ai",
    linkLabel: "Open site",
    logo: { src: `${V}/creditarmor.webp`, width: 300, height: 200 },
    logoSource: `${SR}/2026/01/creditARMOR-300x200.jpg`,
  },
  {
    slug: "knowyourfees",
    name: "KnowYourFees.org",
    description: "A free resource for fee transparency in R&D tax advice.",
    href: "https://knowyourfees.org",
    linkLabel: "Open site",
    logo: { src: `${V}/knowyourfees.webp`, width: 800, height: 416 },
    logoSource: `${SR}/2026/10/know-your-fees-e1791988676639.jpeg`,
  },
  {
    slug: "wotc-si",
    name: "WOTC.SI",
    description: "AI-assisted WOTC screening, certification tracking and hiring credit claims.",
    href: "https://wotc.si",
    linkLabel: "Open site",
    logo: { src: `${V}/wotc-si.webp`, width: 800, height: 256 },
    logoSource: `${SR}/2026/11/wotc-si-logo-white-background.jpg`,
  },
  {
    slug: "cost-cafe",
    name: "Cost.cafe",
    description: "Training for business and accounting teams on building no-code AI agents.",
    href: "https://cost.cafe",
    linkLabel: "Open site",
    logo: { src: `${V}/cost-cafe.webp`, width: 800, height: 291 },
    logoSource: "https://swansonreed.biz/wp-content/uploads/2026/11/Cost_Cafe_Logo.png",
  },
  {
    slug: "innovation-cafe-academic-journals",
    name: "innovation.CAFE Academic Journals",
    description: "An academic journal on innovation policy, commercialization and productivity.",
    href: "https://innovationcafe.com",
    linkLabel: "Open site",
    logo: { src: `${V}/innovation-cafe-academic-journals.webp`, width: 800, height: 272 },
    logoSource: `${SR}/2026/11/academic-journal-header-white-bg-1-scaled.jpg`,
  },
  {
    slug: "rdtaxcases",
    name: "RDTaxCases.com",
    description: "This site: a case law database of R&D tax credit decisions.",
    href: "/",
    linkLabel: "Home page",
    logo: { src: `${V}/rdtaxcases.webp`, width: 300, height: 200 },
    logoSource: `${SR}/2026/09/rdtaxcases-300x200.webp`,
  },
];

/** A partner link that leaves the site (the brand's own site), as opposed to a page of this site. */
export const isExternal = (href: string) => /^https?:\/\//.test(href);
