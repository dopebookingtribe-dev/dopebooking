import type { ReactNode } from "react";

/** The title of a working page (cart, order, booking form, legal text). */
export function PageTitle({
  title,
  note,
  aside,
}: {
  title: string;
  note?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pt-7 sm:pt-10 lg:pt-14">
      <div>
        <h1 className="font-display text-title text-balance [overflow-wrap:break-word]">
          {title}
        </h1>
        {note ? (
          <div className="mt-3 max-w-[60ch] text-lead text-muted lg:mt-4">
            {note}
          </div>
        ) : null}
      </div>
      {aside}
    </header>
  );
}
