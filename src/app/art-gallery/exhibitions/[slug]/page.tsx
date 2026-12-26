import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { PageHero } from "@/components/site/page-hero";
import { StringArt } from "@/components/site/string-art";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DemoBadge } from "@/components/ui/demo-badge";
import { ExternalLink } from "@/components/ui/external-link";
import { FactList } from "@/components/ui/facts";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import {
  ArtParagraphs,
  JsonLd,
  placeLabel,
  siteUrl,
  TimingBadge,
} from "@/modules/art/components/art-ui";
import { ArtArtistCardView } from "@/modules/art/components/artist-arch";
import { ArtworkGrid } from "@/modules/art/components/artwork-grid";
import { ExhibitionGrid } from "@/modules/art/components/exhibition-card";
import { PhotoCollections } from "@/modules/art/components/photo-collections";
import { getArtCatalog, getArtExhibitionDetail } from "@/modules/art/queries";
import {
  disciplineLabels,
  formatDateRange,
  PARTNER_KINDS,
} from "@/modules/art/schemas";
import { getSiteSettings } from "@/modules/cms/queries";
import { VideoCard } from "@/modules/videos/components/video-card";
import { getPublishedVideos } from "@/modules/videos/queries";

type Props = PageProps<"/art-gallery/exhibitions/[slug]">;

async function load(slug: string) {
  const catalog = await getArtCatalog();
  const exhibition = catalog.exhibitions.find((e) => e.slug === slug);
  if (!exhibition) return null;
  const detail = await getArtExhibitionDetail(slug);
  if (!detail) return null;
  return { catalog, exhibition, detail };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return { title: "Exhibition not found" };
  const { exhibition, detail } = data;
  const description =
    detail.seoDescription ??
    exhibition.summary ??
    [
      exhibition.festival?.name,
      formatDateRange(
        exhibition.startsOn,
        exhibition.endsOn,
        exhibition.dateNote,
      ),
      placeLabel(exhibition),
    ]
      .filter(Boolean)
      .join(", ");
  return {
    title: detail.seoTitle ?? exhibition.title,
    description,
    alternates: { canonical: `/art-gallery/exhibitions/${exhibition.slug}` },
    openGraph: {
      title: `${exhibition.title} | Peppino Gallery`,
      description,
      images: exhibition.cover
        ? [
            {
              url: exhibition.cover.url,
              width: exhibition.cover.width,
              height: exhibition.cover.height,
              alt: exhibition.cover.alt,
            },
          ]
        : undefined,
    },
  };
}

export default function ExhibitionPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Exhibition params={params} />
    </Suspense>
  );
}

