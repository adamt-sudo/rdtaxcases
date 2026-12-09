import { SiteLink } from "@/components/SiteLink";
import { partners } from "@/data/partners";

/**
 * A strip of every partner logo that scrolls on its own (CSS only, see .partner-track in globals.css). The track is
 * written twice so the loop has no gap; the copy is hidden from screen readers. The strip pauses on hover and does not
 * move for visitors who ask for reduced motion (it can then be scrolled by hand). The logos and the order are those of
 * the partners page (src/data/partners.ts).
 */
export function PartnerCarousel() {
  const logos = (copy: boolean) =>
    partners.map((p) => (
      <li key={`${copy ? "b" : "a"}-${p.slug}`} className="flex h-24 w-44 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are not optimised */}
        <img
          src={p.logo.src}
          alt={copy ? "" : `${p.name} logo`}
          width={p.logo.width}
          height={p.logo.height}
          loading="lazy"
          className="max-h-full w-auto max-w-full object-contain"
        />
      </li>
    ));
  return (
    <section className="border-t border-slate-200 bg-slate-50 py-12" aria-labelledby="partners-heading" data-partner-carousel>
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-4 px-6">
        <h2 id="partners-heading" className="text-xl font-semibold text-slate-900">
          Our partners
        </h2>
        <SiteLink href="/partners" className="text-sm font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900">
          All partners
        </SiteLink>
      </div>
      <div className="partner-viewport mt-6 overflow-hidden">
        <div className="partner-track flex w-max">
          <ul className="flex gap-4 pr-4">{logos(false)}</ul>
          <ul className="flex gap-4 pr-4" aria-hidden="true">
            {logos(true)}
          </ul>
        </div>
      </div>
    </section>
  );
}
