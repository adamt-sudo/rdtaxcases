import { HubPage, hubMetadata } from "@/components/HubPage";

// /gb/faq: the list of every faq page of the United Kingdom.
export const metadata = hubMetadata("gb", "faq-question");

export default function Page() {
  return <HubPage country="gb" kind="faq-question" />;
}
