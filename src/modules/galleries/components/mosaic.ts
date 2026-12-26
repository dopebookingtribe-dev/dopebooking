const BIG = "col-span-2 row-span-2";
const WIDE = "col-span-2";
/*
 * How many photos of a set of seven go wide, by the size of the set, so that
 * a mosaic of any number of photos closes without a hole.
 */
const WIDE_IN_SET = [0, 0, 0, 2, 1, 0, 3, 2];

export function mosaicSpan(index: number, count: number): string {
  const set = Math.floor(index / 7);
  const size = Math.min(7, count - set * 7);
  const place = index % 7;
  if (size === 1) return "col-span-2 sm:col-span-4";
  if (size === 2 || place === 0) return BIG;
  return size - place <= WIDE_IN_SET[size] ? WIDE : "";
}
