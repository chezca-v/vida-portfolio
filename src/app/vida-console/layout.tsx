import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";

// Stealth is not security: real owner checks arrive with auth in Wave 2.
export const metadata: Metadata = {
  title: { default: "Console", template: "%s · Console" },
  robots: noIndex,
};

export default function ConsoleLayout({ children }: LayoutProps<"/vida-console">) {
  return <main className="flex flex-1 flex-col">{children}</main>;
}
