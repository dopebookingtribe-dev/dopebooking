"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import type { ArtCollection } from "@/lib/supabase/database.types";
import { COLLECTIONS, PHOTO_COLLECTIONS } from "../schemas";
import { chipClass } from "@/components/ui/filters";
import { JustifiedGallery } from "@/components/ui/justified";
import { Lightbox, type ViewerItem } from "@/components/ui/lightbox";

type Photo = {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  credit: string | null;
  collection: ArtCollection | null;
  exhibition?: { slug: string; title: string };
};

/**
 * Exhibition photography as curated sets rather than one long grid: tabs
 * for installations, close-ups, atmosphere and behind the scenes (only the
 * sets that have photos), each in columns at the photos' own shape.
 */
export function PhotoCollections({
  photos,
  showSource = false,
}: {
  photos: Photo[];
  /** Under each photo, link to the exhibition it comes from. */
  showSource?: boolean;
}) {
  const tabsId = useId();
  const sets = PHOTO_COLLECTIONS.filter((key) =>
    photos.some((p) => p.collection === key),
  );
  const options: ("all" | ArtCollection)[] =
    sets.length > 1 || photos.some((p) => !p.collection)
      ? ["all", ...sets]
      : [...sets];
  const [active, setActive] = useState<"all" | ArtCollection>(
    options[0] ?? "all",
  );
  const [index, setIndex] = useState<number | null>(null);

  const shown =
    active === "all" ? photos : photos.filter((p) => p.collection === active);
  const items: ViewerItem[] = shown.map((photo) => ({
    id: photo.id,
    url: photo.url,
    alt: photo.alt,
    width: photo.width,
    height: photo.height,
    credit: photo.credit,
    title: photo.exhibition?.title ?? null,
    lines: photo.collection ? [COLLECTIONS[photo.collection]] : [],
    href: null,
  }));

  return (
    <>
      {options.length > 1 ? (
        <div
          role="tablist"
          aria-label="Photo sets"
          className="scroll-row mb-5 gap-1"
        >
          {options.map((key) => {
            const count =
              key === "all"
                ? photos.length
                : photos.filter((p) => p.collection === key).length;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                id={`${tabsId}-${key}`}
                aria-selected={key === active}
                aria-controls={`${tabsId}-panel`}
                onClick={() => setActive(key)}
                className={`shrink-0 ${chipClass}`}
              >
                {key === "all" ? "All" : COLLECTIONS[key]}
                <span className="text-label opacity-65">{count}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <div
        id={`${tabsId}-panel`}
        role={options.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={options.length > 1 ? `${tabsId}-${active}` : undefined}
      >
        <JustifiedGallery
          items={shown}
          ratio={(photo) => photo.width / photo.height}
          itemKey={(photo) => photo.id}
          renderItem={(photo, i) => (
            <>
              <button
                type="button"
                onClick={() => setIndex(i)}
                className="group relative block w-full cursor-zoom-in overflow-hidden rounded-media bg-surface-2"
                style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
              >
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 768px) 40vw, 92vw"
                  className="zoom-on-hover object-cover"
                />
                <span className="sr-only">
                  Open photo {i + 1} of {shown.length}
                </span>
              </button>
              {showSource && photo.exhibition ? (
                <Link
                  href={`/art-gallery/exhibitions/${photo.exhibition.slug}`}
                  className="mt-1.5 inline-block text-label text-muted hover:text-text"
                >
                  {photo.exhibition.title}
                </Link>
              ) : null}
            </>
          )}
        />
      </div>
      <Lightbox
        items={items}
        index={index}
        onIndex={setIndex}
        label="Photo viewer"
      />
    </>
  );
}
