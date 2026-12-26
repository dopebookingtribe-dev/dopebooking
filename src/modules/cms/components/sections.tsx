import Link from "next/link";
import { HomeHero } from "@/components/site/home-hero";
import { Mandala } from "@/components/site/mandala";
import { PageHero } from "@/components/site/page-hero";
import { StringArt } from "@/components/site/string-art";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Meta } from "@/components/ui/meta";
import { Icon } from "@/components/ui/icons";
import { Picture } from "@/components/ui/picture";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { CONTAINERS, mobileSource } from "@/modules/media/image-specs";
import {
  ArtistCard,
  ArtistGrid,
  ArtistRow,
} from "@/modules/artists/components/artist-card";
import { getPublishedArtists } from "@/modules/artists/queries";
import { EventShowcase } from "@/modules/events/components/event-feature";
import { EventRow } from "@/modules/events/components/event-row";
import { getPublishedEvents } from "@/modules/events/queries";
import { PhotoGrid } from "@/modules/galleries/components/photo-grid";
import { ProductGrid } from "@/modules/marketplace/components/product-card";
import { getShopProducts } from "@/modules/marketplace/queries";
import { PostGrid } from "@/modules/posts/components/post-card";
import { getPublishedPosts } from "@/modules/posts/queries";
import { VideoCard } from "@/modules/videos/components/video-card";
import { getPublishedVideos } from "@/modules/videos/queries";
import { photoCredit } from "@/lib/photo-credit";
import type { CmsImage } from "../queries";
import type { CmsLink, SectionOf, SectionType } from "../schema";
import type { PageFrame } from "./page-frame";
import { PortfolioProject } from "./portfolio-projects";

export type SectionProps<T extends SectionType> = {
  section: SectionOf<T>;
  images: Record<string, CmsImage>;
  showDemo: boolean;
  /** True in the admin preview: empty sections explain themselves. */
  preview: boolean;
  first: boolean;
};

export function sectionLabel(type: SectionType) {
  return {
    hero: "Hero banner",
    artists: "Artists",
    events: "Events",
    gallery: "Photo gallery",
    videos: "Videos",
    posts: "Latest news",
    products: "Products",
    services: "Services",
    editorial: "Text and image",
    packages: "Packages",
    stats: "Key facts",
    steps: "Steps",
    cta: "Call to action",
    portfolio: "Portfolio",
    faq: "Questions and answers",
    contact: "Contact",
    builtin: "Built-in block",
    art: "Peppino Gallery",
  }[type];
}

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

const hasLink = (link: CmsLink) => link.label !== "" && link.href !== "";

/** Plain text with blank lines between paragraphs. No HTML is ever rendered. */
export function Paragraphs({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split(/\n\s*\n/).filter((part) => part.trim());
  return (
    <>
      {parts.map((part, index) => (
        <p key={index} className={`whitespace-pre-line ${className}`}>
          {part}
        </p>
      ))}
    </>
  );
}

function Ctas({
  primary,
  secondary,
  size = "md",
  className = "mt-6",
}: {
  primary: CmsLink;
  secondary?: CmsLink;
  size?: "md" | "lg";
  className?: string;
}) {
  if (!hasLink(primary) && !(secondary && hasLink(secondary))) return null;
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {hasLink(primary) ? (
        <ButtonLink href={primary.href} size={size}>
          {primary.label}
        </ButtonLink>
      ) : null}
      {secondary && hasLink(secondary) ? (
        <ButtonLink href={secondary.href} variant="secondary" size={size}>
          {secondary.label}
        </ButtonLink>
      ) : null}
    </div>
  );
}

