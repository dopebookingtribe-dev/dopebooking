import Link from "next/link";
import { Picture } from "@/components/ui/picture";
import { PageSection } from "@/components/ui/section";
import { photoCredit } from "@/lib/photo-credit";
import { CONTAINERS } from "@/modules/media/image-specs";
import { PAGES, type PageKey } from "../pages";
import {
  collectImageIds,
  getImagesByIds,
  getPublishedPage,
  getSiteSettings,
} from "../queries";
import type { PageContent } from "../schema";

const SECTIONS: PageKey[] = ["music", "art-gallery", "gallery"];

/** The words and picture a page introduces itself with. */
function introduction(content: PageContent) {
  const opening = content.sections.find((section) => section.visible);
  const body =
    opening?.type === "hero" || opening?.type === "art"
      ? opening.content.body
      : "";
  return { body, image: collectImageIds(content).at(0) };
}

/**
 * Music, art and media next to each other, like three posters on one wall.
 * Every word and picture comes from the page it leads to, so editing that
 * page updates this too.
 */
export async function CultureIndex() {
  const [{ nav }, ...pages] = await Promise.all([
    getSiteSettings(),
    ...SECTIONS.map((key) => getPublishedPage(key)),
  ]);
  const entries = SECTIONS.map((key, index) => {
    const content = pages[index];
    const { path, title } = PAGES[key];
    return {
      key,
      path,
      // What the menu calls the section ("Media", not "Photos").
      title: nav.find((item) => item.href === path)?.label ?? title,
      ...introduction({
        ...content,
        // The share image is made for link previews, not for this.
        seo: { ...content.seo, image: "" },
      }),
    };
  });
  const images = await getImagesByIds(
    entries.flatMap((entry) => (entry.image ? [entry.image] : [])),
  );

  return (
    <PageSection label="Music, art and media">
      <h2 className="sr-only">Music, art and media</h2>
      <ul className="grid gap-x-1 gap-y-8 md:grid-cols-3">
        {entries.map((entry, index) => {
          const image = entry.image ? images[entry.image] : undefined;
          return (
            <li key={entry.key}>
              <Link href={entry.path} className="group block">
                <div
                  className={`relative ${CONTAINERS.culturePoster} overflow-hidden bg-surface-2 max-md:rounded-media ${index === 0 ? "md:rounded-l-media" : ""} ${index === entries.length - 1 ? "md:rounded-r-media" : ""}`}
                >
                  {image ? (
                    <Picture
                      image={image}
                      decorative
                      sizes="(min-width: 768px) 31vw, 92vw"
                      className="zoom-on-hover"
                    />
                  ) : null}
                  {image?.credit ? (
                    <p className="absolute right-0 bottom-0 rounded-tl-badge bg-bg/80 px-2.5 py-1 font-label text-label">
                      {photoCredit(image.credit)}
                    </p>
                  ) : null}
                </div>
                <div className="mt-4 md:pr-8">
                  <h3 className="font-display text-section transition-colors duration-(--duration-micro) group-hover:text-accent">
                    {entry.title}
                  </h3>
                  {entry.body ? (
                    <p className="mt-2 line-clamp-3 max-w-[44ch] text-pretty text-muted">
                      {entry.body}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </PageSection>
  );
}
