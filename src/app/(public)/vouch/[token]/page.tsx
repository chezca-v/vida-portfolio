import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Vouch", robots: noIndex };

export default function VouchPage() {
  return (
    <PlaceholderScreen
      screen="Screen 19"
      title="Leave a vouch"
      description="Single-use testimonial form. It will be built in Wave 2."
      route="/vouch/[token]"
    />
  );
}
