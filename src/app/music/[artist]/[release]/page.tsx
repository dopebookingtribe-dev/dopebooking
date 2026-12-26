import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Container } from "@/components/ui/container";
import { FactList, type Fact } from "@/components/ui/facts";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import { CONTAINERS } from "@/modules/media/image-specs";
import { formatCents } from "@/modules/marketplace/schemas";
import { BuyButtons } from "@/modules/music/components/buy-buttons";
import { ReleaseCard } from "@/modules/music/components/release-card";
import {
  PlayAll,
  TrackList,
  type TrackListItem,
} from "@/modules/music/components/track-list";
import {
  getPublishedReleases,
  getRelease,
  releaseHref,
  type ReleaseDetail,
} from "@/modules/music/queries";
import { FILE_FORMATS, RELEASE_TYPES } from "@/modules/music/schemas";

type Props = PageProps<"/music/[artist]/[release]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { artist, release: slug } = await params;
  const release = await getRelease(artist, slug);
  if (!release) return { title: "Release not found" };
  const title = `${release.title} by ${release.artist.name}`;
  const description =
    release.description?.slice(0, 155) ??
    `${RELEASE_TYPES[release.type]} by ${release.artist.name}. Preview and download in ${release.formats.map((f) => FILE_FORMATS[f].label).join(", ")}.`;
  return {
    title,
    description,
    alternates: { canonical: releaseHref(release) },
    openGraph: {
      title: `${title} | DopeBooking Music`,
      description,
      type: "music.album",
      images: release.cover
        ? [
            {
              url: release.cover.url,
              width: release.cover.width,
              height: release.cover.height,
              alt: release.cover.alt,
            },
          ]
        : undefined,
    },
  };
}

export default function ReleasePage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Release params={params} />
    </Suspense>
  );
}

function trackItems(release: ReleaseDetail): TrackListItem[] {
  const toItem =
    (
      from: ReleaseDetail | ReleaseDetail["bundleItems"][number],
      label?: string,
    ) =>
    (track: ReleaseDetail["tracks"][number]): TrackListItem => ({
      id: track.id,
      position: track.position,
      title: track.title,
      duration: track.duration,
      bpm: track.bpm,
      musicalKey: track.musicalKey,
      from: label,
      preview: track.previewUrl
        ? {
            id: track.id,
            title: track.title,
            previewUrl: track.previewUrl,
            duration: track.duration,
            releaseTitle: from.title,
            releaseHref: releaseHref(from),
            artistName: from.artist.name,
            cover: from.cover?.url ?? null,
          }
        : null,
    });
  return release.tracks.map(toItem(release));
}

