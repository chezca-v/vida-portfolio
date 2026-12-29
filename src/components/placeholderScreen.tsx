// DESIGN_SLOT: placeholder screen shell, replaced when each screen is built.
type PlaceholderScreenProps = {
  screen: string;
  title: string;
  description: string;
  route: string;
};

export function PlaceholderScreen({
  screen,
  title,
  description,
  route,
}: PlaceholderScreenProps) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-16 sm:px-6 sm:py-24">
      <p className="text-sm text-muted-foreground">
        {screen} · placeholder
      </p>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="text-lg text-muted-foreground">{description}</p>
      <p className="w-fit rounded-md border border-border bg-secondary px-2 py-1 font-mono text-sm text-secondary-foreground">
        {route}
      </p>
    </section>
  );
}
