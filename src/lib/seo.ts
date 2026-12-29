import type { Metadata } from "next";

// Pages that must never appear in search results (private or utility routes).
export const noIndex: Metadata["robots"] = { index: false, follow: false };