async function Exhibition({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { catalog, exhibition, detail } = data;
  const [videos, settings] = await Promise.all([
    getPublishedVideos({ artExhibitionId: exhibition.id }),
    getSiteSettings(),
  ]);

  const artistById = new Map(catalog.artists.map((a) => [a.id, a]));
  const lineup = catalog.participations
    .filter((p) => p.exhibitionId === exhibition.id)
    .flatMap((p) => {
      const artist = artistById.get(p.artistId);
      return artist ? [{ ...p, artist }] : [];
    });
  const curators = lineup.filter((p) => p.roles.includes("curator"));
  const workById = new Map(catalog.works.map((w) => [w.id, w]));
  const works = (catalog.collections[exhibition.id] ?? []).flatMap((id) => {
    const work = workById.get(id);
    return work ? [work] : [];
  });
  const madeTogether = works.filter((w) => w.credits.length > 1);
  const disciplines = [
    ...new Set([
      ...lineup.flatMap((p) => p.artist.disciplines),
      ...works.flatMap((w) => (w.discipline ? [w.discipline] : [])),
    ]),
  ];
  const dates = formatDateRange(
    exhibition.startsOn,
    exhibition.endsOn,
    exhibition.dateNote,
  );
  const place = placeLabel(exhibition);
  const accent = exhibition.accent ?? "var(--accent)";
  const memberCounts = Object.fromEntries(
    Object.entries(catalog.members).map(([id, list]) => [id, list.length]),
  );

  const related = [
    ...catalog.exhibitions.filter(
      (e) =>
        e.id !== exhibition.id &&
        exhibition.festival &&
        e.festival?.id === exhibition.festival.id,
    ),
    ...catalog.exhibitions.filter(
      (e) =>
        e.id !== exhibition.id &&
        (!exhibition.festival || e.festival?.id !== exhibition.festival.id),
    ),
  ].slice(0, 3);

  const partnerGroups = (
    Object.keys(PARTNER_KINDS) as (keyof typeof PARTNER_KINDS)[]
  )
    .map((kind) => ({
      kind,
      items: detail.partners.filter((p) => p.kind === kind),
    }))
    .filter((group) => group.items.length);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ExhibitionEvent",
    name: exhibition.title,
    description:
      exhibition.summary ?? detail.overview?.slice(0, 300) ?? undefined,
    url: siteUrl(`/art-gallery/exhibitions/${exhibition.slug}`),
    image: exhibition.cover?.url,
    startDate: exhibition.startsOn ?? undefined,
    endDate: exhibition.endsOn ?? exhibition.startsOn ?? undefined,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location:
      exhibition.city || exhibition.venueName
        ? {
            "@type": "Place",
            name:
              exhibition.venueName ??
              exhibition.festival?.name ??
              exhibition.city,
            address: {
              "@type": "PostalAddress",
              addressLocality: exhibition.city ?? undefined,
              addressCountry: exhibition.country ?? undefined,
            },
          }
        : undefined,
    superEvent: exhibition.festival
      ? {
          "@type": "Festival",
          name: exhibition.festival.name,
          url: exhibition.festival.websiteUrl ?? undefined,
        }
      : undefined,
    organizer: {
      "@type": "Organization",
      name: "Peppino Gallery",
      url: siteUrl("/art-gallery"),
    },
    performer: lineup.map((p) => ({
      "@type": p.artist.kind === "collective" ? "PerformingGroup" : "Person",
      name: p.artist.name,
      url: siteUrl(`/art-gallery/artists/${p.artist.slug}`),
    })),
  };

  return (
    <div style={{ "--thread": accent } as CSSProperties}>
      <JsonLd data={jsonLd} />

      <PageHero
        above={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <BackLink href="/art-gallery/exhibitions">All exhibitions</BackLink>
            <TimingBadge timing={exhibition.timing} />
            {exhibition.isDemo && settings.showDemoLabels ? (
              <DemoBadge />
            ) : null}
          </div>
        }
        title={exhibition.title}
        lead={
          exhibition.subtitle ? (
            <span className="font-serif-art text-[1.5rem] italic lg:text-[1.75rem]">
              {exhibition.subtitle}
            </span>
          ) : undefined
        }
        body={
          <>
            <p className="font-semibold text-text">
              {[dates, place].filter(Boolean).join(", ")}
            </p>
            {exhibition.festival ? <p>{exhibition.festival.name}</p> : null}
            {curators.length ? (
              <p>Curated by {curators.map((c) => c.artist.name).join(" & ")}</p>
            ) : null}
          </>
        }
        actions={
          detail.event ? (
            <ButtonLink href={`/events/${detail.event.slug}`}>
              Line-up and tickets
            </ButtonLink>
          ) : undefined
        }
        photo={
          exhibition.cover
            ? {
                image: exhibition.cover,
              }
            : null
        }
        emblem={<StringArt variant={1} className="size-full" />}
      />

      {/* Overview, concept and facts */}
      <Container className="page-grid gap-y-block py-section">
        <div className="col-span-full flex flex-col gap-block lg:col-span-7">
          {exhibition.summary ? (
            <p className="max-w-[44ch] text-sub text-pretty">
              {exhibition.summary}
            </p>
          ) : null}
          {detail.overview ? (
            <section aria-labelledby="overview-heading">
              <h2 id="overview-heading" className="font-display text-section">
                About the exhibition
              </h2>
              <div className="mt-5 flex max-w-[66ch] flex-col gap-4 text-lead text-text/90">
                <ArtParagraphs text={detail.overview} />
              </div>
            </section>
          ) : null}
          {detail.concept ? (
            <section aria-labelledby="concept-heading">
              <h2 id="concept-heading" className="font-display text-section">
                Artistic concept
              </h2>
              <div className="mt-5 flex max-w-[44ch] flex-col gap-4 border-l-2 border-(--thread) pl-6 font-serif-art text-[1.625rem] leading-snug italic">
                <ArtParagraphs text={detail.concept} />
              </div>
            </section>
          ) : null}
          {!exhibition.summary && !detail.overview && !detail.concept ? (
            <p className="text-lead text-muted">
              More about this exhibition soon.
            </p>
          ) : null}
        </div>

        <aside className="col-span-full lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:self-start">
          <FactList
            facts={[
              ["Festival", exhibition.festival?.name],
              ["Dates", dates],
              ["Place", place],
              ["Artists", lineup.length ? String(lineup.length) : null],
              ["Works", works.length ? String(works.length) : null],
              ["Disciplines", disciplineLabels(disciplines).join(", ")],
            ]}
          />
          {detail.externalUrl || exhibition.festival?.websiteUrl ? (
            <ExternalLink
              href={
                detail.externalUrl ?? exhibition.festival?.websiteUrl ?? "#"
              }
              className="mt-3"
            >
              {detail.externalUrl
                ? "Festival website"
                : `${exhibition.festival?.name} website`}
            </ExternalLink>
          ) : null}
        </aside>
      </Container>

      {lineup.length ? (
        <PageSection id="artists" label="Participating artists" band>
          <SectionHeader
            heading="The artists"
            body={
              lineup.length > 1
                ? `${lineup.length} artists made this exhibition together.`
                : undefined
            }
          />
          <ul className="grid grid-cols-2 gap-x-gap gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {lineup.map((p) => (
              <li key={p.artistId}>
                <ArtArtistCardView
                  artist={p.artist}
                  roles={p.roles}
                  note={p.note}
                  memberCount={memberCounts[p.artist.id]}
                  showDemo={settings.showDemoLabels}
                />
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {works.length ? (
        <PageSection id="collection" label="The collection">
          <SectionHeader
            heading="The collection"
            body="Select a work to see it full screen with its label."
          />
          <ArtworkGrid works={works} showDemo={settings.showDemoLabels} />
        </PageSection>
      ) : null}

      {madeTogether.length ? (
        <PageSection id="made-together" label="Made together" band>
          <SectionHeader
            heading="Made together"
            body="Collaborative works and special projects created by several artists for this exhibition."
          />
          <ul className="grid gap-x-gap gap-y-9 md:grid-cols-2">
            {madeTogether.map((work) => (
              <li
                key={work.id}
                className="grid grid-cols-[7rem_minmax(0,1fr)] gap-5 sm:grid-cols-[10rem_minmax(0,1fr)]"
              >
                <Link
                  href={`/art-gallery/works/${work.slug}`}
                  className="relative block self-start overflow-hidden bg-surface-2"
                  style={{
                    aspectRatio: work.image
                      ? `${work.image.width} / ${work.image.height}`
                      : "1",
                  }}
                >
                  {work.image ? (
                    <Image
                      src={work.image.url}
                      alt={work.image.alt}
                      fill
                      sizes="10rem"
                      className="object-contain"
                    />
                  ) : null}
                </Link>
                <div>
                  <Link
                    href={`/art-gallery/works/${work.slug}`}
                    className="font-serif-art text-[1.5rem] italic hover:text-accent"
                  >
                    {work.title}
                  </Link>
                  <p className="mt-1 text-meta">
                    {work.credits.map((c, i) => (
                      <span key={c.artist.id}>
                        {i ? " & " : ""}
                        <Link
                          href={`/art-gallery/artists/${c.artist.slug}`}
                          className="underline decoration-line-strong underline-offset-4 hover:text-accent"
                        >
                          {c.artist.name}
                        </Link>
                        {c.credit ? (
                          <span className="text-muted"> ({c.credit})</span>
                        ) : null}
                      </span>
                    ))}
                  </p>
                  {work.description ? (
                    <p className="mt-3 line-clamp-4 text-meta text-muted">
                      {work.description}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {detail.photos.length ? (
        <PageSection id="photos" label="Exhibition photography">
          <SectionHeader
            heading="In the space"
            body="The exhibition as it was lived: installations, close-ups, festival moments and the work behind them."
          />
          <PhotoCollections photos={detail.photos} />
        </PageSection>
      ) : null}

      {videos.length ? (
        <PageSection id="videos" label="Videos" band>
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

      {partnerGroups.length ? (
        <PageSection id="partners" label="Partners">
          <SectionHeader heading="With thanks to" />
          <div className="flex flex-col gap-7">
            {partnerGroups.map((group) => (
              <div
                key={group.kind}
                className="grid gap-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center"
              >
                <h3 className="text-meta text-muted">
                  {PARTNER_KINDS[group.kind]}
                </h3>
                <ul className="flex flex-wrap items-center gap-x-10 gap-y-6">
                  {group.items.map((partner) => {
                    const body = partner.logo ? (
                      <Image
                        src={partner.logo.url}
                        alt={partner.name}
                        width={partner.logo.width}
                        height={partner.logo.height}
                        sizes="10rem"
                        className="h-auto max-h-14 w-auto max-w-40 object-contain"
                      />
                    ) : (
                      <span className="font-display text-card">
                        {partner.name}
                      </span>
                    );
                    return (
                      <li key={partner.id}>
                        {partner.url ? (
                          <a
                            href={partner.url}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="inline-flex min-h-11 items-center hover:text-accent"
                          >
                            {body}
                            <span className="sr-only">
                              (opens in a new tab)
                            </span>
                          </a>
                        ) : (
                          body
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </PageSection>
      ) : null}

      {related.length ? (
        <PageSection id="more" label="More exhibitions" band>
          <SectionHeader
            heading="More exhibitions"
            link={{
              label: "All exhibitions",
              href: "/art-gallery/exhibitions",
            }}
          />
          <ExhibitionGrid
            exhibitions={related}
            artists={artistById}
            showDemo={settings.showDemoLabels}
          />
        </PageSection>
      ) : null}

      <PageSection
        label="Collaborate with us"
        className="border-t border-line pt-section!"
      >
        <SectionHeader
          heading="Want a gallery like this at your festival?"
          body="Tell us about your event and the space you have. We reply with a concept, artists and a quote."
          className="mb-6"
        />
        <ButtonLink href="/art-gallery/collaborate" size="lg">
          Collaborate with us
        </ButtonLink>
      </PageSection>
    </div>
  );
}
