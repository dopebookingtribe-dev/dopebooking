import { describe, expect, it } from "vitest";
import { navState, type NavItem } from "./nav-active";

const media: NavItem = {
  label: "Media",
  href: "/gallery",
  children: [
    { label: "Photos", href: "/gallery", description: "" },
    { label: "Videos", href: "/videos", description: "" },
  ],
};

describe("navState", () => {
  it("marks the open page", () => {
    expect(navState(media, "/gallery")).toBe("page");
  });
  it("marks the group of a page inside it, detail pages included", () => {
    expect(navState(media, "/videos")).toBe("true");
    expect(navState(media, "/videos/some-set")).toBe("true");
  });
  it("leaves everything else alone", () => {
    expect(navState(media, "/")).toBeUndefined();
    expect(navState(media, "/gallery-of-something")).toBeUndefined();
    expect(navState(media, null)).toBeUndefined();
  });
});
