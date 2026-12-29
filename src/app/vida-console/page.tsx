import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Console", robots: noIndex };

export default function ConsoleOverviewPage() {
  return (
    <PlaceholderScreen
      screen="Screen 21"
      title="Console overview"
      description="Leads, vouch queue and VIDA logs. Sign-in is not wired yet."
      route="/vida-console"
    />
  );
}
