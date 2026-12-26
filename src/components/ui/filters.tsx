import Link from "next/link";
import type { ReactNode } from "react";

/*
 * Two different controls that must not look alike:
 * - SectionTabs go to another page of the same section. They sit on the
 *   hero's bottom line and mark the open page with a bar on that line.
 * - Filter chips narrow the list on this page. They are compact, square
 *   cornered, and the active one is filled.
 */

export type TabItem = { href: string; label: string; current?: boolean };

export function SectionTabs({
  label,
  items,
}: {
  label: string;
  items: readonly TabItem[];
}) {
  return (
    <nav aria-label={label}>
      <ul className="scroll-row gap-6 sm:gap-8">
        {items.map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              className="relative inline-flex h-tabs items-center text-meta font-semibold text-muted transition-colors duration-(--duration-micro) after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t-sm after:bg-transparent hover:text-text focus-visible:-outline-offset-2 aria-[current=page]:text-text aria-[current=page]:after:bg-accent"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const chipBase =
  "inline-flex min-h-10 items-center gap-2 rounded-control px-3.5 text-meta font-medium whitespace-nowrap text-muted transition-colors duration-(--duration-micro) hover:bg-surface-2 hover:text-text pointer-coarse:min-h-control";
export const chipClass = `${chipBase} aria-[current=true]:bg-text aria-[current=true]:text-bg aria-[pressed=true]:bg-text aria-[pressed=true]:text-bg aria-selected:bg-text aria-selected:text-bg`;
const quietChipClass = `${chipBase} aria-[current=true]:bg-surface-2 aria-[current=true]:text-text`;

/** Filter by link, so a filtered list has its own address. */
export function FilterChip({
  href,
  active,
  count,
  quiet = false,
  children,
}: {
  href: string;
  active: boolean;
  count?: number;
  /** For a second filter next to the main one. */
  quiet?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      scroll={false}
      className={quiet ? quietChipClass : chipClass}
    >
      {children}
      {count === undefined ? null : (
        <span className="font-label text-label opacity-65">{count}</span>
      )}
    </Link>
  );
}

/** One row of chips: scrolls sideways on phones, never wraps into a block. */
export function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <nav aria-label={label} className="min-w-0">
      <ul className="scroll-row -my-1 gap-1 py-1">{children}</ul>
    </nav>
  );
}

/** The bar between hero and list: filters left, count and sorting right. */
export function FilterBar({
  children,
  result,
  clearHref,
}: {
  children: ReactNode;
  /** e.g. "6 products". Announced when it changes. */
  result?: string;
  clearHref?: string | null;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 lg:min-h-20 lg:flex-nowrap lg:gap-x-8">
      <div className="contents min-w-0 lg:flex lg:items-center lg:gap-x-6 max-sm:[&>*:first-child]:basis-full max-lg:[&>*:first-child:not(:only-child)]:basis-full max-lg:[&>*:not(:first-child)_ul]:mx-0 max-lg:[&>*:not(:first-child)_ul]:px-0">
        {children}
      </div>
      {result ? (
        <p className="flex shrink-0 items-center gap-4 text-meta text-muted">
          <span role="status">{result}</span>
          {clearHref ? (
            <Link
              href={clearHref}
              scroll={false}
              className="-my-2 inline-flex min-h-10 items-center text-text underline decoration-line-strong underline-offset-4 hover:decoration-accent"
            >
              Clear filters
            </Link>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
