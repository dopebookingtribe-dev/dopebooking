import { describe, expect, it } from "vitest";
import { photoCredit } from "./photo-credit";

describe("photoCredit", () => {
  it("names the photographer", () => {
    expect(photoCredit("Jane Doe")).toBe("Photo: Jane Doe");
    expect(photoCredit("Aino Korhonen")).toBe("Photo: Aino Korhonen");
  });

  it("doesn't call an AI illustration a photo", () => {
    expect(photoCredit("AI illustration")).toBe("AI illustration");
  });
});
