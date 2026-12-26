import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { FilterChip, FilterGroup } from "@/components/ui/filters";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { EmptyState, SectionHeader } from "@/components/ui/section";
import { CONTAINERS } from "@/modules/media/image-specs";
import {
  ArtistLens,
  ArtistRow,
} from "@/modules/artists/components/artist-card";
import {
  getPublishedArtists,
  type ArtistCard,
} from "@/modules/artists/queries";
import { formatCents } from "@/modules/marketplace/schemas";
import {
  getMusicGenres,
  getPublishedReleases,
  getTopSellingIds,
  releaseHref,
  type Genre,
  type ReleaseCard as Card,
  type ReleaseTrack,
} from "../queries";
import { RELEASE_TYPES } from "../schemas";
import { BuyButtons } from "./buy-buttons";
import { PlayButton } from "./player";
import { ReleaseCard } from "./release-card";

const BPM_RANGES = {
  "up-to-135": { label: "Up to 135 BPM", min: 0, max: 135 },
  "136-145": { label: "136–145 BPM", min: 136, max: 145 },
  "146-up": { label: "146+ BPM", min: 146, max: 999 },
} as const;
const SORTS = {
  newest: "Newest",
  "price-low": "Price, low to high",
  "price-high": "Price, high to low",
  bpm: "BPM",
} as const;

type Filters = {
  q: string;
  genre: string;
  type: string;
  bpm: string;
  sort: keyof typeof SORTS;
};

function readFilters(params: Record<string, string | string[] | undefined>) {
  const one = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 80) ?? "";
  };
  const sort = one("sort");
  return {
    q: one("q"),
    genre: one("genre"),
    type: one("type") in RELEASE_TYPES ? one("type") : "",
    bpm: one("bpm") in BPM_RANGES ? one("bpm") : "",
    sort: (sort in SORTS ? sort : "newest") as Filters["sort"],
  };
}

