import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailHero } from "@/components/site/detail-hero";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DemoBadge } from "@/components/ui/demo-badge";
import { ExternalLink } from "@/components/ui/external-link";
import { FactList } from "@/components/ui/facts";
import { Meta } from "@/components/ui/meta";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import {
  ArtParagraphs,
  JsonLd,
  siteUrl,
  TimingBadge,
} from "@/modules/art/components/art-ui";
import {
  ArtArtistGrid,
  ArtistArch,
  artistMeta,
} from "@/modules/art/components/artist-arch";
import { ArtworkGrid } from "@/modules/art/components/artwork-grid";
import {
  collaborationWeight,
  collaborations,
  getArtArtist,
  getArtCatalog,
} from "@/modules/art/queries";
import {
  ART_LINK_PLATFORMS,
  disciplineLabels,
  formatDateRange,
  ROLES,
} from "@/modules/art/schemas";
import { getSiteSettings } from "@/modules/cms/queries";
import { PhotoGrid } from "@/modules/galleries/components/photo-grid";
import { VideoCard } from "@/modules/videos/components/video-card";
import { getPublishedVideos } from "@/modules/videos/queries";
import { photoCredit } from "@/lib/photo-credit";

type Props = PageProps<"/art-gallery/artists/[slug]">;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artist = await getArtArtist(slug);
  if (!artist) return { title: "Artist not found" };
  const description =
    artist.seoDescription ??
    artist.tagline ??
    artist.bio?.slice(0, 155) ??
    `${artist.name}: ${disciplineLabels(artist.disciplines).join(", ")}. Peppino Gallery.`;
  return {
    title: artist.seoTitle ?? artist.name,
    description,
    alternates: { canonical: `/art-gallery/artists/${artist.slug}` },
    openGraph: {
      title: `${artist.name} | Peppino Gallery`,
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

export default function ArtArtistPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const [artist, catalog, settings] = await Promise.all([
    getArtArtist(slug),
    getArtCatalog(),
    getSiteSettings(),
  ]);
  if (!artist) notFound();
  const videos = await getPublishedVideos({ artArtistId: artist.id });

  const artistById = new Map(catalog.artists.map((a) => [a.id, a]));
  const works = catalog.works.filter((w) =>
    w.credits.some((c) => c.artist.id === artist.id),
  );
  const shows = catalog.participations
    .filter((p) => p.artistId === artist.id)
    .flatMap((p) => {
      const exhibition = catalog.exhibitions.find(
        (e) => e.id === p.exhibitionId,
      );
      return exhibition ? [{ ...p, exhibition }] : [];
    })
    .sort((a, b) =>
      (b.exhibition.startsOn ?? "9999").localeCompare(
        a.exhibition.startsOn ?? "9999",
      ),
    );
  const members = (catalog.members[artist.id] ?? []).flatMap((id) => {
    const member = artistById.get(id);
    return member ? [member] : [];
  });
  const collectives = Object.entries(catalog.members)
    .filter(([, list]) => list.includes(artist.id))
    .flatMap(([id]) => {
      const collective = artistById.get(id);
      return collective ? [collective] : [];
    });
  const collaborators = collaborations(catalog)
    .filter((c) => c.a === artist.id || c.b === artist.id)
    .sort((x, y) => collaborationWeight(y) - collaborationWeight(x))
    .flatMap((c) => {
      const other = artistById.get(c.a === artist.id ? c.b : c.a);
      return other ? [{ other, link: c }] : [];
    })
    .slice(0, 8);
  const memberCounts = Object.fromEntries(
    Object.entries(catalog.members).map(([id, list]) => [id, list.length]),
  );
  const festivals = [
    ...new Set(
      shows.flatMap((s) =>
        s.exhibition.festival ? [s.exhibition.festival.name] : [],
      ),
    ),
  ];
  const disciplines = disciplineLabels(artist.disciplines);
  const place = artistMeta(artist);
  const invite = `/art-gallery/collaborate?artist=${artist.slug}#inquiry`;
  const others = catalog.artists
    .filter(
      (a) =>
        a.id !== artist.id && !collaborators.some((c) => c.other.id === a.id),
    )
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": artist.kind === "collective" ? "Organization" : "Person",
    name: artist.name,
    alternateName: artist.stageName ?? undefined,
    url: siteUrl(`/art-gallery/artists/${artist.slug}`),
    image: artist.portrait?.url,
    description: artist.tagline ?? artist.bio?.slice(0, 300) ?? undefined,
    ...(artist.kind === "collective"
      ? {
          member: members.map((m) => ({
            "@type": "Person",
            name: m.name,
            url: siteUrl(`/art-gallery/artists/${m.slug}`),
          })),
        }
      : {
          jobTitle: disciplines[0] ?? "Visual artist",
          knowsAbout: disciplines,
        }),
    homeLocation: artist.country
      ? {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: artist.basedIn ?? undefined,
            addressCountry: artist.country,
          },
        }
      : undefined,
    sameAs: [
      ...artist.links.map((l) => l.url),
      ...(artist.websiteUrl ? [artist.websiteUrl] : []),
    ],
  };

  // The wide cover leads the photos.
  const photos = [...(artist.cover ? [artist.cover] : []), ...artist.images];

  return (
    <>
      <JsonLd data={jsonLd} />

      <DetailHero
        back={{ href: "/art-gallery/artists", label: "All artists" }}
        title={artist.name}
        facts={
          <>
            <Meta className="text-text!">
              {artist.kind === "collective"
                ? "Collective"
                : disciplines.slice(0, 3).join(", ") || "Artist"}
            </Meta>
            {place ? <Meta>{place}</Meta> : null}
          </>
        }
        badges={artist.isDemo && settings.showDemoLabels ? <DemoBadge /> : null}
        lead={
          artist.stageName || artist.tagline ? (
            <>
              {artist.stageName ? (
                <p className="mb-1.5 font-serif-art text-[1.5rem] text-text italic">
                  Also known as {artist.stageName}
                </p>
              ) : null}
              {artist.tagline ? <p>{artist.tagline}</p> : null}
            </>
          ) : null
        }
        actions={
          <>
            {artist.inquiriesEnabled ? (
              <ButtonLink href={invite} size="lg">
                Invite to your festival
              </ButtonLink>
            ) : null}
            {works.length ? (
              <ButtonLink href="#portfolio" variant="secondary" size="lg">
                See the works
              </ButtonLink>
            ) : null}
          </>
        }
        media={
          <figure className="max-w-52 sm:max-w-60 md:ml-auto lg:max-w-[20rem]">
            <ArtistArch
              artist={artist}
              priority
              sizes="(min-width: 1024px) 20rem, 15rem"
            />
            {artist.portrait?.credit ? (
              <figcaption className="mt-2 text-label text-muted">
                {photoCredit(artist.portrait.credit)}
              </figcaption>
            ) : null}
          </figure>
        }
      />

      {works.length ? (
        <PageSection id="portfolio" label="Works">
          <SectionHeader
            heading="Works"
            body={
              works.some((work) => work.credits.length > 1)
                ? "Works made with others name every artist."
                : undefined
            }
          />
          <ArtworkGrid
            works={works}
            showCredits={works.some((work) => work.credits.length > 1)}
            showDemo={settings.showDemoLabels}
          />
        </PageSection>
      ) : null}

      <Container
        className={`page-grid gap-y-block pb-section ${works.length ? "" : "pt-section"}`}
      >
        <div className="col-span-full flex flex-col gap-section lg:col-span-7">
          {artist.statement ? (
            <section aria-labelledby="statement-heading">
              <h2 id="statement-heading" className="font-display text-section">
                Artist statement
              </h2>
              <blockquote className="mt-5 flex max-w-[34ch] flex-col gap-4 font-serif-art text-[clamp(1.625rem,1.2rem+1.4vw,2.375rem)] leading-[1.2] text-pretty italic">
                <ArtParagraphs text={artist.statement} />
              </blockquote>
            </section>
          ) : null}
          {artist.bio ? (
            <section aria-labelledby="bio-heading">
              <h2 id="bio-heading" className="font-display text-section">
                Biography
              </h2>
              <div className="mt-5 flex max-w-[66ch] flex-col gap-4 text-lead text-text/90">
                <ArtParagraphs text={artist.bio} />
              </div>
            </section>
          ) : null}
          {artist.techniques ? (
            <section aria-labelledby="style-heading">
              <h2 id="style-heading" className="font-display text-section">
                Style and techniques
              </h2>
              <div className="mt-5 flex max-w-[66ch] flex-col gap-4 text-text/90">
                <ArtParagraphs text={artist.techniques} />
              </div>
            </section>
          ) : null}
          {!artist.bio && !artist.techniques && !artist.statement ? (
            <p className="text-lead text-muted">
              A full biography is coming soon.
            </p>
          ) : null}
        </div>

        <aside className="col-span-full flex flex-col gap-7 lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:self-start">
          <FactList
            facts={[
              ["Disciplines", disciplines.join(", ")],
              ["Specialisation", artist.specialization],
              ["Based in", place],
              ["Exhibitions", shows.length ? String(shows.length) : null],
              ["Festivals", festivals.join(", ")],
              [
                "Music",
                artist.musicArtist ? (
                  <Link
                    href={`/artists/${artist.musicArtist.slug}`}
                    className="underline decoration-line-strong underline-offset-4 hover:text-accent"
                  >
                    {artist.musicArtist.stageName} on our roster
                  </Link>
                ) : null,
              ],
            ]}
          />
          {artist.links.length || artist.websiteUrl ? (
            <div>
              <h2 className="font-semibold">Follow {artist.name}</h2>
              <ul className="mt-1 flex flex-wrap gap-x-6">
                {artist.websiteUrl ? (
                  <li>
                    <ExternalLink href={artist.websiteUrl}>
                      Website
                    </ExternalLink>
                  </li>
                ) : null}
                {artist.links.map((link) => (
                  <li key={link.url}>
                    <ExternalLink
                      href={link.url}
                      rel="noopener noreferrer nofollow"
                    >
                      {ART_LINK_PLATFORMS[link.platform]}
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {artist.inquiriesEnabled ? (
            <div className="rounded-panel bg-surface-1 p-6">
              <p className="text-muted">
                Bring {artist.name} to your festival, gallery or event: live
                painting, an installation or a place in a group show.
              </p>
              <ButtonLink
                href={invite}
                variant="secondary"
                className="mt-4 w-full"
              >
                Send an inquiry
              </ButtonLink>
            </div>
          ) : null}
        </aside>
      </Container>

      {members.length || collectives.length ? (
        <PageSection
          id="collective"
          label={members.length ? "Members" : "Collectives"}
          band
        >
          <SectionHeader
            heading={
              members.length
                ? "Members"
                : `Part of ${collectives.length === 1 ? "a collective" : "collectives"}`
            }
            body={
              members.length
                ? `${artist.name} brings together ${plural(members.length, "artist")}.`
                : undefined
            }
          />
          <ArtArtistGrid
            artists={members.length ? members : collectives}
            memberCounts={memberCounts}
            showDemo={settings.showDemoLabels}
          />
        </PageSection>
      ) : null}

      {shows.length ? (
        <PageSection
          id="exhibitions"
          label="Exhibitions and festival appearances"
          band
        >
          <SectionHeader heading="Exhibitions and festivals" />
          <ol className="divide-y divide-line border-y border-line">
            {shows.map(({ exhibition, roles, note }) => (
              <li key={exhibition.id}>
                <Link
                  href={`/art-gallery/exhibitions/${exhibition.slug}`}
                  className="group grid gap-1 py-4 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-gap"
                >
                  <span className="font-display text-sub text-muted">
                    {exhibition.startsOn?.slice(0, 4) ?? "TBA"}
                  </span>
                  <span>
                    <span className="block font-display text-card transition-colors duration-(--duration-micro) group-hover:text-accent">
                      {exhibition.title}
                    </span>
                    <span className="mt-0.5 block text-meta text-muted">
                      {[
                        exhibition.festival?.name,
                        formatDateRange(
                          exhibition.startsOn,
                          exhibition.endsOn,
                          exhibition.dateNote,
                        ),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                    <span className="mt-0.5 block text-meta">
                      {roles.map((r) => ROLES[r].label).join(", ")}
                      {note ? `. ${note}` : ""}
                    </span>
                  </span>
                  <TimingBadge
                    timing={exhibition.timing}
                    className="justify-self-start"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </PageSection>
      ) : null}

      {collaborators.length ? (
        <PageSection id="collaborations" label="Collaborations">
          <SectionHeader
            heading="Made together with"
            body="Artists who shared an exhibition or created a work with them."
          />
          <ul className="grid gap-gap sm:grid-cols-2 lg:grid-cols-4">
            {collaborators.map(({ other, link }) => (
              <li key={other.id}>
                <Link
                  href={`/art-gallery/artists/${other.slug}`}
                  className="group flex items-center gap-4"
                >
                  <ArtistArch
                    artist={other}
                    sizes="4rem"
                    className="w-16 shrink-0"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-display text-card group-hover:text-accent">
                      {other.name}
                    </span>
                    <span className="block text-meta text-muted">
                      {[
                        link.exhibitions.length
                          ? plural(link.exhibitions.length, "show")
                          : null,
                        link.works.length
                          ? plural(link.works.length, "shared work")
                          : null,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </PageSection>
      ) : null}

      {photos.length ? (
        <PageSection id="studio" label="In the studio and on site" band>
          <SectionHeader heading="In the studio and on site" />
          <PhotoGrid images={photos} />
        </PageSection>
      ) : null}

      {videos.length ? (
        <PageSection id="videos" label="Videos">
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
        <PageSection id="more" label="More artists" band>
          <SectionHeader
            heading="More artists"
            link={{ label: "All artists", href: "/art-gallery/artists" }}
          />
          <ArtArtistGrid
            artists={others}
            memberCounts={memberCounts}
            showDemo={settings.showDemoLabels}
          />
        </PageSection>
      ) : null}
    </>
  );
}
