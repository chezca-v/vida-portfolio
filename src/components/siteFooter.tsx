// DESIGN_SLOT: site footer.
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Franchezca Natividad Z. Banayad</p>
        <a
          href="https://github.com/chezca-v"
          className="w-fit underline underline-offset-4 hover:text-foreground"
        >
          GitHub
        </a>
      </div>
    </footer>
  );
}
