import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Analytics", robots: noIndex };

export default function AnalyticsPage() {
  return (
    <PlaceholderScreen
      screen="Screen 26"
      title="Analytics"
      description="Daily project metrics and PostHog links."
      route="/vida-console/analytics"
    />
  );
}
