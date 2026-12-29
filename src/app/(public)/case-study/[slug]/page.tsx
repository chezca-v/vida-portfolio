import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";

export const metadata: Metadata = { title: "Case study" };

export default function CaseStudyPage() {
  return (
    <PlaceholderScreen
      screen="Screen 13"
      title="Case study"
      description="Problem, system architecture, trade-offs and measured results."
      route="/case-study/[slug]"
    />
  );
}
