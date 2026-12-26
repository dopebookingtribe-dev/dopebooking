import { describe, expect, it } from "vitest";
import { mosaicSpan } from "./mosaic";

/** Packs tiles the way `grid-auto-flow: row dense` does. */
function holes(count: number, columns: number) {
  const taken = new Set<string>();
  for (let i = 0; i < count; i++) {
    const span = mosaicSpan(i, count);
    const width = Math.min(
      columns,
      span.includes("sm:col-span-4") && columns === 4
        ? 4
        : span.includes("col-span-2")
          ? 2
          : 1,
    );
    const height = span.includes("row-span-2") ? 2 : 1;
    const cells = (row: number, column: number) =>
      Array.from({ length: height * width }, (_, k) => [
        row + Math.floor(k / width),
        column + (k % width),
      ]);
    place: for (let row = 0; ; row++) {
      for (let column = 0; column + width <= columns; column++) {
        const wanted = cells(row, column).map(String);
        if (wanted.some((cell) => taken.has(cell))) continue;
        wanted.forEach((cell) => taken.add(cell));
        break place;
      }
    }
  }
  const rows = Math.max(
    ...[...taken].map((cell) => Number(cell.split(",")[0])),
  );
  return (rows + 1) * columns - taken.size;
}

describe("mosaicSpan", () => {
  it.each([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 20, 21])(
    "closes a mosaic of %i photos without a hole",
    (count) => {
      expect(holes(count, 4)).toBe(0);
    },
  );
});
