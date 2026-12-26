import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionTabs, type TabItem } from "@/components/ui/filters";
import {
  Picture,
  type MobilePicture,
  type PictureSource,
} from "@/components/ui/picture";
import { photoCredit } from "@/lib/photo-credit";

type LinkLike = { label: string; href: string };
const present = (link?: LinkLike) =>
  link && link.label !== "" && link.href !== "" ? link : null;

export type HeroPhoto = {
  image: PictureSource & { credit?: string | null };
  mobile?: MobilePicture | null;
  /** The picture says nothing the title doesn't. */
  decorative?: boolean;
};

export type HeroTabs = { label: string; items: readonly TabItem[] };

/**
 * The opening of every page except Home. One frame, two right-hand sides:
 *
 *   emblem  a figure (section logo or mandala) in one fixed square
 *   photo   a picture that runs to the edge of the window
 *
 * The title starts at the same point in both, so moving between pages never
 * makes it jump. The bottom line carries the section's tabs, if it has any.
 * On phones the title takes the full width and the emblem sits beside the
 * text below it, so neither pushes the page's content off the screen.
 */
export function PageHero({
  id,
  title,
  titleAs: Title = "h1",
  titleClassName = "",
  above,
  lead,
  body,
  primary,
  secondary,
  actions,
  below,
  emblem,
  photo,
  tabs,
}: {
  id?: string;
  title: ReactNode;
  titleAs?: "h1" | "h2";
  titleClassName?: string;
  /** Way back and status, above the title (detail pages). */
  above?: ReactNode;
  /** One line in the section's own voice, larger than the body. */
  lead?: ReactNode;
  body?: ReactNode;
  primary?: LinkLike;
  secondary?: LinkLike;
  /** Extra controls next to the two links. */
  actions?: ReactNode;
  /** Facts under the actions. */
  below?: ReactNode;
  emblem?: ReactNode;
  photo?: HeroPhoto | null;
  tabs?: HeroTabs | null;
}) {
  const first = present(primary);
  const second = present(secondary);
  const credit = photo?.image.credit;
  const hasActions = !!(first || second || actions);

  const heading = (
    <>
      {above ? <div className="mb-4 lg:-mt-7">{above}</div> : null}
      <Title
        className={`font-display text-title text-balance [overflow-wrap:break-word] ${titleClassName}`}
      >
        {title}
      </Title>
    </>
  );
  const intro = lead ? (
    <div className="mt-3 max-w-[34ch] text-sub text-pretty lg:mt-4 lg:max-w-none">
      {lead}
    </div>
  ) : null;
  const text = body ? (
    <div className="mt-3 max-w-[56ch] text-lead text-balance text-muted lg:mt-4">
      {typeof body === "string" ? <p>{body}</p> : body}
    </div>
  ) : null;
  const controls =
    hasActions || below ? (
      <>
        {hasActions ? (
          <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-6">
            {first ? (
              <ButtonLink href={first.href}>{first.label}</ButtonLink>
            ) : null}
            {second ? (
              <ButtonLink href={second.href} variant="secondary">
                {second.label}
              </ButtonLink>
            ) : null}
            {actions}
          </div>
        ) : null}
        {below ? <div className="mt-6">{below}</div> : null}
      </>
    ) : null;
  const tabBar = tabs?.items.length ? (
    <SectionTabs label={tabs.label} items={tabs.items} />
  ) : null;

  if (photo) {
    return (
      <section
        id={id}
        data-hero
        className="relative overflow-hidden border-b border-line"
      >
        <Container className="page-grid lg:grid-rows-[1fr_auto]">
          <div className="col-span-full pt-7 pb-6 sm:pt-10 sm:pb-8 lg:col-span-7 lg:min-h-[21rem] lg:pt-16 lg:pr-6 lg:pb-12">
            {heading}
            {intro}
            {text}
            {controls}
          </div>
          <figure className="relative col-span-full -mx-gutter h-40 bg-surface-2 sm:h-64 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mr-[calc((min(100vw,var(--container))-100vw)/2-var(--gutter))] lg:ml-0 lg:h-auto">
            <Picture
              image={photo.image}
              mobile={photo.mobile}
              decorative={photo.decorative}
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
            />
            {credit ? (
              <figcaption className="absolute right-0 bottom-0 rounded-tl-badge bg-bg/80 px-2.5 py-1 font-label text-label">
                {photoCredit(credit)}
              </figcaption>
            ) : null}
          </figure>
          {tabBar ? (
            <div className="col-span-full pt-1 lg:col-span-7 lg:pt-0">
              {tabBar}
            </div>
          ) : null}
        </Container>
      </section>
    );
  }

  return (
    <section id={id} data-hero className="group border-b border-line">
      <Container>
        <div
          data-lead={intro ? "" : undefined}
          className="hero-grid pt-7 pb-7 sm:pt-10 sm:pb-9 lg:min-h-[21rem] lg:pt-16 lg:pb-12"
        >
          <div className="[grid-area:head]">{heading}</div>
          {intro ? <div className="[grid-area:lead]">{intro}</div> : null}
          <div className="[grid-area:text]">{text}</div>
          {controls ? <div className="[grid-area:acts]">{controls}</div> : null}
          {emblem ? (
            <div className="mt-3 flex size-emblem items-center justify-center [grid-area:mark] lg:-mt-4 lg:self-start">
              {emblem}
            </div>
          ) : null}
        </div>
        {tabBar}
      </Container>
    </section>
  );
}
