import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Proposal", robots: noIndex };

export default function ProposalPage() {
  return (
    <PlaceholderScreen
      screen="Screen 24"
      title="Custom proposal"
      description="Private proposal page. It will be built in Wave 3."
      route="/for/[slug]"
    />
  );
}
