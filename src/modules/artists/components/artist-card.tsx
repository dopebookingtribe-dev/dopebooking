import Link from "next/link";
import { ViewTransition } from "react";
import { ButtonLink } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { countryName } from "@/lib/countries";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { ArtistCard as ArtistCardData } from "../queries";
import { getPublishedArtist } from "../queries";
import { GENRES, isGenre } from "../schemas";

export function genreLabels(genres: string[]) {
  return genres.map((genre) => (isGenre(genre) ? GENRES[genre] : genre));
}

const artistMeta = (artist: ArtistCardData) =>
  [countryName(artist.country), ...genreLabels(artist.genres)]
    .filter(Boolean)
    .slice(0, 3)
    .join(", ");

/** The round portrait shared by cards and the profile page (it morphs). */
export function ArtistLens({
  artist,
  sizes,
  priority = false,
  className = "",
}: {
  artist: Pick<ArtistCardData, "slug" | "stageName" | "portrait">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <ViewTransition
      name={`artist-lens-${artist.slug}`}
      share="lens-morph"
      default="none"
    >
      <div
        className={`relative ${CONTAINERS.artistLens} overflow-hidden rounded-full bg-surface-2 ${className}`}
      >
        {artist.portrait ? (
          <Picture
            image={artist.portrait}
            decorative
            priority={priority}
            sizes={sizes}
            className="zoom-on-hover"
          />
        ) : (
          <div
            aria-hidden
            className="flex size-full items-center justify-center font-display text-title text-line-strong"
          >
            {artist.stageName.slice(0, 1)}
          </div>
        )}
      </div>
    </ViewTransition>
  );
}

/** One artist in a grid: the round portrait, name and sound. */
export function ArtistCard({
  artist,
  priority = false,
  showDemo = true,
  headingLevel = 2,
  sizes = "(min-width: 1024px) 24vw, 46vw",
}: {
  artist: ArtistCardData;
  priority?: boolean;
  showDemo?: boolean;
  headingLevel?: 2 | 3;
  sizes?: string;
}) {
  const meta = artistMeta(artist);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={`/artists/${artist.slug}`} className="group relative block">
      <ArtistLens artist={artist} priority={priority} sizes={sizes} />
      {artist.isDemo && showDemo ? (
        <DemoBadge className="absolute top-0 left-0" />
      ) : null}
      <Heading className="mt-4 font-display text-sub leading-[1.05] [overflow-wrap:anywhere] transition-colors duration-(--duration-micro) group-hover:text-accent">
        {artist.stageName}
      </Heading>
      {meta ? <Meta className="mt-1.5">{meta}</Meta> : null}
    </Link>
  );
}

/** Compact row: portrait, name and sound. Used beside a featured artist. */
export function ArtistRow({
  artist,
  showDemo = true,
}: {
  artist: ArtistCardData;
  showDemo?: boolean;
}) {
  const meta = artistMeta(artist);
  return (
    <Link
      href={`/artists/${artist.slug}`}
      className="group flex items-center gap-5 py-4"
    >
      <ArtistLens
        artist={artist}
        sizes="6rem"
        className="size-20 shrink-0 sm:size-24"
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-sub [overflow-wrap:anywhere] transition-colors duration-(--duration-micro) group-hover:text-accent">
            {artist.stageName}
          </h3>
          {artist.isDemo && showDemo ? <DemoBadge /> : null}
        </div>
        {meta ? <Meta className="mt-1">{meta}</Meta> : null}
      </div>
    </Link>
  );
}

/**
 * One artist at full width: portrait, a taste of the biography, the facts a
 * promoter asks first, and the way to a booking. A roster of one is a
 * feature, not a gap in a grid.
 */
export async function ArtistSpotlight({
  artist,
  priority = false,
  showDemo = true,
  headingLevel = 2,
}: {
  artist: ArtistCardData;
  priority?: boolean;
  showDemo?: boolean;
  headingLevel?: 2 | 3;
}) {
  const profile = await getPublishedArtist(artist.slug);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const href = `/artists/${artist.slug}`;
  const intro = profile?.bio?.split(/\n\s*\n/)[0]?.trim();
  const facts = [
    {
      label: "Based in",
      value: profile?.basedIn ?? countryName(artist.country),
    },
    { label: "Sound", value: genreLabels(artist.genres).join(", ") },
  ].filter((fact) => fact.value);

  return (
    <article className="page-grid items-center gap-y-6">
      <Link
        href={href}
        aria-hidden
        tabIndex={-1}
        className="group col-span-3 md:col-span-3 lg:col-span-4"
      >
        <ArtistLens
          artist={artist}
          priority={priority}
          sizes="(min-width: 1024px) 28rem, (min-width: 768px) 38vw, 70vw"
        />
      </Link>
      <div className="col-span-full md:col-span-5 lg:col-span-7 lg:col-start-6">
        <div className="flex flex-wrap items-center gap-3">
          <Heading className="font-display text-title [overflow-wrap:anywhere]">
            <Link
              href={href}
              className="transition-colors duration-(--duration-micro) hover:text-accent"
            >
              {artist.stageName}
            </Link>
          </Heading>
          {artist.isDemo && showDemo ? <DemoBadge /> : null}
        </div>
        {artist.tagline ? (
          <p className="mt-3 text-sub text-pretty">{artist.tagline}</p>
        ) : null}
        {intro ? (
          <p className="mt-4 line-clamp-4 max-w-[62ch] text-body text-pretty text-muted">
            {intro}
          </p>
        ) : null}
        {facts.length ? (
          <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-3 text-meta">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-label text-muted">{fact.label}</dt>
                <dd className="mt-0.5 font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/book/${artist.slug}`}>
            Book {artist.stageName}
          </ButtonLink>
          <ButtonLink href={href} variant="secondary">
            View profile
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

/**
 * Artists laid out for how many there are: one gets a feature, two share the
 * row, three and more become a grid.
 */
export function ArtistGrid({
  artists,
  priority = false,
  showDemo = true,
  headingLevel = 2,
}: {
  artists: ArtistCardData[];
  priority?: boolean;
  showDemo?: boolean;
  headingLevel?: 2 | 3;
}) {
  if (artists.length === 1) {
    return (
      <ArtistSpotlight
        artist={artists[0]}
        priority={priority}
        showDemo={showDemo}
        headingLevel={headingLevel}
      />
    );
  }
  const columns =
    artists.length === 2
      ? "sm:max-w-[52rem]"
      : artists.length === 3
        ? "md:grid-cols-3"
        : "md:grid-cols-3 lg:grid-cols-4";
  return (
    <ul className={`grid grid-cols-2 gap-x-gap gap-y-10 ${columns}`}>
      {artists.map((artist, index) => (
        <li key={artist.id}>
          <ArtistCard
            artist={artist}
            priority={priority && index < 4}
            showDemo={showDemo}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  );
}
