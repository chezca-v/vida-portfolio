import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/placeholderScreen";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { title: "Vault", robots: noIndex };

export default function VaultPage() {
  return (
    <PlaceholderScreen
      screen="Screen 20"
      title="Vault login"
      description="Owner login gate. It will use Neon Managed Better Auth."
      route="/vida-console/vault"
    />
  );
}
