// DESIGN_SLOT: temporary homepage, replaced by Screens 1-12 in Wave 1.
export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-4 py-16 sm:px-6 sm:py-24">
      <p className="text-sm text-muted-foreground">In development</p>
      <h1 className="text-4xl font-semibold tracking-tight">
        Franchezca Natividad Z. Banayad
      </h1>
      <p className="text-lg text-muted-foreground">
        This portfolio is being built. Projects and experience will appear here.
      </p>
      <a
        className="w-fit underline underline-offset-4"
        href="https://github.com/chezca-v"
      >
        View GitHub profile
      </a>
    </section>
  );
}