function matches(
  release: Card,
  filters: Filters,
  tracks: Record<string, ReleaseTrack[]>,
  details: Record<
    string,
    { label: string | null; catalogNumber: string | null }
  >,
) {
  if (filters.type && release.type !== filters.type) return false;
  if (
    filters.genre &&
    release.genre?.slug !== filters.genre &&
    release.subgenre?.slug !== filters.genre
  ) {
    return false;
  }
  if (filters.bpm) {
    const range = BPM_RANGES[filters.bpm as keyof typeof BPM_RANGES];
    const bpms = [
      release.bpm,
      ...(tracks[release.id] ?? []).map((t) => t.bpm),
    ].filter((bpm): bpm is number => bpm !== null);
    if (!bpms.some((bpm) => bpm >= range.min && bpm <= range.max)) return false;
  }
  if (filters.q) {
    const haystack = [
      release.title,
      release.artist.name,
      release.genre?.name,
      release.subgenre?.name,
      release.musicalKey,
      details[release.id]?.label,
      details[release.id]?.catalogNumber,
      ...(tracks[release.id] ?? []).map((track) => track.title),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (
      !filters.q
        .toLowerCase()
        .split(/\s+/)
        .every((word) => haystack.includes(word))
    ) {
      return false;
    }
  }
  return true;
}

function sortReleases(list: Card[], sort: Filters["sort"]) {
  const sorted = [...list];
  const date = (r: Card) => r.releaseDate ?? r.publishedAt ?? "";
  switch (sort) {
    case "price-low":
      return sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    case "price-high":
      return sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    case "bpm":
      return sorted.sort((a, b) => (a.bpm ?? 999) - (b.bpm ?? 999));
    default:
      return sorted.sort((a, b) => date(b).localeCompare(date(a)));
  }
}

export async function MusicStore({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, catalogue, genres, topIds, artists] = await Promise.all([
    searchParams,
    getPublishedReleases(),
    getMusicGenres(),
    getTopSellingIds(8),
    getPublishedArtists(),
  ]);
  const { releases, tracks, details } = catalogue;
  const filters = readFilters(params);
  const filtering = Boolean(
    filters.q || filters.genre || filters.type || filters.bpm || params.sort,
  );

  if (!releases.length) return <NoReleases artists={artists} />;

  const results = filtering
    ? sortReleases(
        releases.filter((release) =>
          matches(release, filters, tracks, details),
        ),
        filters.sort,
      )
    : [];
  const byId = new Map(releases.map((release) => [release.id, release]));
  const featured = releases.filter((release) => release.featured);
  const top = topIds.flatMap((id) => {
    const release = byId.get(id);
    return release ? [release] : [];
  });
  const latest = sortReleases(releases, "newest").slice(0, 12);
  const usedGenres = topGenres(genres, releases);
  const sellingArtists = artists.filter((artist) =>
    releases.some((release) => release.artist.id === artist.id),
  );

  return (
    <Container className="pt-5 pb-section">
      <SearchBar filters={filters} genres={genres} />

      {filtering ? (
        <section aria-labelledby="results" className="mt-block">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="results" className="font-display text-sub" role="status">
              {results.length} {results.length === 1 ? "release" : "releases"}
            </h2>
            <Link
              href="/music"
              scroll={false}
              className="text-meta underline decoration-line-strong underline-offset-4 hover:decoration-accent"
            >
              Clear filters
            </Link>
          </div>
          {results.length ? (
            <ReleaseGrid releases={results} />
          ) : (
            <EmptyState
              as="p"
              title="Nothing matches"
              body="Try fewer words, another genre or any tempo."
              primary={{ label: "Show all music", href: "/music" }}
            />
          )}
        </section>
      ) : (
        <div className="mt-block flex flex-col gap-section">
          {featured.length ? <Featured releases={featured} /> : null}
          <section aria-labelledby="latest">
            <SectionHeader heading="Latest releases" id="latest" />
            <ReleaseGrid releases={latest} priorityFirst={!featured.length} />
          </section>
          {top.length ? <Chart releases={top} /> : null}
          {usedGenres.length ? (
            <section aria-labelledby="genres">
              <SectionHeader heading="Browse by sound" id="genres" />
              <FilterGroup label="Genres">
                {usedGenres.map(({ genre, count }) => (
                  <li key={genre.id}>
                    <FilterChip
                      href={`/music?genre=${genre.slug}`}
                      active={false}
                      count={count}
                    >
                      {genre.name}
                    </FilterChip>
                  </li>
                ))}
              </FilterGroup>
            </section>
          ) : null}
          {sellingArtists.length ? (
            <section aria-labelledby="music-artists">
              <SectionHeader
                heading="Artists with music here"
                id="music-artists"
              />
              <ul className="grid grid-cols-3 gap-gap sm:grid-cols-4 lg:grid-cols-6">
                {sellingArtists.map((artist) => (
                  <li key={artist.id}>
                    <Link
                      href={`/artists/${artist.slug}#music`}
                      className="group block"
                    >
                      <ArtistLens
                        artist={artist}
                        sizes="(min-width: 1024px) 14vw, 28vw"
                      />
                      <span className="mt-3 block truncate font-semibold group-hover:text-accent">
                        {artist.stageName}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <aside className="flex flex-wrap items-center justify-between gap-6 border-t border-line pt-6">
            <div>
              <h2 className="font-display text-sub">
                Are you a DopeBooking artist?
              </h2>
              <p className="mt-1.5 max-w-[60ch] text-muted">
                Sell your tracks here and keep most of every sale. Upload, set
                your price and follow your earnings in one place.
              </p>
            </div>
            <ButtonLink href="/dashboard/music" variant="secondary">
              Sell your music
            </ButtonLink>
          </aside>
        </div>
      )}
    </Container>
  );
}

/** Nothing on sale yet: say so once, and lead to the people who make it. */
function NoReleases({ artists }: { artists: ArtistCard[] }) {
  return (
    <Container className="page-grid gap-y-block pt-block pb-section">
      <div className="col-span-full lg:col-span-6">
        <EmptyState
          title="No releases on sale yet"
          body="Tracks, EPs and albums appear here as soon as our artists publish them."
        >
          <p className="mt-6 text-muted">
            Are you one of our artists?{" "}
            <Link
              href="/dashboard/music"
              className="text-text underline decoration-line-strong underline-offset-4 hover:decoration-accent"
            >
              Put your music on sale
            </Link>
          </p>
        </EmptyState>
      </div>
      {artists.length ? (
        <section
          aria-labelledby="hear-artists"
          className="col-span-full lg:col-span-5 lg:col-start-8"
        >
          <h3 id="hear-artists" className="text-lead font-semibold">
            Hear our artists on their profiles
          </h3>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {artists.slice(0, 4).map((artist) => (
              <li key={artist.id}>
                <ArtistRow artist={artist} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Container>
  );
}

function topGenres(genres: Genre[], releases: Card[]) {
  return genres
    .filter((genre) => !genre.parentId)
    .map((genre) => ({
      genre,
      count: releases.filter((release) => release.genre?.id === genre.id)
        .length,
    }))
    .filter((row) => row.count > 0);
}

function SearchBar({ filters, genres }: { filters: Filters; genres: Genre[] }) {
  const parents = genres.filter((genre) => !genre.parentId);
  const select =
    "min-h-control w-full rounded-control border border-line-strong bg-surface-1 px-3 text-meta text-text";
  return (
    <form
      action="/music"
      role="search"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto]"
    >
      <label className="sm:col-span-2 lg:col-span-1">
        <span className="sr-only">Search music</span>
        <input
          type="search"
          name="q"
          defaultValue={filters.q}
          placeholder="Artist, track, label…"
          className="min-h-control w-full rounded-control border border-line-strong bg-surface-1 px-4 text-base text-text placeholder:text-muted focus-visible:border-accent"
        />
      </label>
      <label>
        <span className="sr-only">Genre</span>
        <select name="genre" defaultValue={filters.genre} className={select}>
          <option value="">All genres</option>
          {parents.map((parent) => (
            <optgroup key={parent.id} label={parent.name}>
              <option value={parent.slug}>All {parent.name}</option>
              {genres
                .filter((genre) => genre.parentId === parent.id)
                .map((genre) => (
                  <option key={genre.id} value={genre.slug}>
                    {genre.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Format</span>
        <select name="type" defaultValue={filters.type} className={select}>
          <option value="">Tracks, EPs, albums</option>
          {Object.entries(RELEASE_TYPES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Tempo</span>
        <select name="bpm" defaultValue={filters.bpm} className={select}>
          <option value="">Any tempo</option>
          {Object.entries(BPM_RANGES).map(([key, range]) => (
            <option key={key} value={key}>
              {range.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Sort</span>
        <select name="sort" defaultValue={filters.sort} className={select}>
          {Object.entries(SORTS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <Button type="submit">Search</Button>
    </form>
  );
}

function ReleaseGrid({
  releases,
  priorityFirst = false,
}: {
  releases: Card[];
  priorityFirst?: boolean;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-gap gap-y-10 md:grid-cols-3 xl:grid-cols-4">
      {releases.map((release, index) => (
        <li key={release.id}>
          <ReleaseCard
            release={release}
            priority={priorityFirst && index < 2}
          />
        </li>
      ))}
    </ul>
  );
}

/** The lead featured release large, the others beside it. */
function Featured({ releases }: { releases: Card[] }) {
  const [lead, ...rest] = releases;
  return (
    <section aria-labelledby="featured">
      <h2 id="featured" className="sr-only">
        Featured releases
      </h2>
      <div className="page-grid items-center gap-y-7">
        <div className="sleeve relative col-span-full aspect-square md:col-span-4 lg:col-span-5">
          <div
            aria-hidden
            className="sleeve-disc absolute inset-[3%] rounded-full"
          />
          <Link
            href={releaseHref(lead)}
            className={`relative block ${CONTAINERS.releaseCover} overflow-hidden rounded-media bg-surface-2`}
          >
            {lead.cover ? (
              <Picture
                image={lead.cover}
                decorative
                priority
                sizes="(min-width: 768px) 42vw, 92vw"
              />
            ) : null}
            <span className="sr-only">{lead.title}</span>
          </Link>
        </div>
        <div className="col-span-full md:col-span-4 lg:col-span-6 lg:col-start-7">
          <h3 className="font-display text-title text-balance">
            <Link href={releaseHref(lead)} className="hover:text-accent">
              {lead.title}
            </Link>
          </h3>
          <p className="mt-3 text-sub">
            <Link
              href={`/artists/${lead.artist.slug}`}
              className="hover:text-accent"
            >
              {lead.artist.name}
            </Link>
          </p>
          <Meta className="mt-1.5">
            {[RELEASE_TYPES[lead.type], (lead.subgenre ?? lead.genre)?.name]
              .filter(Boolean)
              .join(", ")}
          </Meta>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {lead.firstPreview ? (
              <PlayButton
                track={lead.firstPreview}
                label={`${lead.title} by ${lead.artist.name}`}
                size="lg"
              />
            ) : null}
            <BuyButtons
              releaseId={lead.id}
              price={lead.price}
              currency={lead.currency}
              onSale={lead.onSale}
            />
          </div>
          {rest.length ? (
            <ul className="mt-9 grid grid-cols-3 gap-gap">
              {rest.slice(0, 3).map((release) => (
                <li key={release.id}>
                  <ReleaseCard release={release} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Top sellers in order, so the numbers mean something. */
function Chart({ releases }: { releases: Card[] }) {
  const queue = releases.flatMap((release) =>
    release.firstPreview ? [release.firstPreview] : [],
  );
  return (
    <section aria-labelledby="top-sellers">
      <SectionHeader heading="Top sellers" id="top-sellers" />
      <ol className="grid gap-x-gap border-t border-line md:grid-cols-2">
        {releases.map((release, index) => (
          <li
            key={release.id}
            className="flex items-center gap-4 border-b border-line py-3"
          >
            <span className="w-7 shrink-0 font-display text-sub text-muted tabular-nums">
              {index + 1}
            </span>
            <Link
              href={releaseHref(release)}
              className="relative size-14 shrink-0 overflow-hidden rounded-badge bg-surface-2"
            >
              {release.cover ? (
                <Picture image={release.cover} decorative sizes="3.5rem" />
              ) : null}
              <span className="sr-only">{release.title}</span>
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                href={releaseHref(release)}
                className="block truncate font-semibold hover:text-accent"
              >
                {release.title}
              </Link>
              <Meta className="truncate">{release.artist.name}</Meta>
            </div>
            {release.price !== null ? (
              <span className="hidden text-meta sm:inline">
                {formatCents(release.price, release.currency)}
              </span>
            ) : null}
            {release.firstPreview ? (
              <PlayButton
                track={release.firstPreview}
                queue={queue}
                label={`${release.title} by ${release.artist.name}`}
                size="sm"
              />
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
