import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Vouch links", robots: noIndex };

export default function VouchLinksPage() {
  return (
    <PlaceholderScreen
      screen="Screen 23"
      title="Vouch links"
      description="Generate single-use vouch tokens."
      route="/vida-console/vouch-links"
    />
  );
}
