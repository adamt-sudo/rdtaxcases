import { HubPage, hubMetadata } from "@/components/HubPage";

// /gb/legislation: the list of every legislation page of the United Kingdom.
export const metadata = hubMetadata("gb", "legislation-page");

export default function Page() {
  return <HubPage country="gb" kind="legislation-page" />;
}
