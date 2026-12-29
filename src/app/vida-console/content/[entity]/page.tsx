import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Content", robots: noIndex };

export default function ContentPage() {
  return (
    <PlaceholderScreen
      screen="Screen 22"
      title="Content manager"
      description="Create, edit and publish portfolio content."
      route="/vida-console/content/[entity]"
    />
  );
}
