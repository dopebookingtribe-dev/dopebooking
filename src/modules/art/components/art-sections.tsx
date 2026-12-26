import Link from "next/link";
import { Suspense } from "react";
import { PageHero } from "@/components/site/page-hero";
import { StringArt } from "@/components/site/string-art";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { FilterBar, FilterChip, FilterGroup } from "@/components/ui/filters";
import { Meta } from "@/components/ui/meta";
import {
  EmptyState,
  PageSection,
  SectionHeader,
} from "@/components/ui/section";
import { FormSkeleton } from "@/components/ui/skeletons";
import { getCurrentUser } from "@/lib/auth/dal";
import { COUNTRIES, countryName } from "@/lib/countries";
import type { PageFrame } from "@/modules/cms/components/page-frame";
import { getSiteSettings } from "@/modules/cms/queries";
import type { SectionOf } from "@/modules/cms/schema";
import { ServiceRequestForm } from "@/modules/services/components/service-request-form";
import { createArtInquiry } from "../inquiry-actions";
import {
  collaborationWeight,
  collaborations,
  getArtCatalog,
  getArtHighlights,
  type ArtCatalog,
} from "../queries";
import { disciplineLabels, TIMING_LABELS, type Timing } from "../schemas";
import { ArtHang } from "./art-hang";
import { ArtArtistGrid } from "./artist-arch";
import { ArtistFilter } from "./artist-filter";
import { ArtworkGrid } from "./artwork-grid";
import { Constellation } from "./constellation";
import { ExhibitionCardView, ExhibitionGrid } from "./exhibition-card";
import { PhotoCollections } from "./photo-collections";

type Props = {
  section: SectionOf<"art">;
  showDemo: boolean;
  preview: boolean;
  first: boolean;
  /** The page's name: the opening is titled with it. */
  title: string;
  /** Logo and tabs of the page this opens. */
  frame?: PageFrame;
};

function PreviewNote({ preview, text }: { preview: boolean; text: string }) {
  if (!preview) return null;
  return (
    <Container className="py-10">
      <p className="rounded-panel border border-dashed border-uv/60 p-6 text-meta text-uv">
        {text}
      </p>
    </Container>
  );
}

const artistMap = (catalog: ArtCatalog) =>
  new Map(catalog.artists.map((a) => [a.id, a]));
const memberCounts = (catalog: ArtCatalog) =>
  Object.fromEntries(
    Object.entries(catalog.members).map(([id, list]) => [id, list.length]),
  );

