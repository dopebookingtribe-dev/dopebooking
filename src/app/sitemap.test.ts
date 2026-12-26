import { describe, expect, it, vi } from "vitest";
import sitemap from "./sitemap";

const pair = (name: string) => [
  { slug: `${name}-real`, isDemo: false },
  { slug: `${name}-sample`, isDemo: true },
];

vi.mock("@/modules/artists/queries", () => ({
  getPublishedArtists: async () => pair("artist"),
}));
vi.mock("@/modules/events/queries", () => ({
  getPublishedEvents: async () => ({ upcoming: pair("event"), past: [] }),
}));
vi.mock("@/modules/galleries/queries", () => ({
  getPublishedGalleries: async () => pair("gallery"),
}));
vi.mock("@/modules/videos/queries", () => ({
  getPublishedVideos: async () => pair("video"),
}));
vi.mock("@/modules/marketplace/queries", () => ({
  getShopProducts: async () => pair("product"),
}));
vi.mock("@/modules/music/queries", () => ({
  getPublishedReleases: async () => ({ releases: [] }),
  releaseHref: () => "",
}));
vi.mock("@/modules/art/queries", () => ({
  getArtCatalog: async () => ({
    exhibitions: pair("exhibition"),
    artists: pair("painter"),
    works: pair("work"),
  }),
}));
vi.mock("@/modules/posts/queries", () => ({
  getPublishedPosts: async () => pair("post"),
}));

describe("sitemap", () => {
  it("lists real records and leaves out samples", async () => {
    const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname);
    expect(paths).toContain("/news/post-real");
    expect(paths).toContain("/services/production");
    expect(paths.filter((path) => path.endsWith("-real"))).toHaveLength(9);
    expect(paths.filter((path) => path.endsWith("-sample"))).toEqual([]);
  });
});
