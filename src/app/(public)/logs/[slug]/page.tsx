import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";

export const metadata: Metadata = { title: "Build log" };

export default function BuildLogPage() {
  return (
    <PlaceholderScreen
      screen="Screen 18"
      title="Build log"
      description="One build log entry. The reader will be built in Wave 3."
      route="/logs/[slug]"
    />
  );
}
