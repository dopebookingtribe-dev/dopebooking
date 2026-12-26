"use client";

import Image from "next/image";
import { useState } from "react";
import type { Image as ImageData } from "@/lib/media";
import { photoCredit } from "@/lib/photo-credit";
import { Lightbox, type ViewerItem } from "@/components/ui/lightbox";

/** An artwork's main image with detail views; any of them opens the viewer. */
export function ArtworkImages({
  title,
  images,
}: {
  title: string;
  images: ImageData[];
}) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const main = images[selected] ?? images[0];
  const items: ViewerItem[] = images.map((image, i) => ({
    id: image.id,
    url: image.url,
    alt: image.alt,
    width: image.width,
    height: image.height,
    title: i === 0 ? title : `${title}, detail ${i}`,
    credit: image.credit,
  }));

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(selected)}
        className="relative block max-h-[78svh] w-full cursor-zoom-in overflow-hidden bg-surface-1"
        style={{
          aspectRatio: `${main.width} / ${main.height}`,
          maxWidth: `calc(78svh * ${main.width / main.height})`,
        }}
      >
        <Image
          key={main.id}
          src={main.url}
          alt={main.alt}
          fill
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="art-fade object-contain"
        />
        <span className="sr-only">View full screen</span>
      </button>
      {main.credit ? (
        <p className="mt-2 text-label text-muted">{photoCredit(main.credit)}</p>
      ) : null}
      {images.length > 1 ? (
        <ul
          className="mt-3 flex flex-wrap gap-3"
          aria-label="Views of this work"
        >
          {images.map((image, i) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setSelected(i)}
                aria-pressed={i === selected}
                aria-label={i === 0 ? "Main view" : `Detail ${i}`}
                className={`relative block size-20 overflow-hidden border-2 bg-surface-2 transition-colors duration-(--duration-micro) ${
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
      <Lightbox items={items} index={open} onIndex={setOpen} />
    </div>
  );
}
