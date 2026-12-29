import Link from "next/link";

// Public routes only. Never add /vida-console, /vouch or /for links here.
const navLinks = [
  { href: "/", label: "Home" },
  { href: "/health", label: "Health" },
] as const;

// DESIGN_SLOT: site header.
export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="font-semibold tracking-tight">
          Vida Portfolio
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-4 text-sm">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
