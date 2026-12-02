import { getCasesForJurisdiction, getUsCases } from "@/data/cases";
import { countries } from "@/data/countries";
import { getPublishedPages } from "@/data/pages";
import { COUNTRIES_LIVE } from "@/lib/scope";
import { countryHref, US_HOME } from "@/lib/urls";

export interface PublishedCountry {
  /** Two-letter code, "us" for the United States. */
  code: string;
  name: string;
  /** The country's own list page. */
  href: string;
  caseCount: number;
}

/**
 * Every country that has published content (a case, or a glossary, FAQ or legislation page): the United States first, then the
 * others by name. This is THE list of countries for the menu, the header, the footer, the home page and the sitemap: a new country
 * appears in all of them by having something published. Server code only (it reads every case and page).
 */
export function publishedCountries(): PublishedCountry[] {
  const withPages = new Set(getPublishedPages().map((p) => p.country));
  const us = { code: "us", name: "United States", href: US_HOME, caseCount: getUsCases().length };
  const others = (COUNTRIES_LIVE ? countries : [])
    .map((c) => ({ code: c.slug, name: c.name, href: countryHref(c.slug), caseCount: getCasesForJurisdiction("country", c.slug).length }))
    .filter((c) => c.caseCount > 0 || withPages.has(c.code))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [us, ...others];
}