async function Release({ params }: { params: Props["params"] }) {
  const { artist: artistSlug, release: slug } = await params;
  const release = await getRelease(artistSlug, slug);
  if (!release) notFound();

  // Bundles list the tracks of every release inside them.
  const { tracks: allTracks, releases } = await getPublishedReleases();
  const items =
    release.type === "bundle"
      ? release.bundleItems.flatMap((item) =>
          (allTracks[item.id] ?? []).map((track) => ({
            id: track.id,
            position: track.position,
            title: track.title,
            duration: track.duration,
            bpm: track.bpm,
            musicalKey: track.musicalKey,
            from: item.title,
            preview: track.previewUrl
              ? {
                  id: track.id,
                  title: track.title,
                  previewUrl: track.previewUrl,
                  duration: track.duration,
                  releaseTitle: item.title,
                  releaseHref: releaseHref(item),
                  artistName: item.artist.name,
                  cover: item.cover?.url ?? null,
                }
              : null,
          })),
        )
      : trackItems(release);
  const runtime = items.reduce((sum, track) => sum + (track.duration ?? 0), 0);
  const more = releases.filter(
    (other) => other.artist.id === release.artist.id && other.id !== release.id,
  );
  const separatePrice = release.bundleItems.reduce(
    (sum, item) => sum + (item.price ?? 0),
    0,
  );

  const facts: Fact[] = [
    [
      "Released",
      release.releaseDate
        ? new Date(release.releaseDate).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })
        : null,
    ],
    ["BPM", release.bpm ? String(release.bpm) : null],
    ["Key", release.musicalKey],
    ["Label", release.label],
    ["Catalogue", release.catalogNumber],
    ["Length", runtime ? `${Math.round(runtime / 60)} min` : null],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": release.type === "track" ? "MusicRecording" : "MusicAlbum",
    name: release.title,
    byArtist: { "@type": "MusicGroup", name: release.artist.name },
    ...(release.cover ? { image: release.cover.url } : {}),
    ...(release.type !== "track" ? { numTracks: items.length } : {}),
    ...(release.price !== null
      ? {
          offers: {
            "@type": "Offer",
            price: (release.price / 100).toFixed(2),
            priceCurrency: release.currency,
            availability: release.onSale
              ? "https://schema.org/InStock"
              : "https://schema.org/Discontinued",
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so release text can never close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section data-hero className="border-b border-line">
        <Container className="page-grid items-center gap-y-6 pt-4 pb-9 sm:pt-6 lg:pt-9 lg:pb-12">
          <div className="col-span-full lg:hidden">
            <BackLink href="/music">Music</BackLink>
          </div>
          <div className="relative col-span-full mr-[12%] max-w-96 md:col-span-3 lg:col-span-5 lg:max-w-[30rem]">
            <div
              aria-hidden
              className="sleeve-disc absolute inset-[3%] translate-x-[16%] rotate-12 rounded-full"
            />
            <div
              className={`relative ${CONTAINERS.releaseCover} overflow-hidden rounded-media bg-surface-2`}
            >
              {release.cover ? (
                <Picture
                  image={release.cover}
                  priority
                  sizes="(min-width: 1024px) 30rem, 24rem"
                />
              ) : null}
            </div>
          </div>
          <div className="col-span-full md:col-span-5 lg:col-span-7 lg:pl-6">
            <BackLink href="/music" className="max-lg:hidden">
              Music
            </BackLink>
            <h1 className="font-display text-title text-balance lg:mt-5">
              {release.title}
            </h1>
            <p className="mt-3 text-sub">
              <Link
                href={`/artists/${release.artist.slug}`}
                className="underline decoration-line-strong underline-offset-4 hover:text-accent"
              >
                {release.artist.name}
              </Link>
            </p>
            <Meta className="mt-2">
              {[
                RELEASE_TYPES[release.type],
                (release.subgenre ?? release.genre)?.name,
              ]
                .filter(Boolean)
                .join(", ")}
            </Meta>
            <div className="mt-6 flex flex-col gap-4">
              <PlayAll tracks={items} />
              <BuyButtons
                releaseId={release.id}
                price={release.price}
                currency={release.currency}
                onSale={release.onSale}
              />
              {release.type === "bundle" &&
              separatePrice > (release.price ?? 0) ? (
                <p className="text-meta text-success">
                  Save{" "}
                  {formatCents(
                    separatePrice - (release.price ?? 0),
                    release.currency,
                  )}{" "}
                  compared with buying each release.
                </p>
              ) : null}
              <p className="max-w-[60ch] text-meta text-muted">
                {release.formats.length
                  ? `Download in ${release.formats.map((format) => FILE_FORMATS[format].label).join(", ")}. `
                  : ""}
                Previews are short clips; you get the full tracks after paying.{" "}
                <Link
                  href="/legal/music-license"
                  className="underline underline-offset-4 hover:text-text"
                >
                  Personal licence
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container className="page-grid gap-y-block py-section">
        <section
          aria-labelledby="tracks-heading"
          className="col-span-full lg:col-span-7"
        >
          <h2 id="tracks-heading" className="font-display text-section">
            {items.length === 1 ? "Track" : `${items.length} tracks`}
          </h2>
          <div className="mt-5">
            <TrackList tracks={items} />
          </div>
        </section>
        <div className="col-span-full flex flex-col gap-9 lg:col-span-4 lg:col-start-9">
          {release.description ? (
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="font-display text-sub">
                About
              </h2>
              <p className="mt-3 whitespace-pre-line text-text/90">
                {release.description}
              </p>
            </section>
          ) : null}
          <FactList facts={facts} />
          {release.credits ? (
            <section aria-labelledby="credits-heading">
              <h2 id="credits-heading" className="font-display text-sub">
                Credits
              </h2>
              <p className="mt-3 text-meta whitespace-pre-line text-muted">
                {release.credits}
              </p>
            </section>
          ) : null}
        </div>
      </Container>

      {release.type === "bundle" && release.bundleItems.length ? (
        <PageSection label="In this bundle">
          <SectionHeader heading="In this bundle" />
          <Releases releases={release.bundleItems} />
        </PageSection>
      ) : null}

      {more.length ? (
        <PageSection label={`More from ${release.artist.name}`} band>
          <SectionHeader
            heading={`More from ${release.artist.name}`}
            link={{
              label: "Artist profile",
              href: `/artists/${release.artist.slug}#music`,
            }}
          />
          <Releases releases={more.slice(0, 8)} />
        </PageSection>
      ) : null}
    </>
  );
}

function Releases({
  releases,
}: {
  releases: React.ComponentProps<typeof ReleaseCard>["release"][];
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-gap gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {releases.map((release) => (
        <li key={release.id}>
          <ReleaseCard release={release} showArtist={false} />
        </li>
      ))}
    </ul>
  );
}
