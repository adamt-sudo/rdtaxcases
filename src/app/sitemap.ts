import type { MetadataRoute } from "next";
import { cases } from "@/data/cases";
import { usStateJurisdictions } from "@/data/jurisdictions";
import { publishedCountries } from "@/data/published-countries";
import { getPublishedPages } from "@/data/pages";
import { hubAddress, hubCountries, hubPages } from "@/components/HubPage";
import { absolute, caseHref, stateHref, US_FEDERAL, US_HOME, US_STATES } from "@/lib/urls";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absolute("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absolute(US_HOME), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: absolute(US_STATES), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: absolute(US_FEDERAL), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    // Country pages without any published content are not in the sitemap (the USA's is listed above).
    ...publishedCountries()
      .filter((c) => c.code !== "us")
      .map((c) => ({
        url: absolute(c.href),
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      })),
    { url: absolute("/search"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: absolute("/about"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/partners"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absolute("/partners/swanson-reed"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absolute("/contact"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: absolute("/copyright"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const stateRoutes: MetadataRoute.Sitemap = usStateJurisdictions.map((j) => ({
    url: absolute(stateHref(j.slug)),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const caseRoutes: MetadataRoute.Sitemap = cases.map((c) => ({
    url: absolute(caseHref(c)),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Glossary terms, laws and FAQ questions that are published (a preview page is not listed).
  const pageRoutes: MetadataRoute.Sitemap = getPublishedPages().map((p) => ({
    url: absolute(p.address),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // The list pages (/us/glossary, /us/faq, /us/legislation), when they have at least one page.
  const hubRoutes: MetadataRoute.Sitemap = hubCountries().flatMap((c) =>
    (["glossary-term", "faq-question", "legislation-page"] as const)
      .filter((kind) => hubPages(c.code, kind).length > 0)
      .map((kind) => ({ url: absolute(hubAddress(c.code, kind)), lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
  );

  return [...staticRoutes, ...hubRoutes, ...stateRoutes, ...caseRoutes, ...pageRoutes];
}
