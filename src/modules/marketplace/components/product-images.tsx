"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox } from "@/components/ui/lightbox";
import type { Image as ImageData } from "@/lib/media";
import { CONTAINERS } from "@/modules/media/image-specs";

/** A product's pictures: one large, the others to choose from below it. */
export function ProductImages({
  title,
  images,
  className = "",
}: {
  title: string;
  images: ImageData[];
  className?: string;
}) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const main = images[selected] ?? images[0];
  if (!main) {
    return (
      <div
        className={`${CONTAINERS.productLead} rounded-media bg-surface-2 ${className}`}
      />
    );
  }
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen(selected)}
        className={`relative block w-full ${CONTAINERS.productLead} cursor-zoom-in overflow-hidden rounded-media bg-surface-2`}
      >
        <Image
          key={main.id}
          src={main.url}
          alt={main.alt}
          fill
          priority
          sizes="(min-width: 1024px) 56vw, 92vw"
          style={{ objectPosition: main.position }}
          className="art-fade object-cover"
        />
        <span className="sr-only">View full screen</span>
      </button>
      {images.length > 1 ? (
        <ul
          className="scroll-row mt-3 gap-3 py-1"
          aria-label={`Pictures of ${title}`}
        >
          {images.map((image, i) => (
            <li key={image.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setSelected(i)}
                aria-pressed={i === selected}
                aria-label={`Picture ${i + 1}`}
                className={`relative block w-20 ${CONTAINERS.productThumb} overflow-hidden rounded-badge border-2 bg-surface-2 transition-colors duration-(--duration-micro) ${
                  i === selected
                    ? "border-text"
                    : "border-transparent hover:border-line-strong"
                }`}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="5rem"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <Lightbox
        items={images.map((image) => ({
          id: image.id,
          url: image.url,
          alt: image.alt,
          width: image.width,
          height: image.height,
          credit: image.credit,
        }))}
        index={open}
        onIndex={setOpen}
        label={`Pictures of ${title}`}
      />
    </div>
  );
}