function EmptyNote({ preview, text }: { preview: boolean; text: string }) {
  if (!preview) return null;
  return (
    <Container className="py-10">
      <p className="rounded-panel border border-dashed border-uv/60 p-6 text-meta text-uv">
        {text}
      </p>
    </Container>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

/**
 * Home uses the "kaleidoscope" layout; every other layout is the same page
 * opening with a different right-hand side, so pages line up with each other.
 */
export function HeroSection({
  section,
  images,
  first,
  frame,
}: SectionProps<"hero"> & {
  /** Logo, tabs and picture treatment of the page this opens. */
  frame?: PageFrame;
}) {
  const c = section.content;
  const image = c.image ? images[c.image] : undefined;
  const titleAs = first ? "h1" : "h2";

  if (c.layout === "kaleidoscope") {
    return (
      <HomeHero
        id={section.id}
        title={c.heading}
        titleAs={titleAs}
        body={c.body}
        primary={c.primary}
        secondary={c.secondary}
        image={image}
      />
    );
  }

  const shared = {
    id: section.id,
    title: c.heading,
    titleAs,
    body: c.body,
    primary: c.primary,
    secondary: c.secondary,
    tabs: frame?.tabs,
  } as const;
  const asPhoto =
    c.layout === "image" ||
    c.layout === "split" ||
    (c.layout === "compact" &&
      !frame?.emblem &&
      frame?.compactPicture === "photo");

  if (asPhoto && image) {
    const mobileImage = c.mobileImage ? images[c.mobileImage] : undefined;
    return (
      <PageHero
        {...shared}
        photo={{ image, mobile: mobileSource(mobileImage, "belowMd") }}
      />
    );
  }
  return (
    <PageHero
      {...shared}
      emblem={
        frame?.emblem ??
        (image && c.layout === "compact" ? (
          <Mandala image={image} resolution={640} className="size-full" />
        ) : (
          <StringArt variant={1} className="size-full" />
        ))
      }
    />
  );
}

// ---------------------------------------------------------------------------
// Data-driven sections
// ---------------------------------------------------------------------------

export async function ArtistsSection({
  section,
  showDemo,
  preview,
}: SectionProps<"artists">) {
  const c = section.content;
  const all = await getPublishedArtists();
  const chosen =
    c.source === "pick"
      ? c.artistIds.flatMap((id) => all.filter((artist) => artist.id === id))
      : c.source === "featured"
        ? all.filter((artist) => artist.featured)
        : all;
  const artists = (chosen.length ? chosen : all).slice(0, c.limit);
  if (!artists.length) {
    return (
      <EmptyNote
        preview={preview}
        text="Artists section: hidden until at least one artist is published."
      />
    );
  }

  const [lead, ...rest] = artists;
  return (
    <PageSection id={section.id} label={c.heading || "Artists"}>
      <SectionHeader heading={c.heading} body={c.body} link={c.link} />
      {c.layout === "editorial" && artists.length >= 3 ? (
        <div className="page-grid items-center gap-y-8">
          <div className="col-span-full md:col-span-4 lg:col-span-5">
            <ArtistCard
              artist={lead}
              headingLevel={3}
              showDemo={showDemo}
              sizes="(min-width: 768px) 42vw, 92vw"
            />
          </div>
          <ul className="col-span-full flex flex-col divide-y divide-line border-y border-line md:col-span-4 lg:col-span-6 lg:col-start-7">
            {rest.map((artist) => (
              <li key={artist.id}>
                <ArtistRow artist={artist} showDemo={showDemo} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ArtistGrid artists={artists} headingLevel={3} showDemo={showDemo} />
      )}
    </PageSection>
  );
}

export async function EventsSection({
  section,
  showDemo,
  preview,
}: SectionProps<"events">) {
  const c = section.content;
  const { upcoming, past } = await getPublishedEvents();
  const events = (c.when === "upcoming" ? upcoming : past).slice(0, c.limit);
  if (!events.length) {
    return (
      <EmptyNote
        preview={preview}
        text={`Events section: hidden until there are ${c.when} published events.`}
      />
    );
  }
  return (
    <PageSection id={section.id} label={c.heading || "Events"}>
      <SectionHeader heading={c.heading} body={c.body} link={c.link} />
      {c.layout === "showcase" ? (
        <EventShowcase events={events} showDemo={showDemo} />
      ) : (
        <ul className="border-t border-line">
          {events.map((event) => (
            <li key={event.id}>
              <EventRow event={event} showDemo={showDemo} />
            </li>
          ))}
        </ul>
      )}
    </PageSection>
  );
}

export function GallerySection({
  section,
  images,
  preview,
}: SectionProps<"gallery">) {
  const c = section.content;
  const photos = c.images.flatMap((id) => (images[id] ? [images[id]] : []));
  if (!photos.length) {
    return (
      <EmptyNote
        preview={preview}
        text="Photo gallery: hidden until you choose photos from the media library."
      />
    );
  }
  return (
    <PageSection id={section.id} label={c.heading || "Photos"}>
      <SectionHeader heading={c.heading} body={c.body} link={c.link} />
      <PhotoGrid images={photos} layout={c.layout} />
    </PageSection>
  );
}

export async function PostsSection({
  section,
  preview,
  showDemo,
}: SectionProps<"posts">) {
  const c = section.content;
  const posts = await getPublishedPosts({
    category: c.category || undefined,
    limit: c.limit,
  });
  if (!posts.length) {
    return (
      <EmptyNote
        preview={preview}
        text="Latest news section: hidden until a news post is published (Admin, News)."
      />
    );
  }
  return (
    <PageSection id={section.id} label={c.heading || "Latest news"}>
      <SectionHeader heading={c.heading} body={c.body} link={c.link} />
      <PostGrid posts={posts} showDemo={showDemo} />
    </PageSection>
  );
}

export async function VideosSection({
  section,
  preview,
}: SectionProps<"videos">) {
  const c = section.content;
  const videos = (await getPublishedVideos()).slice(0, c.limit);
  if (!videos.length) {
    return (
      <EmptyNote
        preview={preview}
        text="Videos section: hidden until a video is published (Admin, Videos)."
      />
    );
  }
  const [lead, ...rest] = videos;
  return (
    <PageSection id={section.id} label={c.heading || "Videos"} band>
      <SectionHeader heading={c.heading} body={c.body} link={c.link} />
      {c.layout === "feature" && rest.length ? (
        <div className="grid gap-gap lg:grid-cols-[2fr_1fr]">
          <VideoCard video={lead} />
          <ul className="grid gap-gap sm:grid-cols-2 lg:grid-cols-1">
            {rest.map((video) => (
              <li key={video.id}>
                <VideoCard video={video} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul
          className={`grid gap-x-gap gap-y-10 ${videos.length === 1 ? "lg:max-w-[60rem]" : videos.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}
        >
          {videos.map((video) => (
            <li key={video.id}>
              <VideoCard video={video} />
            </li>
          ))}
        </ul>
      )}
    </PageSection>
  );
}

export async function ProductsSection({
  section,
  showDemo,
  preview,
}: SectionProps<"products">) {
  const c = section.content;
  const all = await getShopProducts();
  const chosen =
    c.source === "featured"
      ? all.filter((product) => product.featured)
      : c.source === "category"
        ? all.filter((product) => product.category?.slug === c.categorySlug)
        : all;
  const products = (chosen.length ? chosen : all).slice(0, c.limit);
  if (!products.length) {
    return (
      <EmptyNote
        preview={preview}
        text="Products section: hidden until a product is published in Domino Market."
      />
    );
  }
  return (
    <PageSection id={section.id} label={c.heading || "Domino Market"}>
      <SectionHeader heading={c.heading} body={c.body} link={c.link} />
      <ProductGrid products={products} showDemo={showDemo} />
    </PageSection>
  );
}

// ---------------------------------------------------------------------------
// Content sections
// ---------------------------------------------------------------------------

export function ServicesSection({ section, images }: SectionProps<"services">) {
  const c = section.content;
  if (!c.items.length) return null;

  if (c.layout === "rows") {
    return (
      <PageSection
        id={section.id}
        label={c.heading || "Services"}
        className={c.heading ? "" : "pt-4!"}
      >
        <SectionHeader heading={c.heading} body={c.body} />
        <ul className={c.heading ? "border-t border-line" : ""}>
          {c.items.map((item) => {
            const image = item.image ? images[item.image] : undefined;
            const inner = (
              <>
                {image ? (
                  <div
                    className={`relative col-span-full ${CONTAINERS.serviceRow} overflow-hidden rounded-media bg-surface-2 md:col-span-3 lg:col-span-4`}
                  >
                    <Picture
                      image={image}
                      decorative
                      sizes="(min-width: 768px) 34vw, 92vw"
                      className="zoom-on-hover"
                    />
                  </div>
                ) : null}
                <div
                  className={
                    image
                      ? "col-span-full md:col-span-5 lg:col-span-8 lg:pl-6"
                      : "col-span-full md:col-span-3 lg:col-span-5"
                  }
                >
                  <h3
                    className={`font-display text-balance transition-colors duration-(--duration-micro) group-hover:text-accent ${image ? "text-section" : "text-sub"}`}
                  >
                    {item.title}
                  </h3>
                  {image ? <RowText item={item} /> : null}
                </div>
                {image ? null : (
                  <div className="col-span-full md:col-span-5 lg:col-span-7">
                    <RowText item={item} flush />
                  </div>
                )}
              </>
            );
            const className = `page-grid gap-y-4 border-b border-line ${image ? "items-center py-6 lg:py-7" : "items-baseline py-6"}`;
            return (
              <li key={item.title}>
                {item.href ? (
                  <Link href={item.href} className={`group ${className}`}>
                    {inner}
                  </Link>
                ) : (
                  <div className={className}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </PageSection>
    );
  }

  return (
    <PageSection id={section.id} label={c.heading || "Services"}>
      <SectionHeader heading={c.heading} body={c.body} />
      <ul
        className={`grid gap-x-gap gap-y-9 ${c.items.length === 2 || c.items.length === 4 ? "sm:grid-cols-2" : "md:grid-cols-3"}`}
      >
        {c.items.map((item, index) => {
          const image = item.image ? images[item.image] : undefined;
          const inner = (
            <>
              <div
                className={`relative ${CONTAINERS.serviceTile} overflow-hidden rounded-media bg-surface-2`}
              >
                {image ? (
                  <Picture
                    image={image}
                    decorative
                    sizes="(min-width: 768px) 31vw, 92vw"
                    className="zoom-on-hover"
                  />
                ) : (
                  <StringArt
                    className="absolute inset-0 m-auto size-[80%] opacity-60"
                    variant={index}
                  />
                )}
              </div>
              <h3 className="mt-4 font-display text-sub text-balance transition-colors duration-(--duration-micro) group-hover:text-accent">
                {item.title}
              </h3>
              <p className="mt-2 max-w-[48ch] text-muted">{item.body}</p>
            </>
          );
          return (
            <li key={item.title}>
              {item.href ? (
                <Link href={item.href} className="group block">
                  {inner}
                </Link>
              ) : (
                <div>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </PageSection>
  );
}

function RowText({
  item,
  flush = false,
}: {
  item: { body: string; href: string };
  flush?: boolean;
}) {
  return (
    <>
      <p
        className={`max-w-[60ch] text-lead text-pretty text-muted ${flush ? "" : "mt-3"}`}
      >
        {item.body}
      </p>
      {item.href ? (
        <span className="mt-4 inline-flex items-center gap-2 text-meta font-semibold underline decoration-line-strong underline-offset-[6px] transition-colors duration-(--duration-micro) group-hover:text-accent group-hover:decoration-accent">
          {item.href.startsWith("/services/") ? "Details and quote" : "Details"}
        </span>
      ) : null}
    </>
  );
}

export function EditorialSection({
  section,
  images,
}: SectionProps<"editorial">) {
  const c = section.content;
  const image = c.image ? images[c.image] : undefined;
  const text = (
    <>
      <h2 className="font-display text-section text-balance">{c.heading}</h2>
      <div className="mt-4 flex max-w-[60ch] flex-col gap-4 text-lead text-pretty text-muted">
        <Paragraphs text={c.body} />
      </div>
      {hasLink(c.link) ? (
        <ButtonLink href={c.link.href} variant="secondary" className="mt-6">
          {c.link.label}
        </ButtonLink>
      ) : null}
    </>
  );
  if (!image) {
    return (
      <PageSection id={section.id} label={c.heading}>
        <div className="max-w-[46rem]">{text}</div>
      </PageSection>
    );
  }
  const left = c.imageSide === "left";
  return (
    <PageSection id={section.id} label={c.heading}>
      <div className="page-grid items-center gap-y-7">
        <figure
          className={`col-span-full md:col-span-4 lg:col-span-6 ${left ? "" : "md:order-2 lg:col-start-7"}`}
        >
          <div
            className={`relative ${CONTAINERS.editorial} overflow-hidden rounded-media bg-surface-2`}
          >
            <Picture
              image={image}
              sizes="(min-width: 768px) 46vw, 92vw"
              className="object-cover"
            />
          </div>
          {image.credit ? (
            <figcaption className="mt-2 text-label text-muted">
              {photoCredit(image.credit)}
            </figcaption>
          ) : null}
        </figure>
        <div
          className={`col-span-full md:col-span-4 lg:col-span-5 ${left ? "lg:col-start-8" : ""}`}
        >
          {text}
        </div>
      </div>
    </PageSection>
  );
}

export function PackagesSection({ section }: SectionProps<"packages">) {
  const c = section.content;
  if (!c.items.length) return null;
  return (
    <PageSection id={section.id} label={c.heading || "Packages"}>
      <SectionHeader heading={c.heading} body={c.body} />
      {/* One table-like row of columns; the highlighted one is raised. */}
      <ul className="grid border-y border-line max-lg:divide-y max-lg:divide-line lg:auto-cols-fr lg:grid-flow-col lg:divide-x lg:divide-line">
        {c.items.map((item) => (
          <li
            key={item.name}
            className={`flex flex-col px-5 py-7 sm:px-7 sm:py-8 ${item.highlighted ? "bg-surface-1" : ""}`}
          >
            <h3 className="font-display text-sub">{item.name}</h3>
            {item.price ? (
              <p className="mt-2 text-meta font-semibold text-accent">
                {item.price}
              </p>
            ) : null}
            {item.summary ? <p className="mt-3">{item.summary}</p> : null}
            {item.features.length ? (
              <ul className="mt-5 flex flex-col gap-2.5 text-meta text-muted">
                {item.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <span
                      aria-hidden
                      className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            ) : null}
            {hasLink(item.cta) ? (
              <div className="mt-auto pt-7">
                <ButtonLink href={item.cta.href} variant="secondary">
                  {item.cta.label}
                </ButtonLink>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </PageSection>
  );
}

export function StatsSection({ section }: SectionProps<"stats">) {
  const c = section.content;
  if (!c.items.length) return null;
  return (
    <PageSection id={section.id} label={c.heading || "Key facts"}>
      <div className="page-grid gap-y-6 border-t border-line pt-6 lg:pt-8">
        <div className="col-span-full lg:col-span-4">
          <SectionHeader heading={c.heading} body={c.body} className="" />
        </div>
        <dl className="col-span-full grid gap-gap sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
          {c.items.map((item) => (
            <div
              key={item.label}
              className="flex items-baseline gap-4 sm:flex-col sm:gap-2"
            >
              <dt className="order-2 max-w-[26ch] text-muted">{item.label}</dt>
              <dd className="order-1 min-w-10 font-display text-section">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </PageSection>
  );
}

/** A real sequence, so it is numbered, and a line joins the steps. */
export function StepsSection({ section }: SectionProps<"steps">) {
  const c = section.content;
  if (!c.items.length) return null;
  const count = c.items.length;
  return (
    <PageSection id={section.id} label={c.heading || "Steps"} band>
      <SectionHeader heading={c.heading} className="mb-6 sm:mb-8" />
      <ol
        className={`grid gap-y-6 ${count === 2 ? "md:grid-cols-2" : count === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"}`}
      >
        {c.items.map((step, index) => (
          <li
            key={step.title}
            className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 md:block"
          >
            <p
              aria-hidden
              className="font-display text-section leading-none text-accent md:flex md:items-center md:gap-4"
            >
              {index + 1}
              {index < count - 1 ? (
                <span className="hidden h-px flex-1 bg-line-strong md:mr-4 md:block" />
              ) : null}
            </p>
            <div className="md:mt-4 md:pr-8">
              <h3 className="text-card font-semibold">{step.title}</h3>
              <p className="mt-1.5 max-w-[42ch] text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </PageSection>
  );
}

/** The closing call on a page: one question, one action, the string star. */
export function CtaSection({ section, images }: SectionProps<"cta">) {
  const c = section.content;
  const image = c.image ? images[c.image] : undefined;
  const asPhoto = c.layout === "image" && image;
  const mobileImage = c.mobileImage ? images[c.mobileImage] : undefined;
  return (
    <section
      id={section.id}
      aria-label={c.heading}
      className="page-section is-band relative overflow-hidden py-0!"
    >
      <Container className="page-grid items-center gap-y-7">
        <div className="col-span-full pt-section md:col-span-5 md:pb-section lg:col-span-7">
          <h2 className="font-display text-section text-balance">
            {c.heading}
          </h2>
          {c.body ? (
            <p className="mt-3 max-w-[52ch] text-lead text-balance text-muted">
              {c.body}
            </p>
          ) : null}
          <Ctas primary={c.primary} secondary={c.secondary} size="lg" />
        </div>
        {asPhoto ? (
          <div className="relative col-span-full -mx-gutter h-56 self-stretch md:col-span-3 md:mr-[calc((min(100vw,var(--container))-100vw)/2-var(--gutter))] md:ml-0 md:h-auto lg:col-span-5">
            <Picture
              image={image}
              mobile={mobileSource(mobileImage, "belowMd")}
              sizes="(min-width: 768px) 46vw, 100vw"
              decorative
            />
          </div>
        ) : (
          <div className="col-span-full mx-auto -mb-36 w-72 md:col-span-3 md:mx-0 md:mb-0 md:w-full md:justify-self-end lg:col-span-4 lg:col-start-9 lg:w-80">
            <StringArt variant={1} className="block w-full" />
          </div>
        )}
      </Container>
    </section>
  );
}

export function PortfolioSection({
  section,
  images,
}: SectionProps<"portfolio">) {
  const c = section.content;
  if (!c.items.length) return null;

  if (c.layout === "projects") {
    const pick = (id?: string) => (id ? images[id] : undefined);
    return (
      <PageSection id={section.id} label={c.heading || "Portfolio"}>
        <SectionHeader heading={c.heading} body={c.body} />
        <div className="flex flex-col gap-section">
          {c.items.map((item, index) => (
            <PortfolioProject
              key={`${item.name}-${index}`}
              name={item.name}
              lead={pick(item.image)}
              logo={pick(item.logo)}
              photos={(item.photos ?? []).flatMap((id) => pick(id) ?? [])}
              title={
                <>
                  <h3 className="font-display text-section text-balance">
                    {item.name}
                  </h3>
                  {item.role ? (
                    <Meta className="mt-1.5">{item.role}</Meta>
                  ) : null}
                </>
              }
            >
              {item.body || item.href ? (
                <>
                  <div className="flex max-w-[52ch] flex-col gap-3 text-lead text-pretty text-muted">
                    <Paragraphs text={item.body} />
                  </div>
                  {item.href ? (
                    <ButtonLink
                      href={item.href}
                      variant="secondary"
                      className="mt-5"
                    >
                      More about {item.name}
                    </ButtonLink>
                  ) : null}
                </>
              ) : null}
            </PortfolioProject>
          ))}
        </div>
      </PageSection>
    );
  }

  return (
    <PageSection id={section.id} label={c.heading || "Portfolio"}>
      <SectionHeader heading={c.heading} body={c.body} />
      <ul className="grid gap-x-gap gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {c.items.map((item, index) => {
          const image = item.image ? images[item.image] : undefined;
          const inner = (
            <>
              <div
                className={`relative ${CONTAINERS.portfolio} overflow-hidden rounded-media bg-surface-2`}
              >
                {image ? (
                  <Picture
                    image={image}
                    sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
                    className="zoom-on-hover"
                  />
                ) : (
                  <StringArt
                    className="absolute inset-0 m-auto size-[75%] opacity-50"
                    variant={index}
                  />
                )}
              </div>
              <h3 className="mt-4 font-display text-sub text-balance transition-colors duration-(--duration-micro) group-hover:text-accent">
                {item.name}
              </h3>
              {item.role ? <Meta className="mt-1">{item.role}</Meta> : null}
              {item.body ? (
                <p className="mt-2 max-w-[48ch] text-muted">{item.body}</p>
              ) : null}
            </>
          );
          return (
            <li key={`${item.name}-${index}`}>
              {item.href ? (
                <Link href={item.href} className="group block">
                  {inner}
                </Link>
              ) : (
                <div>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </PageSection>
  );
}

export function FaqSection({ section }: SectionProps<"faq">) {
  const c = section.content;
  if (!c.items.length) return null;
  return (
    <PageSection id={section.id} label={c.heading || "Questions"}>
      <div className="page-grid gap-y-5">
        <h2 className="col-span-full font-display text-section lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          {c.heading || "Questions"}
        </h2>
        <ul className="col-span-full border-t border-line lg:col-span-7 lg:col-start-6">
          {c.items.map((item) => (
            <li key={item.question} className="border-b border-line">
              <details className="group">
                <summary className="flex min-h-control cursor-pointer list-none items-center justify-between gap-6 py-4 text-lead font-semibold marker:hidden hover:text-accent [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <Icon
                    name="chevron-down"
                    className="size-(--icon-md) text-muted transition-transform duration-(--duration-ui) group-open:rotate-180"
                  />
                </summary>
                <div className="flex max-w-[64ch] flex-col gap-4 pb-6 text-muted">
                  <Paragraphs text={item.answer} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </PageSection>
  );
}

export function ContactSection({ section }: SectionProps<"contact">) {
  const c = section.content;
  return (
    <PageSection id={section.id} label={c.heading} band>
      <div className="page-grid gap-y-6">
        <h2 className="col-span-full font-display text-section lg:col-span-4">
          {c.heading}
        </h2>
        <div className="col-span-full lg:col-span-7 lg:col-start-6">
          {c.body ? (
            <div className="flex max-w-[60ch] flex-col gap-4 text-lead text-muted">
              <Paragraphs text={c.body} />
            </div>
          ) : null}
          {c.email || c.phone ? (
            <p className="mt-5 flex flex-col items-start gap-2">
              {c.email ? (
                <a
                  href={`mailto:${c.email}`}
                  className="font-display text-sub break-all underline decoration-line-strong decoration-1 underline-offset-8 hover:text-accent hover:decoration-accent"
                >
                  {c.email}
                </a>
              ) : null}
              {c.phone ? (
                <a
                  href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex min-h-control items-center text-lead hover:text-accent"
                >
                  {c.phone}
                </a>
              ) : null}
            </p>
          ) : null}
          <Ctas primary={c.primary} />
        </div>
      </div>
    </PageSection>
  );
}
