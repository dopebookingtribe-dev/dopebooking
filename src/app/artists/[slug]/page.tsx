import type { Metadata } from "next";
import {
  AVAILABILITY_STATUSES,
  formatDateRange,
} from "@/modules/artists/availability";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Meta } from "@/components/ui/meta";
import { countryName } from "@/lib/countries";
import { formatEventRange } from "@/lib/datetime";
import { DetailHero } from "@/components/site/detail-hero";
import { DemoBadge } from "@/components/ui/demo-badge";
import { ExternalLink } from "@/components/ui/external-link";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import {
  ArtistGrid,
  ArtistLens,
  genreLabels,
} from "@/modules/artists/components/artist-card";
import { getSiteSettings } from "@/modules/cms/queries";
import { PhotoGrid } from "@/modules/galleries/components/photo-grid";
import { eventPlace } from "@/modules/events/components/event-row";
import { getUpcomingEventsForArtist } from "@/modules/events/queries";
import { VideoCard } from "@/modules/videos/components/video-card";
import { getPublishedVideos } from "@/modules/videos/queries";
import {
  getPublishedArtist,
  getPublishedArtists,
} from "@/modules/artists/queries";
import { LINK_PLATFORMS } from "@/modules/artists/schemas";
import { ReleaseCard } from "@/modules/music/components/release-card";
import { getPublishedReleases } from "@/modules/music/queries";
import { photoCredit } from "@/lib/photo-credit";

type Props = PageProps<"/artists/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artist = await getPublishedArtist(slug);
  if (!artist) return { title: "Artist not found" };

  const description =
    artist.seoDescription ??
    artist.tagline ??
    artist.bio?.slice(0, 155) ??
    `Book ${artist.stageName} through DopeBooking.`;
  return {
    title: artist.seoTitle ?? artist.stageName,
    description,
    alternates: { canonical: `/artists/${artist.slug}` },
    openGraph: {
      title: `${artist.stageName} | DopeBooking`,
      description,
      type: "profile",
      images: artist.portrait
        ? [
            {
              url: artist.portrait.url,
              width: artist.portrait.width,
              height: artist.portrait.height,
              alt: artist.portrait.alt,
            },
          ]
        : undefined,
    },
  };
}

