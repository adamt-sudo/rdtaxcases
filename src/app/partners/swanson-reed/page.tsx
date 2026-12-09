import { SiteLink } from "@/components/SiteLink";
import { swansonReedRegions } from "@/data/swanson-reed-sites";
import { swansonReedContact } from "@/data/contact";

export const metadata = {
  alternates: { canonical: "/partners/swanson-reed" },
  title: "Swanson Reed sites | RDTAXCASES.com",
  description:
    "RDTAXCASES.com is a Swanson Reed database. Swanson Reed has an office or an affiliate in each of the countries listed, by region.",
};

/**
 * The ISO code of a flag emoji ("🇨🇦" -> "ca"), which names its image in /brand/flags/v1/ (the circle-flags set, MIT,
 * copied there by scripts/copy-flags.mjs). Emoji flags are not drawn on Windows, so the page shows the images instead.
 */
const flagCode = (flag: string) => [...flag].map((c) => String.fromCharCode(c.codePointAt(0)! - 0x1f1e6 + 97)).join("");

/** The address shown for a site: its domain and path, without https:// and the closing slash. */
const shown = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function SwansonReedPage() {
  return (
    <div className="flex flex-col">
      <section className="border-b border-slate-200 bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
            <SiteLink href="/partners" className="underline underline-offset-2 hover:text-slate-900">
              Partners
            </SiteLink>
            <span aria-hidden="true" className="mx-2">
              ›
            </span>
            <span>Swanson Reed</span>
          </nav>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Swanson Reed</h1>
          <p className="mt-4 max-w-2xl text-base text-slate-600">
            RDTAXCASES.com is a Swanson Reed database. Swanson Reed has an office or an affiliate in each of the
            countries below.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-12" data-swanson-reed-sites>
        <h2 className="text-xl font-semibold text-slate-900">Swanson Reed sites</h2>
        <p className="mt-2 text-sm text-slate-600">By region.</p>
        {swansonReedRegions.map((r) => (
          <div key={r.name} className="mt-8">
            <h3 className="text-base font-semibold text-slate-900">{r.name}</h3>
            <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
              {r.sites.map((s) => (
                <li
                  key={s.href}
                  className="flex items-center justify-between gap-4 border-b border-slate-100 py-2 text-sm"
                >
                  <span className="flex items-center gap-2 text-slate-800">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are not optimised */}
                    <img
                      src={`/brand/flags/v1/${flagCode(s.flag)}.svg`}
                      alt=""
                      width={20}
                      height={20}
                      loading="lazy"
                      data-flag={flagCode(s.flag)}
                      className="h-5 w-5 shrink-0"
                    />
                    {s.country}
                  </span>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    className="text-blue-700 underline underline-offset-2 hover:text-blue-900"
                    aria-label={`Swanson Reed ${s.country}: ${shown(s.href)}`}
                  >
                    {shown(s.href)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="mt-10 text-sm text-slate-600">
          Looking for an office not listed here?{" "}
          <a
            href={swansonReedContact.bookACallUrl}
            target="_blank"
            rel="noopener"
            className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900"
          >
            Book a call
          </a>{" "}
          with Swanson Reed.
        </p>
        <p className="mt-6">
          <SiteLink href="/partners" className="text-sm font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900">
            ← All partners
          </SiteLink>
        </p>
      </section>
    </div>
  );
}
