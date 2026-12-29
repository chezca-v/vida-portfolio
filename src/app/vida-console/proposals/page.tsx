import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Proposals", robots: noIndex };

export default function ProposalsPage() {
  return (
    <PlaceholderScreen
      screen="Screen 25"
      title="Proposal builder"
      description="Build proposals and track their status."
      route="/vida-console/proposals"
    />
  );
}
