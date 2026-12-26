import type { ReactNode } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Container } from "@/components/ui/container";

/**
 * The opening of a page about one thing: an artist, an artwork's maker, an
 * exhibition or a shop. The words start where every page's title starts; the
 * picture on the right keeps the shape that belongs to it (a circle for
 * musicians, an arch for visual artists).
 */
export function DetailHero({
  back,
  title,
  badges,
  lead,
  facts,
  actions,
  media,
}: {
  back: { href: string; label: string };
  title: string;
  badges?: ReactNode;
  lead?: ReactNode;
  /** Short facts under the title: place, dates, styles. */
  facts?: ReactNode;
  actions?: ReactNode;
  media?: ReactNode;
}) {
  return (
    <section data-hero className="border-b border-line">
      <Container className="page-grid gap-y-6 pt-4 pb-9 sm:pt-6 md:gap-y-0 lg:pt-9 lg:pb-12">
        <div
          className={`col-span-full ${media ? "md:col-span-5 md:self-end lg:col-span-7" : ""}`}
        >
          <BackLink href={back.href}>{back.label}</BackLink>
          <h1 className="mt-4 font-display text-title text-balance [overflow-wrap:break-word] lg:mt-6">
            {title}
          </h1>
          {facts || badges ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {facts}
              {badges}
            </div>
          ) : null}
        </div>
        {media ? (
          <div className="col-span-full md:col-span-3 md:col-start-6 md:row-span-2 md:self-center lg:col-span-4 lg:col-start-9">
            {media}
          </div>
        ) : null}
        {lead || actions ? (
          <div className="col-span-full md:col-span-5 md:self-start lg:col-span-7">
            {lead ? (
              <div className="max-w-[56ch] text-lead text-balance text-muted md:mt-4">
                {lead}
              </div>
            ) : null}
            {actions ? (
              <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-6">
                {actions}
              </div>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
