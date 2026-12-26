import Image from "next/image";
import Link from "next/link";
import { JustifiedGallery } from "@/components/ui/justified";
import type { ArtworkCard } from "../queries";
import { WallLabel } from "./artwork-grid";

/**
 * Chosen artworks hung in even rows across the page, each at its own shape
 * with a wall label. On phones they form one row to swipe through.
 */
export function ArtHang({ works }: { works: ArtworkCard[] }) {
  const hung = works.flatMap((work) =>
    work.image ? [{ ...work, image: work.image }] : [],
  );
  return (
    <JustifiedGallery
      items={hung}
      ratio={(work) => work.image.width / work.image.height}
      itemKey={(work) => work.id}
      perRow={4}
      strip
      className="md:gap-y-7!"
      renderItem={(work, index) => (
        <Link href={`/art-gallery/works/${work.slug}`} className="group block">
          <span
            className="relative block overflow-hidden bg-surface-2"
            style={{
              aspectRatio: `${work.image.width} / ${work.image.height}`,
            }}
          >
            <Image
              src={work.image.url}
              alt={work.image.alt}
              fill
              priority={index < 2}
              sizes="(min-width: 768px) 30vw, 82vw"
              className="object-contain"
            />
          </span>
          <span className="mt-2.5 block decoration-line-strong underline-offset-4 group-hover:underline">
            <WallLabel work={work} />
          </span>
        </Link>
      )}
    />
  );
}
