import { describe, expect, it } from "vitest";
import { justifiedRows } from "./justified";

describe("justifiedRows", () => {
  it("keeps every picture, in order", () => {
    const ratios = [1.5, 0.75, 1, 1.5, 2, 0.66, 1, 1.33];
    const rows = justifiedRows(ratios, 4.4);
    expect(rows.flat()).toEqual(ratios.map((_, index) => index));
    expect(rows.length).toBeGreaterThan(1);
  });
  it("copes with one picture and none", () => {
    expect(justifiedRows([1.5], 4.4)).toEqual([[0]]);
    expect(justifiedRows([], 4.4)).toEqual([]);
  });
});
