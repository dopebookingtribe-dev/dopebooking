"use client";

import Image from "next/image";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Lightbox } from "@/components/ui/lightbox";
import { photoCredit } from "@/lib/photo-credit";
import { PhotoButton } from "@/modules/galleries/components/photo-grid";
import type { CmsImage } from "../queries";

/** The large photo keeps its own shape, within limits that suit the row. */
const leadRatio = (image: CmsImage) =>
  Math.min(Math.max(image.width / image.height, 1.2), 2);

/**
 * One project of a portfolio: a large photo with the text beside it and a
 * row of smaller photos below, whole and at one height. Below 1024 px the
 * text comes under the large photo and the row scrolls sideways. Every photo
 * opens in the same viewer.
 */
export function PortfolioProject({
  name,
  lead,
  photos,
  logo,
  title,
  children,
}: {
  name: string;
  lead?: CmsImage;
  photos: CmsImage[];
  logo?: CmsImage;
  /** Name and role. The logo sits beside them on small screens. */
  title: ReactNode;
  /** Text and link. */
  children?: ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const all = lead ? [lead, ...photos] : photos;
  const ratios = photos.map((image) => image.width / image.height);
  const rowRatio = ratios.reduce((sum, ratio) => sum + ratio, 0);

  return (
    <article className="page-grid gap-y-5 lg:gap-y-gap">
      {lead ? (
        <figure className="col-span-full lg:col-span-8">
          <PhotoButton
            image={lead}
            label={`${name}: open photo 1 of ${all.length}`}
            onOpen={() => setIndex(0)}
            sizes="(min-width: 1024px) 62vw, 92vw"
            style={{ aspectRatio: leadRatio(lead) }}
          />
          {lead.credit ? (
            <figcaption className="mt-2 text-label text-muted">
              {photoCredit(lead.credit)}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <div
        className={`col-span-full flex flex-wrap items-center gap-x-5 gap-y-3 ${lead ? "lg:col-span-4 lg:flex-col lg:flex-nowrap lg:items-start lg:pl-4" : ""}`}
      >
        {logo ? (
          <Image
            src={logo.url}
            alt={logo.alt}
            width={logo.width}
            height={logo.height}
            sizes="(min-width: 1024px) 11rem, 6rem"
            className="h-auto w-22 shrink-0 md:w-24 lg:w-44"
          />
        ) : null}
        <div className="min-w-0 flex-1 lg:mt-auto lg:flex-none">{title}</div>
        {children ? <div className="w-full">{children}</div> : null}
      </div>

      {photos.length ? (
        <ul className="col-span-full gap-3 max-lg:scroll-row lg:flex lg:gap-gap">
          {photos.map((image, i) => (
            <li
              key={image.id}
              style={{ "--r": ratios[i].toFixed(4) } as CSSProperties}
              className="w-[calc(var(--r)*9.75rem)] max-w-[82vw] shrink-0 md:w-[calc(var(--r)*12rem)] lg:w-auto lg:max-w-[calc(var(--r)*24rem)] lg:min-w-0 lg:[flex:var(--r)_1_0%]"
            >
              <PhotoButton
                image={image}
                label={`${name}: open photo ${i + (lead ? 2 : 1)} of ${all.length}`}
                onOpen={() => setIndex(i + (lead ? 1 : 0))}
                sizes={`(min-width: 1024px) ${Math.ceil((ratios[i] / rowRatio) * 92)}vw, ${Math.ceil(ratios[i] * 12)}rem`}
                style={{ aspectRatio: ratios[i] }}
              />
            </li>
          ))}
        </ul>
      ) : null}

      <Lightbox
        items={all}
        index={index}
        onIndex={setIndex}
        label={`${name}: photos`}
      />
    </article>
  );
}
