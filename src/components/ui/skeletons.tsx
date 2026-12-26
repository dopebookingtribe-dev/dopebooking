import { Container } from "./container";

/** Placeholders shaped like the list they stand in for, so nothing jumps. */
export function ListSkeleton({
  kind = "cards",
  count = 3,
  filters = true,
}: {
  kind?: "cards" | "products" | "artists" | "media";
  count?: number;
  filters?: boolean;
}) {
  const grid = {
    cards: "sm:grid-cols-2 lg:grid-cols-3",
    media: "sm:grid-cols-2",
    products: "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
    artists: "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
  }[kind];
  const shape = {
    cards: "aspect-[3/2]",
    media: "aspect-[3/2]",
    products: "aspect-[4/5]",
    artists: "aspect-square rounded-full!",
  }[kind];
  return (
    <Container className="pb-section">
      <div aria-hidden>
        {filters ? (
          <div className="flex min-h-20 items-center">
            <div className="skeleton h-10 w-72 max-w-full" />
          </div>
        ) : (
          <div className="h-block" />
        )}
        <div className={`grid gap-gap ${grid}`}>
          {Array.from({ length: count }, (_, key) => (
            <div key={key}>
              <div className={`skeleton ${shape}`} />
              <div className="skeleton mt-4 h-5 w-2/3" />
              <div className="skeleton mt-2 h-4 w-1/3" />
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        Loading…
      </p>
    </Container>
  );
}

/** The top of a detail page while its record loads. */
export function DetailSkeleton() {
  return (
    <>
      <div aria-hidden className="border-b border-line">
        <Container className="page-grid items-center gap-y-8 py-12 lg:min-h-[26rem]">
          <div className="col-span-full lg:col-span-7">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton mt-6 h-16 w-4/5" />
            <div className="skeleton mt-5 h-5 w-1/2" />
          </div>
          <div className="skeleton col-span-full aspect-[3/2] lg:col-span-5" />
        </Container>
      </div>
      <p className="sr-only" role="status">
        Loading…
      </p>
    </>
  );
}

/** Where a form or a sign-in prompt is about to appear. */
export function FormSkeleton() {
  return (
    <div role="status">
      <div aria-hidden className="flex max-w-[40rem] flex-col gap-4">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-5 w-1/2" />
        <div className="skeleton mt-2 h-control w-44 rounded-full!" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
