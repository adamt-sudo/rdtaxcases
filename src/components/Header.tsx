import Image from "next/image";
import { SiteLink } from "@/components/SiteLink";
import { CountryDropdown } from "./CountryDropdown";
import { swansonReedContact } from "@/data/contact";
import { publishedCountries } from "@/data/published-countries";

export function Header() {
  // the countries besides the USA (which has its two links): every one with published content
  const others = publishedCountries().filter((c) => c.code !== "us");
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <SiteLink href="/" className="flex items-center">
          <Image
            src="/branding/logo-full.png"
            alt="RDTAXCASES.com: International R&D Tax Credit Case Law Database"
            width={280}
            height={58}
            priority
            className="h-12 w-auto sm:h-16"
          />
        </SiteLink>
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <SiteLink
            href="/us/states"
            className="text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            USA States
          </SiteLink>
          <SiteLink
            href="/us/federal"
            className="text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            USA Federal
          </SiteLink>
          {others.map((c) => (
            <SiteLink
              key={c.code}
              href={c.href}
              data-header-country={c.code}
              className="text-sm font-medium text-slate-700 hover:text-blue-700"
            >
              {c.name}
            </SiteLink>
          ))}
          <SiteLink
            href="/search"
            className="text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            Search
          </SiteLink>
          <SiteLink
            href="/about"
            className="text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            About
          </SiteLink>
          <SiteLink
            href="/partners"
            className="text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            Partners
          </SiteLink>
          <SiteLink
            href="/contact"
            className="text-sm font-medium text-slate-700 hover:text-blue-700"
          >
            Contact
          </SiteLink>
          <a
            href={swansonReedContact.bookACallUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
          >
            Book a Call
          </a>
          <CountryDropdown countries={others.map((c) => ({ name: c.name, href: c.href }))} />
        </nav>
      </div>
    </header>
  );
}
