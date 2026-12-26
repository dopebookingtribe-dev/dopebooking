import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHero } from "@/components/site/page-hero";
import { StringArt } from "@/components/site/string-art";
import { ButtonLink } from "@/components/ui/button";
import { BackLink } from "@/components/ui/back-link";
import { Badge, DemoBadge } from "@/components/ui/demo-badge";
import { FactList } from "@/components/ui/facts";
import { Picture } from "@/components/ui/picture";
import { CONTAINERS } from "@/modules/media/image-specs";
import { Container } from "@/components/ui/container";
import { Meta } from "@/components/ui/meta";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import { countryName } from "@/lib/countries";
import {
  formatEventDate,
  formatEventRange,
  formatEventTime,
} from "@/lib/datetime";
import { getSiteSettings } from "@/modules/cms/queries";
import { eventPlace, EventRow } from "@/modules/events/components/event-row";
import {
  getPublishedEvent,
  getPublishedEvents,
} from "@/modules/events/queries";
import { GalleryGrid } from "@/modules/galleries/components/gallery-card";
import { getPublishedGalleries } from "@/modules/galleries/queries";
import { VideoCard } from "@/modules/videos/components/video-card";
import { getPublishedVideos } from "@/modules/videos/queries";

type Props = PageProps<"/events/[slug]">;
const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublishedEvent(slug);
  if (!event) return { title: "Event not found" };
  const description =
    event.seoDescription ??
    event.summary ??
    `${formatEventRange(event.startsAt, event.endsAt, event.timezone)}, ${eventPlace(event)}`;
  return {
    title: event.seoTitle ?? event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    ...(event.isDemo ? { robots: { index: false } } : {}),
    openGraph: {
      title: `${event.title} | DopeBooking`,
      description,
      images: event.cover
        ? [{ url: event.cover.url, alt: event.cover.alt }]
        : undefined,
    },
  };
}

export default function EventPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <EventDetail params={params} />
    </Suspense>
  );
}

async function EventDetail({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const event = await getPublishedEvent(slug);
  if (!event) notFound();

  const [galleries, videos, settings, events] = await Promise.all([
    getPublishedGalleries({ eventId: event.id }),
    getPublishedVideos({ eventId: event.id }),
    getSiteSettings(),
    getPublishedEvents(),
  ]);
  const others = [...events.upcoming, ...events.past]
    .filter((other) => other.id !== event.id)
    .slice(0, 3);
  const paragraphs = (event.description ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const tickets =
    event.ticketUrl && !event.isPast ? (
      <ButtonLink
        href={event.ticketUrl}
        target="_blank"
        rel="noopener noreferrer"
        size="lg"
      >
        Get tickets <span className="sr-only">(opens in a new tab)</span>
      </ButtonLink>
    ) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: event.title,
    startDate: event.startsAt,
    endDate: event.endsAt ?? undefined,
    eventStatus: "https://schema.org/EventScheduled",
    url: new URL(`/events/${event.slug}`, siteUrl()).toString(),
    image: event.cover?.url,
    description: event.summary ?? undefined,
    location: {
      "@type": "Place",
      name: event.venueName ?? event.city ?? undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: event.city ?? undefined,
        addressCountry: event.country ?? undefined,
      },
    },
    performer: event.lineup.map((act) => ({
      "@type": "MusicGroup",
      name: act.stageName,
      url: new URL(`/artists/${act.slug}`, siteUrl()).toString(),
    })),
    offers: event.ticketUrl
      ? { "@type": "Offer", url: event.ticketUrl }
      : undefined,
  };

  return (
    <>
      {event.isDemo ? null : (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <PageHero
        above={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <BackLink href="/events">All events</BackLink>
            {event.isPast ? <Badge tone="quiet">Past event</Badge> : null}
            {event.isDemo && settings.showDemoLabels ? <DemoBadge /> : null}
          </div>
        }
        title={event.title}
        lead={
          <span className="text-lead font-semibold">
            {formatEventRange(event.startsAt, event.endsAt, event.timezone)}
            {event.city ? `, ${event.city}` : ""}
            {event.country ? `, ${countryName(event.country)}` : ""}
          </span>
        }
        body={event.summary}
        actions={tickets ?? undefined}
        photo={
          event.cover
            ? {
                image: event.cover,
              }
            : null
        }
        emblem={<StringArt variant={1} className="size-full" />}
      />

      <Container className="page-grid gap-y-block py-section">
        <div className="col-span-full flex flex-col gap-section lg:col-span-7">
          {paragraphs.length ? (
            <div className="flex max-w-[66ch] flex-col gap-4 text-lead text-text/90">
              {paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          ) : null}

          {event.lineup.length ? (
            <section aria-labelledby="lineup-heading">
              <h2 id="lineup-heading" className="font-display text-section">
                Lineup
              </h2>
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {event.lineup.map((act) => (
                  <li key={act.slug}>
                    <Link
                      href={`/artists/${act.slug}`}
                      className="group flex items-center gap-4 py-3"
                    >
                      <span
                        className={`relative w-16 shrink-0 ${CONTAINERS.lineupTile} overflow-hidden rounded-full bg-surface-2 sm:w-20`}
                      >
                        {act.portrait ? (
                          <Picture
                            image={act.portrait}
                            decorative
                            sizes="5rem"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1 font-display text-sub transition-colors duration-(--duration-micro) group-hover:text-accent">
                        {act.stageName}
                      </span>
                      {act.stage || act.setStartsAt ? (
                        <Meta className="text-right">
                          {[
                            act.stage,
                            act.setStartsAt
                              ? `${formatEventDate(act.setStartsAt, event.timezone).slice(0, 3)} ${formatEventTime(act.setStartsAt, event.timezone)}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </Meta>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside
          aria-label="Event information"
          className="col-span-full lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:self-start"
        >
          <FactList
            facts={[
              [
                "When",
                <>
                  {formatEventRange(
                    event.startsAt,
                    event.endsAt,
                    event.timezone,
                  )}
                  <span className="block text-muted">
                    From {formatEventTime(event.startsAt, event.timezone)} (
                    {event.timezone.replaceAll("_", " ")})
                  </span>
                </>,
              ],
              ["Where", eventPlace(event) || null],
            ]}
          />
          <p className="mt-5 text-meta text-muted">
            Want artists like these at your own event?
          </p>
          <ButtonLink href="/artists" variant="secondary" className="mt-3">
            Browse the roster
          </ButtonLink>
        </aside>
      </Container>

      {galleries.length || videos.length ? (
        <PageSection label="Photos and videos">
          <SectionHeader heading="Photos and videos" />
          {videos.length ? (
            <ul className="mb-10 grid gap-x-gap gap-y-10 sm:grid-cols-2">
              {videos.map((video) => (
                <li key={video.id}>
                  <VideoCard video={video} />
                </li>
              ))}
            </ul>
          ) : null}
          <GalleryGrid
            galleries={galleries}
            showDemo={settings.showDemoLabels}
          />
        </PageSection>
      ) : null}

      {others.length ? (
        <PageSection label="More events" band>
          <SectionHeader
            heading="More events"
            link={{ label: "All events", href: "/events" }}
          />
          <div className="border-t border-line">
            {others.map((other) => (
              <EventRow
                key={other.id}
                event={other}
                showDemo={settings.showDemoLabels}
              />
            ))}
          </div>
        </PageSection>
      ) : null}
    </>
  );
}
