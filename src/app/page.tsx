import { SiteLink } from "@/components/SiteLink";
import { usStateJurisdictions, usFederalJurisdiction } from "@/data/jurisdictions";
import { getCasesForJurisdiction, getUsCases } from "@/data/cases";
import { countries } from "@/data/countries";
import { countryHref, US_HOME } from "@/lib/urls";

export const metadata = {
  alternates: { canonical: "/" },
};

/** Every country with published cases and its own count: the United States first, then the others by name. */
function countriesWithCases() {
  return [
    { name: "United States", href: US_HOME, count: getUsCases().length },
    ...countries
      .map((c) => ({ name: c.name, href: countryHref(c.slug), count: getCasesForJurisdiction("country", c.slug).length }))
      .filter((c) => c.count > 0)
      .sort((a, b) => a.name.localeCompare(b.name)),
  ];
}

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="border-b border-slate-200 bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            International R&amp;D Tax Credit Case Law Database
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            The most extensive database of international R&amp;D tax credit
            cases on the internet, a Swanson Reed database.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <SiteLink
              href="/us/states"
              className="rounded-md bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
            >
              Browse USA States
            </SiteLink>
            <SiteLink
              href="/us/federal"
              className="rounded-md border border-blue-700 px-6 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              Browse USA Federal
            </SiteLink>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pt-16">
        <h2 className="text-xl font-semibold text-slate-900">Cases by country</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Case write-ups drawn from real, verified R&amp;D tax credit decisions,
          with more added on an ongoing basis.
        </p>
        <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3" data-country-list>
          {countriesWithCases().map((c) => (
            <li key={c.href}>
              <SiteLink
                href={c.href}
                className="block rounded-lg border border-slate-200 p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >
                <h3 className="text-lg font-semibold text-slate-900">{c.name}</h3>
                <p className="mt-2 text-sm text-slate-600">
                  {c.count} published case write-up{c.count === 1 ? "" : "s"}
                </p>
              </SiteLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <h2 className="text-xl font-semibold text-slate-900">
          United States
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          {usStateJurisdictions.length} states plus the federal jurisdiction.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <SiteLink
            href="/us/states"
            className="rounded-lg border border-slate-200 p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <h3 className="text-lg font-semibold text-slate-900">
              USA States
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              All 50 states, each with a dedicated section for state-level
              R&amp;D tax credit case law.
            </p>
          </SiteLink>
          <SiteLink
            href="/us/federal"
            className="rounded-lg border border-slate-200 p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <h3 className="text-lg font-semibold text-slate-900">
              {usFederalJurisdiction.name}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Federal R&amp;D tax credit cases (U.S. Tax Court, Court of
              Federal Claims, and federal appellate decisions).
            </p>
          </SiteLink>
        </div>
      </section>
    </div>
  );
}
