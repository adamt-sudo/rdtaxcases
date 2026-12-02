"use client";

import { usePathname, useRouter } from "next/navigation";
import { useId } from "react";

/** The jurisdiction the visitor is in, so the box names the page being read: "" (no choice) outside any jurisdiction. */
function currentValue(pathname: string, values: string[]): string {
  if (pathname === "/us/states" || pathname.startsWith("/us/states/")) return "/us/states";
  if (pathname === "/us/federal") return "/us/federal";
  const first = (pathname.match(/^\/[a-z]{2}(?=\/|$)/) ?? [""])[0];
  return values.includes(first) ? first : "";
}

/** The jurisdiction menu. `countries` are the countries with published content outside the USA (src/data/published-countries.ts). */
export function CountryDropdown({ countries }: { countries: { name: string; href: string }[] }) {
  const router = useRouter();
  const selectId = useId();
  const pathname = usePathname() ?? "/";
  const options = [
    { value: "/us/states", label: "USA (States)" },
    { value: "/us/federal", label: "USA (Federal)" },
    ...countries.map((c) => ({ value: c.href, label: c.name })),
  ];

  return (
    <div className="flex w-full flex-col gap-1 sm:w-auto">
      <label htmlFor={selectId} className="sr-only">
        Select a jurisdiction
      </label>
      <select
        id={selectId}
        value={currentValue(pathname, options.map((o) => o.value))}
        onChange={(e) => {
          const value = e.target.value;
          if (value) router.push(value);
        }}
        data-jurisdiction-menu
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 sm:w-auto sm:min-w-[220px]"
      >
        <option value="" disabled>
          Select a jurisdiction
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
