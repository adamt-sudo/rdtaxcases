import { SiteLink } from "@/components/SiteLink";
import { isExternal, partners } from "@/data/partners";

export const metadata = {
  alternates: { canonical: "/partners" },
  title: "Partners | RDTAXCASES.com",
  description:
    "Swanson Reed and the firms and projects that work alongside RDTAXCASES.com, a Swanson Reed database.",
};

const linkClass = "text-sm font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900";

export default function PartnersPage() {
  return (
    <div className="flex flex-col">
      <section className="border-b border-slate-200 bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Partners</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Partners</h1>
          <p className="mt-4 max-w-2xl text-base text-slate-600">
            Firms and projects that work alongside RDTAXCASES.com, a Swanson Reed database.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-12">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-partner-list>
          {partners.map((p) => (
            <li
              key={p.slug}
              data-partner={p.slug}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex h-28 items-center justify-center rounded-xl border border-slate-200 bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are not optimised */}
                <img
                  src={p.logo.src}
                  alt={`${p.name} logo`}
                  width={p.logo.width}
                  height={p.logo.height}
                  loading="lazy"
                  className="max-h-full w-auto max-w-full object-contain"
                />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">{p.name}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.description}</p>
              <p className="mt-4">
                {isExternal(p.href) ? (
                  <a href={p.href} target="_blank" rel="noopener" className={linkClass} aria-label={`${p.name}: open site`}>
                    {p.linkLabel}
                  </a>
                ) : (
                  <SiteLink href={p.href} className={linkClass} aria-label={`${p.name}: ${p.linkLabel.toLowerCase()}`}>
                    {p.linkLabel}
                  </SiteLink>
                )}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-sm text-slate-500">Listed for information. A listing is not a recommendation of any service.</p>
      </section>
    </div>
  );
}
