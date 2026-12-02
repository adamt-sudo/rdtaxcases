import { HubPage, hubMetadata } from "@/components/HubPage";

// /gb/glossary: the list of every glossary page of the United Kingdom.
export const metadata = hubMetadata("gb", "glossary-term");

export default function Page() {
  return <HubPage country="gb" kind="glossary-term" />;
}
