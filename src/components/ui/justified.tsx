import type { CSSProperties, ReactNode } from "react";

/**
 * Splits pictures into rows of similar width, keeping their order. Each row's
 * widths follow the pictures' own shapes, so nothing is cropped and both
 * edges line up with the page.
 */
export function justifiedRows(ratios: number[], perRow: number): number[][] {
  const total = ratios.reduce((sum, ratio) => sum + ratio, 0);
  const count = Math.max(1, Math.round(total / perRow));
  const rows: number[][] = Array.from({ length: count }, () => []);
  let done = 0;
  ratios.forEach((ratio, index) => {
    const middle = done + ratio / 2;
    rows[Math.min(count - 1, Math.floor((middle / total) * count))].push(index);
    done += ratio;
  });
  return rows.filter((row) => row.length);
}

/**
 * Pictures in full, in reading order, filling the container's width. On
 * phones two or so share a row; from 768 px the rows are balanced.
 */
export function JustifiedGallery<T>({
  items,
  ratio,
  perRow = 4.4,
  maxHeight = "34rem",
  renderItem,
  itemKey,
  strip = false,
  className = "",
}: {
  items: T[];
  ratio: (item: T) => number;
  /** Width-to-height sum of a full row: more means smaller pictures. */
  perRow?: number;
  /** Stops a row of one or two from growing too tall. */
  maxHeight?: string;
  renderItem: (item: T, index: number) => ReactNode;
  itemKey: (item: T) => string;
  /** On phones: one row to swipe instead of several. */
  strip?: boolean;
  className?: string;
}) {
  const ratios = items.map(ratio);
  const rows = justifiedRows(ratios, perRow);
  return (
    <div
      role="list"
      className={`flex gap-x-3 gap-y-5 md:flex-col md:gap-y-gap ${strip ? "max-md:scroll-row" : "flex-wrap md:flex-nowrap"} ${className}`}
    >
      {rows.map((row) => (
        <div
          key={row[0]}
          role="presentation"
          className="contents md:flex md:gap-x-gap"
          style={
            {
              maxWidth: `calc(${row.reduce((sum, i) => sum + ratios[i], 0).toFixed(3)} * ${maxHeight})`,
            } as CSSProperties
          }
        >
          {row.map((index) => (
            <div
              key={itemKey(items[index])}
              role="listitem"
              style={{ "--r": ratios[index].toFixed(4) } as CSSProperties}
              className={
                strip
                  ? "w-[calc(var(--r)*13.5rem)] max-w-[82vw] shrink-0 md:w-auto md:max-w-none md:min-w-0 md:[flex:var(--r)_1_0%] md:shrink"
                  : "max-w-[calc(var(--r)*24rem)] min-w-0 [flex:var(--r)_1_calc(var(--r)*8.5rem)] md:max-w-none md:[flex:var(--r)_1_0%]"
              }
            >
              {renderItem(items[index], index)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
