import { Container } from "@/components/ui/container";
import { FilterBar, FilterChip, FilterGroup } from "@/components/ui/filters";
import { EmptyState } from "@/components/ui/section";
import { getSiteSettings } from "@/modules/cms/queries";
import { getPublishedArtists } from "../queries";
import { GENRES, GENRE_KEYS, isGenre } from "../schemas";
import { ArtistGrid } from "./artist-card";

export async function ArtistDirectory({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string | string[] }>;
}) {
  const { genre } = await searchParams;
  const active = isGenre(genre) ? genre : null;
  const [artists, settings] = await Promise.all([
    getPublishedArtists(),
    getSiteSettings(),
  ]);

  if (!artists.length) {
    return (
      <Container className="py-section">
        <EmptyState
          title="The roster is being put together"
          body="Tell us about your event and we'll suggest artists who fit it, listed here or not."
          primary={{ label: "Send a request", href: "/services" }}
          secondary={{ label: "Upcoming events", href: "/events" }}
        />
      </Container>
    );
  }

  const genresInRoster = GENRE_KEYS.filter((key) =>
    artists.some((artist) => artist.genres.includes(key)),
  );
  const shown = active
    ? artists.filter((artist) => artist.genres.includes(active))
    : artists;

  return (
    <Container className="pb-section">
      <FilterBar
        result={`${shown.length} ${shown.length === 1 ? "artist" : "artists"}`}
        clearHref={active ? "/artists" : null}
      >
        <FilterGroup label="Filter by genre">
          <li>
            <FilterChip href="/artists" active={!active}>
              All genres
            </FilterChip>
          </li>
          {genresInRoster.map((key) => (
            <li key={key}>
              <FilterChip
                href={`/artists?genre=${key}`}
                active={active === key}
              >
                {GENRES[key]}
              </FilterChip>
            </li>
          ))}
        </FilterGroup>
      </FilterBar>

      {shown.length ? (
        <ArtistGrid
          artists={shown}
          priority
          showDemo={settings.showDemoLabels}
        />
      ) : (
        <EmptyState
          title="No artists in this genre yet"
          body="Pick another genre, or tell us what you're looking for and we'll help you find it."
          primary={{ label: "Show all artists", href: "/artists" }}
        />
      )}
    </Container>
  );
}