/** A CMS section showing live Peppino Gallery content. */
export async function ArtSection({
  section,
  showDemo,
  preview,
  first,
  title,
  frame,
}: Props) {
  const c = section.content;
  const catalog = await getArtCatalog();
  const notReady =
    "The Peppino Gallery tables are not in the database yet. Apply migration 20261121000100_art_gallery.sql.";

  switch (c.show) {
    case "wall": {
      const works = catalog.works
        .filter((work) => work.image)
        .slice(0, c.limit);
      return (
        <>
          <PageHero
            id={section.id}
            title={title}
            titleAs={first ? "h1" : "h2"}
            lead={c.heading !== title ? c.heading : undefined}
            body={c.body}
            primary={c.link}
            secondary={c.secondary}
            emblem={
              frame?.emblem ?? <StringArt variant={1} className="size-full" />
            }
            tabs={frame?.tabs}
          />
          {works.length >= 3 ? (
            <section
              aria-label="Selected artworks"
              className="page-section pt-block pb-section"
            >
              <Container>
                <h2 className="sr-only">Selected artworks</h2>
                <ArtHang works={works} />
              </Container>
            </section>
          ) : (
            <PreviewNote
              preview={preview}
              text={
                catalog.ready
                  ? "Selected artworks appear once at least three published artworks have images."
                  : notReady
              }
            />
          )}
        </>
      );
    }

    case "exhibitions": {
      const list = catalog.exhibitions.slice(0, c.limit);
      if (!list.length) {
        return (
          <PreviewNote
            preview={preview}
            text={catalog.ready ? "No published exhibitions yet." : notReady}
          />
        );
      }
      const [lead, ...rest] = list;
      const artists = artistMap(catalog);
      return (
        <PageSection id={section.id} label={c.heading || "Exhibitions"}>
          <SectionHeader heading={c.heading} body={c.body} link={c.link} />
          <ExhibitionCardView
            exhibition={lead}
            artists={artists}
            variant="feature"
            showDemo={showDemo}
          />
          {rest.length ? (
            <div className="mt-10">
              <ExhibitionGrid
                exhibitions={rest}
                artists={artists}
                showDemo={showDemo}
              />
            </div>
          ) : null}
        </PageSection>
      );
    }

    case "artists": {
      const list = catalog.artists.slice(0, c.limit);
      if (!list.length) {
        return (
          <PreviewNote
            preview={preview}
            text={catalog.ready ? "No published artists yet." : notReady}
          />
        );
      }
      const counts = memberCounts(catalog);
      return (
        <PageSection id={section.id} label={c.heading || "Artists"} band>
          <SectionHeader heading={c.heading} body={c.body} link={c.link} />
          <ArtArtistGrid
            artists={list}
            memberCounts={counts}
            showDemo={showDemo}
          />
        </PageSection>
      );
    }

    case "works": {
      const list = catalog.works.slice(0, c.limit);
      if (!list.length) {
        return (
          <PreviewNote
            preview={preview}
            text={catalog.ready ? "No published artworks yet." : notReady}
          />
        );
      }
      return (
        <PageSection id={section.id} label={c.heading || "Artworks"}>
          <SectionHeader heading={c.heading} body={c.body} link={c.link} />
          <ArtworkGrid works={list} showDemo={showDemo} />
        </PageSection>
      );
    }

    case "highlights": {
      const photos = await getArtHighlights(c.limit);
      if (!photos.length) {
        return (
          <PreviewNote
            preview={preview}
            text={
              catalog.ready
                ? "Highlights appear once exhibition photos are sorted into sets (installations, close-ups, atmosphere, behind the scenes)."
                : notReady
            }
          />
        );
      }
      return (
        <PageSection id={section.id} label={c.heading || "Gallery highlights"}>
          <SectionHeader heading={c.heading} body={c.body} link={c.link} />
          <PhotoCollections photos={photos} showSource />
        </PageSection>
      );
    }

    case "collaborations": {
      const all = collaborations(catalog);
      const degree = new Map<string, number>();
      for (const link of all) {
        const w = collaborationWeight(link);
        degree.set(link.a, (degree.get(link.a) ?? 0) + w);
        degree.set(link.b, (degree.get(link.b) ?? 0) + w);
      }
      const picked = catalog.artists
        .filter((artist) => degree.has(artist.id))
        .sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0))
        .slice(0, c.limit);
      const ids = new Set(picked.map((artist) => artist.id));
      const links = all.filter((link) => ids.has(link.a) && ids.has(link.b));
      if (picked.length < 3 || !links.length) {
        return (
          <PreviewNote
            preview={preview}
            text={
              catalog.ready
                ? "The collaboration map appears once at least three artists share exhibitions or works."
                : notReady
            }
          />
        );
      }
      // Keep ring order stable and readable: alphabetical.
      picked.sort((a, b) => a.name.localeCompare(b.name));
      return (
        <PageSection id={section.id} label={c.heading || "Made together"} band>
          <SectionHeader heading={c.heading} body={c.body} link={c.link} />
          <Constellation
            nodes={picked.map((artist) => ({
              id: artist.id,
              slug: artist.slug,
              name: artist.name,
              portrait: artist.portrait?.url ?? null,
              meta:
                disciplineLabels(artist.disciplines).slice(0, 2).join(", ") ||
                "Artist",
            }))}
            links={links.map((link) => ({
              a: link.a,
              b: link.b,
              exhibitions: link.exhibitions,
              works: link.works,
            }))}
          />
        </PageSection>
      );
    }

    case "festivals": {
      const shows = catalog.festivals
        .map((festival) => ({
          festival,
          exhibitions: catalog.exhibitions
            .filter((e) => e.festival?.id === festival.id)
            .sort((a, b) =>
              (b.startsOn ?? "9999").localeCompare(a.startsOn ?? "9999"),
            ),
        }))
        .filter((row) => row.exhibitions.length);
      if (!shows.length) {
        return (
          <PreviewNote
            preview={preview}
            text={
              catalog.ready
                ? "Festivals appear here once a published exhibition names one."
                : notReady
            }
          />
        );
      }
      return (
        <PageSection id={section.id} label={c.heading || "Festivals"}>
          <SectionHeader heading={c.heading} body={c.body} link={c.link} />
          <ul className="divide-y divide-line border-y border-line">
            {shows.map(({ festival, exhibitions }) => (
              <li
                key={festival.id}
                className="page-grid gap-y-3 py-5 md:items-baseline"
              >
                <div className="col-span-full md:col-span-3 lg:col-span-5">
                  <h3 className="font-display text-sub">{festival.name}</h3>
                  <Meta className="mt-1">
                    {[festival.city, countryName(festival.country)]
                      .filter(Boolean)
                      .join(", ")}
                  </Meta>
                </div>
                <ul className="col-span-full md:col-span-5 lg:col-span-7">
                  {exhibitions.map((e) => (
                    <li key={e.id}>
                      <Link
                        href={`/art-gallery/exhibitions/${e.slug}`}
                        className="inline-flex min-h-control items-baseline gap-4 py-2 text-lead underline-offset-4 hover:text-accent hover:underline"
                      >
                        <span className="text-meta text-muted">
                          {e.startsOn?.slice(0, 4) ?? "TBA"}
                        </span>
                        {e.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </PageSection>
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Built-in blocks
// ---------------------------------------------------------------------------

const VIEWS: ("all" | Timing)[] = ["all", "current", "upcoming", "past"];

export async function ArtExhibitionIndex({ view }: { view?: string }) {
  const [catalog, settings] = await Promise.all([
    getArtCatalog(),
    getSiteSettings(),
  ]);
  const artists = artistMap(catalog);
  const active = (VIEWS as string[]).includes(view ?? "")
    ? (view as "all" | Timing)
    : "all";
  const groups = {
    current: catalog.exhibitions.filter((e) => e.timing === "current"),
    upcoming: catalog.exhibitions.filter((e) => e.timing === "upcoming"),
    past: catalog.exhibitions.filter((e) => e.timing === "past"),
  };
  const years = [
    ...new Set(groups.past.map((e) => e.startsOn?.slice(0, 4) ?? "Undated")),
  ];
  const label = (key: "all" | Timing) =>
    key === "all" ? "All" : key === "past" ? "Archive" : TIMING_LABELS[key];
  const count = (key: "all" | Timing) =>
    key === "all" ? catalog.exhibitions.length : groups[key].length;

  return (
    <Container className="pb-section">
      {catalog.exhibitions.length ? (
        <FilterBar
          result={`${count(active)} ${count(active) === 1 ? "exhibition" : "exhibitions"}`}
        >
          <FilterGroup label="Exhibitions by time">
            {VIEWS.map((key) => (
              <li key={key}>
                <FilterChip
                  href={
                    key === "all"
                      ? "/art-gallery/exhibitions"
                      : `/art-gallery/exhibitions?view=${key}`
                  }
                  active={active === key}
                  count={count(key)}
                >
                  {label(key)}
                </FilterChip>
              </li>
            ))}
          </FilterGroup>
        </FilterBar>
      ) : (
        <NoExhibitions
          works={catalog.works.filter((work) => work.image).slice(0, 4)}
        />
      )}

      <div className="flex flex-col gap-section">
        {(active === "all" || active === "current") && groups.current.length ? (
          <section aria-labelledby="now-heading">
            <SectionHeader heading="Now on view" id="now-heading" />
            <div className="flex flex-col gap-10">
              {groups.current.map((e, i) => (
                <ExhibitionCardView
                  key={e.id}
                  exhibition={e}
                  artists={artists}
                  variant="feature"
                  priority={i === 0}
                  showDemo={settings.showDemoLabels}
                />
              ))}
            </div>
          </section>
        ) : null}

        {(active === "all" || active === "upcoming") &&
        groups.upcoming.length ? (
          <section aria-labelledby="upcoming-heading">
            <SectionHeader heading="Upcoming" id="upcoming-heading" />
            <ExhibitionGrid
              exhibitions={groups.upcoming}
              artists={artists}
              showDemo={settings.showDemoLabels}
            />
          </section>
        ) : null}

        {(active === "all" || active === "past") && groups.past.length ? (
          <section aria-labelledby="archive-heading">
            <SectionHeader
              heading="Archive"
              id="archive-heading"
              body="Every exhibition we have curated, with its artists, works and photography."
            />
            {years.map((year) => (
              <div
                key={year}
                className="page-grid gap-y-5 border-t border-line py-7"
              >
                <h3 className="col-span-full font-display text-section lg:sticky lg:top-24 lg:col-span-2 lg:self-start">
                  {year}
                </h3>
                <div className="col-span-full lg:col-span-10">
                  <ExhibitionGrid
                    exhibitions={groups.past.filter(
                      (e) => (e.startsOn?.slice(0, 4) ?? "Undated") === year,
                    )}
                    artists={artists}
                    showDemo={settings.showDemoLabels}
                  />
                </div>
              </div>
            ))}
          </section>
        ) : null}
      </div>

      {catalog.exhibitions.length && !count(active) ? (
        <EmptyState
          title={`Nothing ${active === "past" ? "in the archive" : label(active).toLowerCase()} right now`}
          primary={{
            label: "Show all exhibitions",
            href: "/art-gallery/exhibitions",
          }}
        />
      ) : null}
    </Container>
  );
}

/** No exhibition published yet: say so and show works that already are. */
function NoExhibitions({ works }: { works: ArtCatalog["works"] }) {
  return (
    <div className="pt-block">
      <EmptyState
        title="No exhibitions published yet"
        body="Dates, artists and photos of each exhibition get a permanent page here."
        primary={{ label: "Meet the artists", href: "/art-gallery/artists" }}
      />
      {works.length ? (
        <section aria-labelledby="works-meanwhile" className="mt-block">
          <h3 id="works-meanwhile" className="mb-5 text-lead font-semibold">
            Works by our artists
          </h3>
          <ArtHang works={works} />
        </section>
      ) : null}
    </div>
  );
}

export async function ArtArtistIndex({ discipline }: { discipline?: string }) {
  const [catalog, settings] = await Promise.all([
    getArtCatalog(),
    getSiteSettings(),
  ]);
  return (
    <Container className="pb-section">
      {catalog.artists.length ? (
        <ArtistFilter
          artists={catalog.artists}
          memberCounts={memberCounts(catalog)}
          initial={discipline ?? null}
          showDemo={settings.showDemoLabels}
        />
      ) : (
        <div className="pt-block">
          <EmptyState
            title="No artist profiles yet"
            body="Painters, sculptors and digital artists who show with us get a page here."
            primary={{
              label: "Collaborate with us",
              href: "/art-gallery/collaborate",
            }}
          />
        </div>
      )}
    </Container>
  );
}

async function InquiryForm({ artist }: { artist?: string }) {
  const user = await getCurrentUser();
  const catalog = await getArtCatalog();
  const invited = artist
    ? catalog.artists.find((a) => a.slug === artist)
    : undefined;
  if (!user) {
    const next = encodeURIComponent(
      `/art-gallery/collaborate${invited ? `?artist=${invited.slug}` : ""}#inquiry`,
    );
    return (
      <div className="mt-6">
        {invited ? (
          <p className="mb-3 max-w-[56ch] text-lead">
            You&apos;re inviting{" "}
            <span className="text-accent">{invited.name}</span>. We&apos;ll add
            them to your inquiry.
          </p>
        ) : null}
        <p className="max-w-[56ch] text-lead text-muted">
          Create a free account or sign in to send your inquiry. You&apos;ll
          follow its status and talk to our team in one place.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/signup?next=${next}`}>Create account</ButtonLink>
          <ButtonLink href={`/login?next=${next}`} variant="secondary">
            Sign in
          </ButtonLink>
        </div>
      </div>
    );
  }
  return (
    <div className="mt-8">
      <ServiceRequestForm
        types={["art_gallery"]}
        countries={COUNTRIES}
        action={createArtInquiry}
        initial={invited ? { "d.preferred_artists": invited.name } : {}}
        eventLegend="Your festival or project"
        submitLabel="Send inquiry"
      />
    </div>
  );
}

export function ArtInquiryArea({ artist }: { artist?: string }) {
  return (
    <PageSection label="Collaboration inquiry">
      <div className="section-rule page-grid gap-y-6">
        <div className="col-span-full lg:col-span-4">
          <h2 className="font-display text-section text-balance">
            Tell us about your event
          </h2>
          <p className="mt-3 max-w-[44ch] text-lead text-muted">
            The date, the place and what you imagine. Approximate answers are
            fine; we reply with a concept, artists and a quote.
          </p>
        </div>
        <div className="col-span-full lg:col-span-7 lg:col-start-6">
          <Suspense fallback={<FormSkeleton />}>
            <InquiryForm artist={artist} />
          </Suspense>
        </div>
      </div>
    </PageSection>
  );
}
