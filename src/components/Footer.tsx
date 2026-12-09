import { SiteLink } from "@/components/SiteLink";
import { FooterLinks, type FooterCountry } from "@/components/FooterLinks";
import { hubAddress, hubPages } from "@/components/HubPage";
import { publishedCountries } from "@/data/published-countries";

const KINDS = [
  { kind: "glossary-term", label: "Glossary" },
  { kind: "faq-question", label: "FAQ" },
  { kind: "legislation-page", label: "Legislation" },
] as const;

/** The one place that names how a country is labelled in the footer. A country that is not listed uses its own name. */
const FOOTER_LABEL: Record<string, string> = { us: "USA" };

export function Footer() {
  // every country with published content: its list page, and its glossary, FAQ and legislation lists where it has such pages
  const countries: FooterCountry[] = publishedCountries().map((c) => {
    const label = FOOTER_LABEL[c.code] ?? c.name;
    return {
      code: c.code,
      label,
      href: c.href,
      links: KINDS.filter((k) => hubPages(c.code, k.kind).length > 0).map((k) => ({
        label: k.label,
        href: hubAddress(c.code, k.kind),
        aria: `${label} ${k.label}`,
      })),
    };
  });
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-10 text-sm text-slate-600 sm:pb-10">
        <FooterLinks countries={countries} />
        <p className="max-w-2xl">
          RDTAXCASES.com is the most extensive database of international R&D
          tax credit cases on the internet, a Swanson Reed database.
        </p>
        <p className="mt-4 text-xs text-slate-600">
          &copy; {new Date().getFullYear()} Swanson Reed. All rights reserved.{" "}
          <SiteLink
            href="/partners"
            className="underline underline-offset-2 hover:text-slate-900"
          >
            Partners
          </SiteLink>{" "}
          &middot;{" "}
          <SiteLink
            href="/copyright"
            className="underline underline-offset-2 hover:text-slate-900"
          >
            Copyright
          </SiteLink>
        </p>
      </div>
    </footer>
  );
}
