import type { ReactNode } from "react";

export type Fact = [term: string, value: ReactNode];

/** Term and value pairs, one per line. Pairs without a value are left out. */
export function FactList({
  facts,
  className = "",
}: {
  facts: Fact[];
  className?: string;
}) {
  const rows = facts.filter(
    ([, value]) => value !== null && value !== undefined && value !== "",
  );
  if (!rows.length) return null;
  return (
    <dl className={`border-t border-line ${className}`}>
      {rows.map(([term, value]) => (
        <div
          key={term}
          className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 border-b border-line py-3"
        >
          <dt className="text-meta text-muted">{term}</dt>
          <dd className="text-meta">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
