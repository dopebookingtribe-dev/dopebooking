import Link from "next/link";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { countryName } from "@/lib/countries";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { ArtArtistCard } from "../queries";
import { disciplineLabels, ROLES, type Role } from "../schemas";

/** A portrait in an arch, like a niche in a gallery wall. */
export function ArtistArch({
  artist,
  sizes,
  priority = false,
  className = "",
}: {
  artist: Pick<ArtArtistCard, "name" | "portrait">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative ${CONTAINERS.artArch} overflow-hidden rounded-t-full rounded-b-media bg-surface-2 ${className}`}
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
          className="flex size-full items-end justify-center pb-[18%] font-serif-art text-[clamp(4rem,12vw,8rem)] text-line-strong italic"
        >
          {artist.name.slice(0, 1)}
        </div>
      )}
    </div>
  );
}

export function artistMeta(artist: Pick<ArtArtistCard, "basedIn" | "country">) {
  return [artist.basedIn, countryName(artist.country)]
    .filter(Boolean)
    .join(", ");
}

/** Artist card: arch portrait, name, disciplines and place; optional roles. */
export function ArtArtistCardView({
  artist,
  roles,
  note,
  memberCount,
  priority = false,
  showDemo = true,
  headingLevel = 3,
  sizes = "(min-width: 1024px) 22vw, 46vw",
  beside = false,
}: {
  artist: ArtArtistCard;
  roles?: Role[];
  note?: string | null;
  memberCount?: number;
  priority?: boolean;
  showDemo?: boolean;
  headingLevel?: 2 | 3;
  sizes?: string;
  /** Text next to the portrait, for a list of one. */
  beside?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const disciplines = disciplineLabels(artist.disciplines).slice(0, 3);
  const place = artistMeta(artist);
  return (
    <Link
      href={`/art-gallery/artists/${artist.slug}`}
      className={
        beside
          ? "group grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-gap"
          : "group block"
      }
    >
      <div className="relative">
        <ArtistArch artist={artist} sizes={sizes} priority={priority} />
        {artist.isDemo && showDemo ? (
          <DemoBadge className="absolute bottom-3 left-3" />
        ) : null}
      </div>
      <div className={beside ? "" : "mt-4"}>
        <Heading className="font-display text-sub transition-colors duration-(--duration-micro) group-hover:text-accent">
          {artist.name}
        </Heading>
        {artist.stageName ? (
          <p className="font-serif-art text-[1.25rem] text-text/85 italic">
            {artist.stageName}
          </p>
        ) : null}
        {roles?.length ? (
          <Meta className="mt-1.5 text-text!">
            {roles.map((role) => ROLES[role].label).join(", ")}
          </Meta>
        ) : null}
        {note ? <Meta className="mt-0.5">{note}</Meta> : null}
        <Meta className="mt-1.5">
          {artist.kind === "collective"
            ? `Collective${memberCount ? ` of ${memberCount}` : ""}`
            : disciplines.join(", ")}
        </Meta>
        {place ? <Meta>{place}</Meta> : null}
      </div>
    </Link>
  );
}

/** Artists for how many there are: two or three share the row, then four. */
export function ArtArtistGrid({
  artists,
  memberCounts,
  priority = false,
  showDemo = true,
  headingLevel = 3,
}: {
  artists: ArtArtistCard[];
  memberCounts: Record<string, number>;
  priority?: boolean;
  showDemo?: boolean;
  headingLevel?: 2 | 3;
}) {
  if (artists.length === 1) {
    return (
      <div className="max-w-[36rem]">
        <ArtArtistCardView
          artist={artists[0]}
          memberCount={memberCounts[artists[0].id]}
          priority={priority}
          showDemo={showDemo}
          headingLevel={headingLevel}
          beside
        />
      </div>
    );
  }
  const columns =
    artists.length === 2
      ? "sm:max-w-[42rem]"
      : artists.length === 3
        ? "md:grid-cols-3 lg:max-w-[64rem]"
        : "md:grid-cols-3 lg:grid-cols-4";
  return (
    <ul className={`grid grid-cols-2 gap-x-gap gap-y-10 ${columns}`}>
      {artists.map((artist, index) => (
        <li key={artist.id}>
          <ArtArtistCardView
            artist={artist}
            memberCount={memberCounts[artist.id]}
            priority={priority && index < 4}
            showDemo={showDemo}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  );
}
