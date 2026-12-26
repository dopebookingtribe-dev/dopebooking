"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DemoBadge } from "@/components/ui/demo-badge";
import { JustifiedGallery } from "@/components/ui/justified";
import type { ArtworkCard } from "../queries";
import { artworkLines } from "../format";
import { Lightbox, type ViewerItem } from "@/components/ui/lightbox";

export function toViewerItem(work: ArtworkCard): ViewerItem | null {
  if (!work.image) return null;
  return {
    id: work.id,
    url: work.image.url,
    alt: work.image.alt,
    width: work.image.width,
    height: work.image.height,
    title: work.title,
    credits: work.credits.map((c) => ({
      name: c.artist.name,
      href: `/art-gallery/artists/${c.artist.slug}`,
    })),
    lines: artworkLines(work),
    description: work.description,
    href: `/art-gallery/works/${work.slug}`,
    credit: work.image.credit,
  };
}

/** Title, maker and medium, as on a gallery wall. */
export function WallLabel({
  work,
  showCredits = true,
}: {
  work: ArtworkCard;
  showCredits?: boolean;
}) {
  const makers = work.credits.map((c) => c.artist.name).join(" & ");
  return (
    <>
      <span className="font-serif-art text-[1.25rem] leading-snug text-text italic sm:text-[1.375rem]">
        {work.title}
      </span>
      {showCredits && makers ? (
        <span className="mt-0.5 block text-meta text-muted">{makers}</span>
      ) : null}
    </>
  );
}

/**
 * Artworks hung in rows at their own shape (never cropped), each with a wall
 * label. Selecting one opens the viewer; the title links to its page.
 */
export function ArtworkGrid({
  works,
  showCredits = true,
  showDemo = true,
}: {
  works: ArtworkCard[];
  showCredits?: boolean;
  showDemo?: boolean;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const viewable = works.filter((work) => work.image);
  const items = viewable
    .map(toViewerItem)
    .filter((item): item is ViewerItem => !!item);

  return (
    <>
      <JustifiedGallery
        items={works}
        ratio={(work) =>
          work.image ? work.image.width / work.image.height : 1
        }
        itemKey={(work) => work.id}
        perRow={3.4}
        className="gap-y-7! md:gap-y-9!"
        renderItem={(work) => (
          <figure>
            {work.image ? (
              <button
                type="button"
                onClick={() => setIndex(viewable.indexOf(work))}
                className="group relative block w-full cursor-zoom-in overflow-hidden bg-surface-2"
                style={{
                  aspectRatio: `${work.image.width} / ${work.image.height}`,
                }}
              >
                <Image
                  src={work.image.url}
                  alt={work.image.alt}
                  fill
                  sizes="(min-width: 768px) 32vw, 46vw"
                  className="object-contain"
                />
                <span className="sr-only">View {work.title} full screen</span>
                {work.isDemo && showDemo ? (
                  <DemoBadge className="absolute top-2 left-2" />
                ) : null}
              </button>
            ) : (
              <div
                className="flex aspect-square items-center justify-center bg-surface-1 font-serif-art text-6xl text-line-strong italic"
                aria-hidden
              >
                {work.title.slice(0, 1)}
              </div>
            )}
            <figcaption className="mt-3">
              <Link
                href={`/art-gallery/works/${work.slug}`}
                className="block decoration-line-strong underline-offset-4 hover:underline"
              >
                <WallLabel work={work} showCredits={showCredits} />
              </Link>
              <p className="mt-0.5 text-label text-muted">
                {[
                  work.credits.length > 1 ? "Made together" : null,
                  ...artworkLines(work).slice(0, 3),
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </figcaption>
          </figure>
        )}
      />
      <Lightbox
        items={items}
        index={index}
        onIndex={setIndex}
        label="Artwork viewer"
      />
    </>
  );
}
