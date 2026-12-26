import Link from "next/link";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Picture } from "@/components/ui/picture";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { GalleryCard as GalleryCardData } from "../queries";

export function GalleryCard({
  gallery,
  priority = false,
  showDemo = true,
}: {
  gallery: GalleryCardData;
  priority?: boolean;
  showDemo?: boolean;
}) {
  return (
    <Link href={`/gallery/${gallery.slug}`} className="group block">
      <div
        className={`relative ${CONTAINERS.galleryCard} overflow-hidden rounded-media bg-surface-2`}
      >
        {gallery.cover ? (
          <Picture
            image={gallery.cover}
            decorative
            priority={priority}
            sizes="(min-width: 640px) 46vw, 92vw"
            className="zoom-on-hover"
          />
        ) : null}
        {gallery.isDemo && showDemo ? (
          <DemoBadge className="absolute top-2.5 left-2.5" />
        ) : null}
      </div>
      <h3 className="mt-4 font-display text-sub text-balance transition-colors duration-(--duration-micro) group-hover:text-accent">
        {gallery.title}
      </h3>
    </Link>
  );
}

/** Galleries for how many there are: one wide, two side by side, then three. */
export function GalleryGrid({
  galleries,
  priority = false,
  showDemo = true,
}: {
  galleries: GalleryCardData[];
  priority?: boolean;
  showDemo?: boolean;
}) {
  const columns =
    galleries.length === 1
      ? "lg:max-w-[60rem]"
      : galleries.length === 2 || galleries.length === 4
        ? "sm:grid-cols-2"
        : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <ul className={`grid gap-x-gap gap-y-10 ${columns}`}>
      {galleries.map((gallery, index) => (
        <li key={gallery.id}>
          <GalleryCard
            gallery={gallery}
            priority={priority && index < 2}
            showDemo={showDemo}
          />
        </li>
      ))}
    </ul>
  );
}