export default function ArtistPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const artist = await getPublishedArtist(slug);
  if (!artist) notFound();

  const place = [artist.basedIn, countryName(artist.country)]
    .filter(Boolean)
    .join(", ");
  const styles = genreLabels(artist.genres).join(", ");
  const [shows, videos, settings, music] = await Promise.all([
    getUpcomingEventsForArtist(artist.id),
    getPublishedVideos({ artistId: artist.id }),
    getSiteSettings(),
    getPublishedReleases(),
  ]);
  const releases = music.releases.filter(
    (release) => release.artist.id === artist.id,
  );
  // The cover leads the photos; the portrait is already in the header.
  const gallery = [
    ...(artist.cover ? [artist.cover] : []),
    ...artist.images.filter((image) => image.id !== artist.cover?.id),
  ].filter((image) => image.id !== artist.portrait?.id);
  const paragraphs = (artist.bio ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: artist.stageName,
    url: new URL(
      `/artists/${artist.slug}`,
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    ).toString(),
    genre: genreLabels(artist.genres),
    image: artist.portrait?.url,
    description: artist.tagline ?? undefined,
    sameAs: artist.links.map((link) => link.url),
  };

  const others = (await getPublishedArtists())
    .filter((other) => other.id !== artist.id)
    .slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so profile text can't close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <DetailHero
        back={{ href: "/artists", label: "All artists" }}
        title={artist.stageName}
        facts={
          <>
            {styles ? <Meta className="text-text!">{styles}</Meta> : null}
            {place ? <Meta>{place}</Meta> : null}
          </>
        }
        badges={artist.isDemo && settings.showDemoLabels ? <DemoBadge /> : null}
        lead={artist.tagline ? <p>{artist.tagline}</p> : null}
        actions={
          <>
            <ButtonLink href={`/book/${artist.slug}`} size="lg">
              Request booking
            </ButtonLink>
            {artist.links.length ? (
              <ButtonLink href="#listen" variant="secondary" size="lg">
                Listen
              </ButtonLink>
            ) : null}
          </>
        }
        media={
          <figure className="max-w-64 sm:max-w-72 md:max-w-none">
            <ArtistLens
              artist={artist}
              priority
              sizes="(min-width: 1024px) 27rem, 18rem"
            />
            {artist.portrait?.credit ? (
              <figcaption className="mt-3 text-label text-muted md:text-center">
                {photoCredit(artist.portrait.credit)}
              </figcaption>
            ) : null}
          </figure>
        }
      />

      <Container className="page-grid gap-y-block py-section">
        <div className="col-span-full flex flex-col gap-section lg:col-span-7">
          {paragraphs.length ? (
            <section aria-labelledby="bio-heading">
              <h2 id="bio-heading" className="font-display text-section">
                About
              </h2>
              <div className="mt-5 flex max-w-[66ch] flex-col gap-4 text-lead text-text/90">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          ) : null}

          {artist.links.length ? (
            <section id="listen" aria-labelledby="links-heading">
              <h2 id="links-heading" className="font-display text-section">
                Listen and follow
              </h2>
              <ul className="mt-4 flex flex-wrap gap-x-7">
                {artist.links.map((link) => (
                  <li key={link.url}>
                    <ExternalLink
                      href={link.url}
                      rel="noopener noreferrer nofollow"
                      className="text-lead"
                    >
                      {LINK_PLATFORMS[link.platform]}
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {shows.length ? (
            <section aria-labelledby="shows-heading">
              <h2 id="shows-heading" className="font-display text-section">
                Upcoming shows
              </h2>
              <ul className="mt-5 border-t border-line">
                {shows.map((show) => (
                  <li key={show.id} className="border-b border-line">
                    <Link
                      href={`/events/${show.slug}`}
                      className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <span className="font-display text-card transition-colors duration-(--duration-micro) group-hover:text-accent">
                        {show.title}
                      </span>
                      <Meta>
                        {formatEventRange(
                          show.startsAt,
                          show.endsAt,
                          show.timezone,
                        )}
                        {eventPlace(show) ? `, ${eventPlace(show)}` : ""}
                      </Meta>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="col-span-full lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:self-start">
          <div className="rounded-panel bg-surface-1 p-6 sm:p-7">
            <h2 className="font-display text-sub">Book {artist.stageName}</h2>
            <div className="mt-3 flex flex-col gap-3 text-muted">
              {artist.bookingInfo ? (
                artist.bookingInfo
                  .split(/\n\s*\n|\n/)
                  .filter((line) => line.trim())
                  .map((line, index) => <p key={index}>{line}</p>)
              ) : (
                <p>
                  Send your date, city and stage. We check availability and
                  reply with a quote.
                </p>
              )}
            </div>
            <ButtonLink href={`/book/${artist.slug}`} className="mt-5 w-full">
              Request booking
            </ButtonLink>
            {artist.availability.length ? (
              <div className="mt-6 border-t border-line pt-5">
                <h3 className="font-semibold">Dates and availability</h3>
                <ul className="mt-3 flex flex-col gap-3 text-meta">
                  {artist.availability.map((window) => (
                    <li
                      key={`${window.startsOn}-${window.endsOn}-${window.status}`}
                    >
                      <span className="block font-semibold">
                        {formatDateRange(window.startsOn, window.endsOn)}
                        {window.location ? `, ${window.location}` : ""}
                      </span>
                      <span className="block text-muted">
                        {AVAILABILITY_STATUSES[window.status]}
                        {window.note ? `. ${window.note}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {artist.pressKit ? (
              <ExternalLink
                href={artist.pressKit.url}
                className="mt-4 text-meta"
              >
                Download press kit (PDF)
              </ExternalLink>
            ) : null}
          </div>
        </aside>
      </Container>

      {releases.length ? (
        <PageSection id="music" label="Music">
          <SectionHeader
            heading="Music"
            link={{ label: "Music store", href: "/music" }}
          />
          <ul className="grid grid-cols-2 gap-x-gap gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {releases.map((release) => (
              <li key={release.id}>
                <ReleaseCard release={release} showArtist={false} />
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {gallery.length ? (
        <PageSection label="Photos">
          <SectionHeader heading="Photos" />
          <PhotoGrid images={gallery} />
        </PageSection>
      ) : null}

      {videos.length ? (
        <PageSection label="Videos" band>
          <SectionHeader heading="Videos" />
          <ul className="grid gap-x-gap gap-y-10 sm:grid-cols-2">
            {videos.map((video) => (
              <li key={video.id}>
                <VideoCard video={video} />
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {others.length ? (
        <PageSection label="More artists" className="border-t border-line">
          <SectionHeader
            heading="More from the roster"
            link={{ label: "All artists", href: "/artists" }}
          />
          <ArtistGrid
            artists={others}
            headingLevel={3}
            showDemo={settings.showDemoLabels}
          />
        </PageSection>
      ) : null}
    </>
  );
}
