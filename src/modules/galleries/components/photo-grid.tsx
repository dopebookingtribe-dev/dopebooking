"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { JustifiedGallery } from "@/components/ui/justified";
import { Lightbox } from "@/components/ui/lightbox";
import type { Image as ImageData } from "@/lib/media";
import { mosaicSpan } from "./mosaic";

type Layout = "masonry" | "mosaic" | "filmstrip";

/** A photo that opens the viewer. Its shape comes from `style` or the class. */
export function PhotoButton({
  image,
  label,
  onOpen,
  sizes,
  priority = false,
  style,
  className = "",
}: {
  image: ImageData;
  /** What the button does, for screen readers, after the photo's own text. */
  label: string;
  onOpen: () => void;
  sizes: string;
  priority?: boolean;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-media bg-surface-2 ${className}`}
      style={style}
    >
      <Image
        src={image.url}
        alt={image.alt}
        fill
        priority={priority}
        sizes={sizes}
        style={{ objectPosition: image.position }}
        className="zoom-on-hover object-cover"
      />
      <span className="sr-only">{label}</span>
    </button>
  );
}

/**
 * Photos that open full screen. "masonry" shows them whole, in reading order;
 * "mosaic" crops them into one tight picture; "filmstrip" scrolls sideways.
 */
export function PhotoGrid({
  images,
  layout: wanted = "masonry",
}: {
  images: ImageData[];
  layout?: Layout;
}) {
  const [index, setIndex] = useState<number | null>(null);
  // One or two photos don't need cropping to fit together.
  const layout = wanted === "mosaic" && images.length < 3 ? "masonry" : wanted;

  const trigger = (
    image: ImageData,
    i: number,
    className: string,
    sizes: string,
  ) => (
    <PhotoButton
      image={image}
      label={`Open photo ${i + 1} of ${images.length}`}
      onOpen={() => setIndex(i)}
      sizes={sizes}
      priority={layout === "masonry" && i < 2}
      className={className}
      style={
        layout === "mosaic"
          ? undefined
          : { aspectRatio: `${image.width} / ${image.height}` }
      }
    />
  );

  return (
    <>
      {layout === "mosaic" ? (
        <ul className="grid grid-flow-row-dense auto-rows-[38vw] grid-cols-2 gap-2 sm:auto-rows-[22vw] sm:grid-cols-4 sm:gap-3 xl:auto-rows-[17.5rem]">
          {images.map((image, i) => (
            <li key={image.id} className={mosaicSpan(i, images.length)}>
              {trigger(
                image,
                i,
                "size-full",
                mosaicSpan(i, images.length)
                  ? "(min-width: 640px) 48vw, 96vw"
                  : "(min-width: 640px) 24vw, 48vw",
              )}
            </li>
          ))}
        </ul>
      ) : layout === "filmstrip" ? (
        <ul className="scroll-row snap-x gap-3 pb-1">
          {images.map((image, i) => (
            <li
              key={image.id}
              className="h-[min(50vh,24rem)] max-w-[85vw] shrink-0 snap-start"
              style={{ aspectRatio: `${image.width} / ${image.height}` }}
            >
              {trigger(image, i, "size-full", "(min-width: 1024px) 44vw, 85vw")}
            </li>
          ))}
        </ul>
      ) : (
        <JustifiedGallery
          items={images}
          ratio={(image) => image.width / image.height}
          itemKey={(image) => image.id}
          perRow={3.6}
          className="gap-3! md:gap-y-4!"
          renderItem={(image, i) =>
            trigger(image, i, "", "(min-width: 768px) 46vw, 92vw")
          }
        />
      )}
      <Lightbox
        items={images.map((image) => ({
          id: image.id,
          url: image.url,
          alt: image.alt,
          width: image.width,
          height: image.height,
          credit: image.credit,
        }))}
        index={index}
        onIndex={setIndex}
        label="Photo viewer"
      />
    </>
  );
}
